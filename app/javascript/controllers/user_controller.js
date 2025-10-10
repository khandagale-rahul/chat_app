import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

// Connects to data-controller="user"
export default class extends Controller {
  static targets = ["input", "indicator", "emptyChatPanel", "chatPanel", "formUrl", "chatName", "chatStatus"]
  static values = { id: String };

  connect() {
    this.chatId = null;
    this.topId = null;
    this.typingTimer = null;
    this.typingUsers = new Set();
    this.isFirstPull = true;
    this.checkActiveStatusInterval = null;

    this.subscription = consumer.subscriptions.create({
      channel: "UserChannel",
      id: this.idValue
    }, {
      connected: () => {
        this.updateLastSeen();

        this.updateLastSeenInterval = setInterval(() => {
          this.updateLastSeen()
        }, 30000)
      },

      disconnected: () => {},

      received: (data) => {
        if (data.action === 'bulk_chats') {
          this.handleBulkReceivedMessages(data.messages);
          if (this.isFirstPull) {
            this.scrollToBottom();
          }
        } else if (data.action === 'new_message' && this.chatId && data.message.chat_id.toString() === this.chatId.toString()) {
          this.addMessageOnChat(data.message.text, false, this.getChatTime(data.message.created_at), true)
          this.scrollToBottom();
        } else if (data.action === 'chat_description') {
          this.chatStatusTarget.innerHTML = data.status;
        }

        if (data.action === 'start_typing') {
          this.handleStartTypingResponse(data);
        }
      }
    });

    // Setup scroll listener for top detection
    this.setupScrollListener();

    // Setup network status monitoring
    this.updateNetworkStatus();
    this.setupNetworkListeners();
  }

