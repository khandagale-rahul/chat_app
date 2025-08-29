import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

// Connects to data-controller="user"
export default class extends Controller {
  static targets = ["input", "indicator", "emptyChatPanel", "chatPanel", "formUrl"]
  static values = { id: String };

  connect() {
    this.lastId = null;
    this.typingTimer = null;
    this.isTyping = false;
    this.typingUsers = new Set();

    this.subscription = consumer.subscriptions.create({
      channel: "UserChannel",
      id: this.idValue
    }, {
      connected: () => {
        console.log(this.idValue);
      },

      disconnected: () => {},

      received: (data) => {
        if (data.action === 'bulk_chats') {
          this.handleBulkReceivedMessages(data.messages);
        }
        // if (data.action === 'start_typing') {
        //   if (!this.typingUsers.has(data.username)) {
        //     this.typingUsers.add(data.username);
        //     this.updateTypingIndicator();
        //   }
        // } else if (data.action === 'stop_typing') {
        //   this.typingUsers.delete(data.username);
        //   this.updateTypingIndicator();
        // } else if (data.action === 'new_message') {
        //   this.addReceivedMessage(data);
        // }
      }
    });

    // Auto-scroll to bottom on page load
    this.scrollToBottom();
  }

  disconnect() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  handleBulkReceivedMessages(messages) {
    this.clearAllMessages();
    const messages_length = messages.length

    messages.forEach((message, index) => {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const isSent = message.sender_id.toString() == this.idValue;
      this.addMessageOnChat(message.text, isSent, hours, minutes, false);
      if (messages_length == (index + 1)) {
        this.lastId = message.id
      }
    });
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
    const chatId = event.currentTarget.getAttribute('data-value')
    this.fetchMessages(chatId);
    this.formUrlTarget.action = `${window.location.origin}/chats/${chatId}/messages`
    this.chatPanelTarget.style.display = 'block';
    this.emptyChatPanelTarget.style.display = 'none';
  }

  fetchMessages(chatId) {
    if (this.subscription) {
      this.subscription.perform('get_last_messages', { chat_id: chatId, last_id: this.lastId });
    }
  }

  inputChanged() {
    this.startTyping();

    clearTimeout(this.typingTimer);
    this.typingTimer = setTimeout(() => {
      this.stopTyping();
    }, 1500);
  }

  formSubmitted(event) {
    this.stopTyping();
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    this.addMessageOnChat(this.inputTarget.value, true, hours, minutes, true);

    // Clear the input after sending
    setTimeout(() => {
      if (this.inputTarget) {
        this.inputTarget.value = '';
        this.inputTarget.style.height = 'auto';
      }
    }, 100);
  }

  addMessageOnChat(text, isSent, hours, minutes, isNewMessage) {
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
              ${hours}:${minutes}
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
              ${hours}:${minutes}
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

    // Smooth scroll to bottom after DOM updates
    this.scrollToBottom();
  }

  handleEnter(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      event.target.closest('form').requestSubmit();
    }
  }

  startTyping() {
    if (!this.isTyping && this.subscription) {
      this.isTyping = true;
      this.subscription.perform('start_typing');
    }
  }

  stopTyping() {
    if (this.isTyping && this.subscription) {
      this.isTyping = false;
      this.subscription.perform('stop_typing');
    }
  }

  addReceivedMessage(data = {}) {
    const nextMessage = document.getElementById('next_message');
    if (nextMessage) {
      // Build the message bubble
      const messageHtml = `
        <div class="message-bubble received">
          <div class="message-content">
            <div class="sender-name">
              ${data['sender_name'] || ""}
            </div>
            <div class="message-text">
              ${data['text'] || ""}
            </div>
            <div class="message-meta">
              <div class="message-time">
                ${data['time'] || ""}
              </div>
            </div>
          </div>
        </div>
      `;

      // Convert HTML string into a DOM node
      const temp = document.createElement("div");
      temp.innerHTML = messageHtml.trim();
      const newMessageNode = temp.firstChild;

      // Insert new message BEFORE #next_message, so it stays at the bottom
      nextMessage.parentNode.insertBefore(newMessageNode, nextMessage);

      // Smooth scroll to bottom
      this.scrollToBottom();
    }
  }

  scrollToBottom() {
    const messagesContainer = document.getElementById('messages');
    if (messagesContainer) {
      // Use smooth scrolling
      setTimeout(() => {
        messagesContainer.scrollTo({
          top: messagesContainer.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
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
      this.scrollToBottom();
    }
  }
}
