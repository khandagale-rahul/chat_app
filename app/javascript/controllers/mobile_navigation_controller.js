import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["chatList", "chatPanel", "emptyChatPanel"]

  connect() {
    // Only initialize if we have the required elements
    if (this.hasChatListTarget && this.hasChatPanelTarget) {
      this.checkMobileView();
      this.resizeHandler = () => this.checkMobileView();
      window.addEventListener('resize', this.resizeHandler);
    }
  }

  disconnect() {
    if (this.resizeHandler) {
      window.removeEventListener('resize', this.resizeHandler);
    }
  }

  checkMobileView() {
    const isMobile = window.innerWidth <= 768;
    
    if (isMobile) {
      // On mobile, show only one panel at a time
      document.body.classList.add('mobile-view');
    } else {
      // On desktop, show both panels
      document.body.classList.remove('mobile-view');
      this.showBothPanels();
    }
  }

  showChatList() {
    if (window.innerWidth <= 768 && this.hasChatListTarget && this.hasChatPanelTarget) {
      this.chatListTarget.classList.add('active');
      this.chatPanelTarget.classList.remove('active');
    }
  }

  showChatPanel() {
    if (window.innerWidth <= 768 && this.hasChatListTarget && this.hasChatPanelTarget) {
      this.chatListTarget.classList.remove('active');
      this.chatPanelTarget.classList.add('active');
    }
  }

  showBothPanels() {
    if (this.hasChatListTarget && this.hasChatPanelTarget) {
      this.chatListTarget.classList.add('active');
      this.chatPanelTarget.classList.add('active');
    }
  }

  toggleView() {
    if (window.innerWidth <= 768 && this.hasChatListTarget && this.hasChatPanelTarget) {
      const chatListVisible = this.chatListTarget.classList.contains('active');
      
      if (chatListVisible) {
        this.showChatPanel();
      } else {
        this.showChatList();
      }
    }
  }

  // Action to go back to chat list from chat view on mobile
  backToChatList() {
    this.showChatList();
  }
}