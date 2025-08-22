import { Controller } from "@hotwired/stimulus"
import consumer from "channels/consumer"

export default class extends Controller {
  static targets = ["input", "indicator"]
  static values = { groupId: String }

  connect() {
    this.typingTimer = null;
    this.isTyping = false;
    this.typingUsers = new Set();

    this.subscription = consumer.subscriptions.create({
      channel: "GroupChannel",
      group_id: this.groupIdValue
    }, {
      connected: () => {
      },

      disconnected: () => {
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
          const messagesContainer = document.getElementById('messages');
          messagesContainer.insertAdjacentHTML('beforeend', data.message_html);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }
      }
    });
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

  formSubmitted() {
    this.stopTyping();
  }

  startTyping() {
    if (!this.isTyping) {
      this.isTyping = true;
      this.subscription.perform('start_typing');
    }
  }

  stopTyping() {
    if (this.isTyping) {
      this.isTyping = false;
      this.subscription.perform('stop_typing');
    }
  }

  updateTypingIndicator() {
    if (this.typingUsers.size === 0) {
      this.indicatorTarget.style.display = 'none';
    } else {
      const userList = Array.from(this.typingUsers).join(', ');
      const verb = this.typingUsers.size === 1 ? 'is' : 'are';
      this.indicatorTarget.innerHTML = `<em>${userList} ${verb} typing...</em>`;
      this.indicatorTarget.style.display = 'block';
    }
  }
}
