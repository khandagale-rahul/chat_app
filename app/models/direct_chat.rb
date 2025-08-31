class DirectChat < Chat
  validates :chat_members, length: { is: 2, message: "Direct chat must have exactly 2 members" }

  def other_user(current_user)
    users.where.not(id: current_user.id).first
  end

  def display_name_for(current_user)
    other_user(current_user)&.name || "Direct Chat"
  end
end
