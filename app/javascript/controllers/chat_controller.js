import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

// Connects to data-controller="chat"
export default class extends Controller {
  static targets = ["input", "indicator"]
  static values = { id: String }

  connect() {
    this.typingTimer = null;
    this.isTyping = false;
    this.typingUsers = new Set();

    this.subscription = consumer.subscriptions.create({
      channel: "ChatChannel",
      chat_id: this.idValue
    }, {
      connected: () => {},

      disconnected: () => {},

      received: (data) => {
        if (data.action === 'start_typing') {
          if (!this.typingUsers.has(data.username)) {
            this.typingUsers.add(data.username);
            this.updateTypingIndicator();
          }
        } else if (data.action === 'stop_typing') {
          this.typingUsers.delete(data.username);
          this.updateTypingIndicator();
        } else if (data.action === 'new_message') {
          this.addReceivedMessage(data);
        }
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

  inputChanged() {
    this.startTyping();

    clearTimeout(this.typingTimer);
    this.typingTimer = setTimeout(() => {
      this.stopTyping();
    }, 1500);
  }

  formSubmitted(event) {
    this.stopTyping();
    this.addSentMessage(this.inputTarget.value);
    
    // Clear the input after sending
    setTimeout(() => {
      if (this.inputTarget) {
        this.inputTarget.value = '';
        this.inputTarget.style.height = 'auto';
      }
    }, 100);
  }

  addSentMessage(text) {
    const nextMessage = document.getElementById('next_message');
    if (nextMessage) {
      const now = new Date();
      const hours = now.getHours();
      const minutes = now.getMinutes();
      // Build the message bubble
      const messageHtml = `
        <div class="message-bubble sent">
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
