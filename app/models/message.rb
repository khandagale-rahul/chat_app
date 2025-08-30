class Message < ApplicationRecord
  belongs_to :chat
  belongs_to :sender, class_name: "User"
  has_many :chat_members, through: :chat

  after_commit :broadcast_message

  def broadcast_message
    chat_members.where.not(user_id: sender_id).each do |chat_member|
      UserChannel.broadcast_to(chat_member.user, {
        action: "new_message",
        text: text,
        sender_name: sender.name,
        date_time: created_at
      })
    end
  end
end
