class Message < ApplicationRecord
  belongs_to :chat
  belongs_to :sender, class_name: "User"
  has_many :chat_members, through: :chat

  after_commit :broadcast_message

  def broadcast_message
    chat_members.where.not(user_id: sender_id).each do |chat_member|
      ActionCable.server.broadcast("user_#{chat_member.user_id}_chat_#{chat.id}", {
        action: "new_message",
        text: text,
        sender_name: sender.name,
        time: created_at.strftime("%H:%M")
      })
    end
  end
end
