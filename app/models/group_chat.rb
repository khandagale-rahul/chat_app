class GroupChat < Chat
  validates :chat_members, length: { minimum: 2, message: "Group chat must have at least 2 members" }
  validates :name, presence: true

  def display_name_for(current_user)
    name.presence || "Group Chat"
  end

  def admin_users
    chat_members.where(is_admin: true).includes(:user).map(&:user)
  end

  def regular_members
    chat_members.where(is_admin: false).includes(:user).map(&:user)
  end

  def member_count
    chat_members.count
  end
end