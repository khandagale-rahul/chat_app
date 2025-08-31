import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

// Connects to data-controller="chat"
export default class extends Controller {
  // static targets = ["input", "indicator"]
  static values = { userId: String }

  connect() {
    this.typingTimer = null;
    this.isTyping = false;
    this.typingUsers = new Set();

    this.subscription = consumer.subscriptions.create({
      channel: "ChatChannel",
      user_id: this.userIdValue
    }, {
      connected: () => {},

      disconnected: () => {},

      received: (data) => {
      }
    });
  }

  disconnect() {
    if (this.subscription) {
      this.subscription.unsubscribe();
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

}
