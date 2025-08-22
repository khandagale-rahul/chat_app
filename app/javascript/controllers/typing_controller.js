import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

export default class extends Controller {
  static targets = ["input", "indicator"]
  static values = { chatId: String }

  connect() {
    this.typingTimer = null;
    this.isTyping = false;
    this.typingUsers = new Set();

    this.subscription = consumer.subscriptions.create({
      channel: "ChatChannel",
      chat_id: this.chatIdValue
    }, {
      connected: () => {
        console.log("Connected to chat channel");
      },

      disconnected: () => {
        console.log("Disconnected from chat channel");
      },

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
          this.addNewMessage(data.message_html);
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
    
    // Clear the input after sending
    setTimeout(() => {
      if (this.inputTarget) {
        this.inputTarget.value = '';
        this.inputTarget.style.height = 'auto';
      }
    }, 100);
  }

  handleEnter(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.formSubmitted();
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

  addNewMessage(messageHtml) {
    const messagesContainer = document.getElementById('messages');
    if (messagesContainer) {
      // Insert the new message before the typing indicator
      const typingIndicator = messagesContainer.querySelector('.typing-indicator');
      if (typingIndicator) {
        typingIndicator.insertAdjacentHTML('beforebegin', messageHtml);
      } else {
        messagesContainer.insertAdjacentHTML('beforeend', messageHtml);
      }
      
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