  disconnect() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }

    const messagesContainer = document.getElementById('messages');
    if (messagesContainer && this.scrollHandler) {
      messagesContainer.removeEventListener('scroll', this.scrollHandler);
    }

    // Remove network event listeners
    if (this.onlineHandler) {
      window.removeEventListener('online', this.onlineHandler);
    }
    if (this.offlineHandler) {
      window.removeEventListener('offline', this.offlineHandler);
    }

    // Clear all intervals
    console.log(this.updateLastSeenInterval, this.checkActiveStatusInterval)
    if (this.updateLastSeenInterval) {
      clearInterval(this.updateLastSeenInterval);
    }
    if (this.checkActiveStatusInterval) {
      clearInterval(this.checkActiveStatusInterval);
    }
  }

  updateLastSeen() {
    if (!document.hidden) {
      this.subscription.perform('update_last_seen');
    }
  }

  handleStartTypingResponse(data) {
    if (!this.typingUsers.has(data.username) && data.chat_id == this.chatId) {
      this.typingUsers.add(data.username);
      this.updateTypingIndicator();

      clearTimeout(this.typingTimer);
      this.typingTimer = setTimeout(() => {
        this.typingUsers.delete(data.username);
        this.updateTypingIndicator();
      }, 1500);
    }
  }

  setupScrollListener() {
    const messagesContainer = document.getElementById('messages');
    if (!messagesContainer) return;

    this.scrollHandler = () => {
      const container = document.getElementById('messages');
      const scrollTop = container.scrollTop;
      const scrollThreshold = 1; // Pixels from top to trigger

      if (scrollTop <= scrollThreshold) {
        this.handleScrollToTop();
      }
    };

    messagesContainer.addEventListener('scroll', this.scrollHandler);
  }

  handleScrollToTop() {
    if (this.topId) {
      this.fetchMessages();
    }
  }

  handleBulkReceivedMessages(messages) {
    const messagesContainer = document.getElementById("messages");
    const oldScrollHeight = messagesContainer.scrollHeight;

    const messages_length = messages.length
    messages.forEach((message, index) => {
      const isSent = message.sender_id.toString() == this.idValue;
      this.addMessageOnChat(message.text, isSent, this.getChatTime(message.created_at), false);
      if (messages_length == (index + 1)) {
        this.topId = message.id
      }
    });

    const newScrollHeight = messagesContainer.scrollHeight;
    messagesContainer.scrollTop += newScrollHeight - oldScrollHeight;
  }

  getChatTime(time) {
    const now = new Date(time);
    let hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;

    return `${hours}:${formattedMinutes} ${ampm}`;
  }

  clearAllMessages() {
    const prev = document.getElementById("prev_message");
    const next = document.getElementById("next_message");

    let node = prev.nextSibling;
    while (node && node !== next) {
      const toRemove = node;
      node = node.nextSibling;
      toRemove.remove();
    }
  }

  chatOpened(event) {
    this.isFirstPull = true;
    this.clearAllMessages();
    this.topId = null;
    this.chatId = event.currentTarget.getAttribute('data-chatId')
    this.chatNameTarget.innerHTML = event.currentTarget.getAttribute('data-chatName');
    this.fetchMessages();
    this.formUrlTarget.action = `${window.location.origin}/chats/${this.chatId}/messages`
    this.chatPanelTarget.style.display = 'block';
    this.emptyChatPanelTarget.style.display = 'none';

    this.checkActiveStatus();

    this.checkActiveStatusInterval = setInterval(() => {
      this.checkActiveStatus()
    }, 30000)
  }

  checkActiveStatus() {
    if (this.subscription) {
      this.subscription.perform('check_active_status', { chat_id: this.chatId });
    }
  }

  fetchMessages() {
    if (this.subscription) {
      this.subscription.perform('get_previous_messages', { chat_id: this.chatId, top_id: this.topId });
      this.topId = null;
    }
  }

  inputChanged() {
    this.startTyping();
  }

  formSubmitted(event) {
    event.preventDefault();
    if (this.subscription) {
      this.subscription.perform('create_message', { chat_id: this.chatId, message: this.inputTarget.value });
    }

    this.addMessageOnChat(this.inputTarget.value, true, this.getChatTime(new Date()), true);

    setTimeout(() => {
      if (this.inputTarget) {
        this.inputTarget.value = '';
        this.inputTarget.style.height = 'auto';
      }
    }, 100);

    this.scrollToBottom();
  }

  addMessageOnChat(text, isSent, time, isNewMessage) {
    // Build the message bubble
    let messageHtml
    if (isSent) {
      messageHtml = `<div class="message-bubble sent">
        <div class="message-content">
          <div class="message-text">
            ${text || ""}
          </div>
          <div class="message-meta">
            <div class="message-time">
              ${time}
            </div>
          </div>
        </div>
      </div>`
    } else {
      messageHtml = `<div class="message-bubble received">
        <div class="message-content">
          <div class="message-text">
            ${text || ""}
          </div>
          <div class="message-meta">
            <div class="message-time">
              ${time}
            </div>
          </div>
        </div>
      </div>`
    }

    // Convert HTML string into a DOM node
    const temp = document.createElement("div");
    temp.innerHTML = messageHtml.trim();
    const newMessageNode = temp.firstChild;

    // Insert new message BEFORE #next_message, so it stays at the bottom
    if (isNewMessage) {
      const nextMessage = document.getElementById('next_message');
      nextMessage.parentNode.insertBefore(newMessageNode, nextMessage);
    } else {
      const prevMessage = document.getElementById('prev_message');
      prevMessage.parentNode.insertBefore(newMessageNode, prevMessage.nextSibling);
    }
  }

  handleEnter(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.target.closest('form').requestSubmit();
    }
  }

  startTyping() {
    if (this.subscription) {
      this.subscription.perform('start_typing', this.chatId ? { chat_id: this.chatId } : {});
    }
  }

  scrollToBottom() {
    const messagesContainer = document.getElementById('messages');
    if (messagesContainer) {
      // Use smooth scrolling
      setTimeout(() => {
        messagesContainer.scrollTo({
          top: messagesContainer.scrollHeight,
          behavior: 'instant'
        });
      }, 100);
    }
    this.isFirstPull = false;
  }

  updateTypingIndicator() {
    if (this.typingUsers.size === 0) {
      this.indicatorTarget.style.display = 'none';
    } else {
      const userList = Array.from(this.typingUsers);
      let displayText = '';

      if (userList.length === 1) {
        displayText = `${userList[0]} is typing`;
      } else if (userList.length === 2) {
        displayText = `${userList[0]} and ${userList[1]} are typing`;
      } else {
        displayText = `${userList.slice(0, 2).join(', ')} and ${userList.length - 2} others are typing`;
      }

      this.indicatorTarget.querySelector('span').textContent = displayText;
      this.indicatorTarget.style.display = 'block';

      // Auto-scroll when typing indicator appears
      // this.scrollToBottom();
    }
  }

  updateNetworkStatus() {
    if (!navigator.onLine) {
      this.disablePage();
    } else {
      this.enablePage();
    }
  }

  setupNetworkListeners() {
    this.onlineHandler = () => {
      this.enablePage();
    };

    this.offlineHandler = () => {
      this.disablePage();
    };

    window.addEventListener('online', this.onlineHandler);
    window.addEventListener('offline', this.offlineHandler);
  }

  disablePage() {
    document.body.style.pointerEvents = 'none';
    document.body.style.opacity = '0.5';
    document.body.setAttribute('data-network-offline', 'true');
    this.showNetworkMessage();

    // Disconnect WebSocket consumer
    if (this.subscription) {
      consumer.disconnect();
    }
  }

  enablePage() {
    document.body.style.pointerEvents = 'auto';
    document.body.style.opacity = '1';
    document.body.removeAttribute('data-network-offline');
    this.hideNetworkMessage();

    // Reconnect WebSocket consumer
    if (this.subscription) {
      consumer.connect();
    }
  }

  showNetworkMessage() {
    if (document.getElementById('network-status-message')) return;

    const messageDiv = document.createElement('div');
    messageDiv.id = 'network-status-message';
    messageDiv.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: #dc3545;
        color: white;
        padding: 10px 20px;
        border-radius: 5px;
        z-index: 9999;
        font-weight: bold;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      ">
        Network Issue - Please check your connection
      </div>
    `;
    document.body.appendChild(messageDiv);
  }

  hideNetworkMessage() {
    const messageDiv = document.getElementById('network-status-message');
    if (messageDiv) {
      messageDiv.remove();
    }
  }
}
