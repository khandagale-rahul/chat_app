class Message < ApplicationRecord
  belongs_to :chat
  belongs_to :sender, class_name: "User"
  has_many :chat_members, through: :chat
  has_many :message_reactions, dependent: :destroy

  after_commit :broadcast_message

  delegate :name, to: :sender, prefix: true

  def broadcast_message
    chat_members.where.not(user_id: sender_id).each do |chat_member|
      UserChannel.broadcast_to(chat_member.user, {
        action: "new_message",
        message: MessageSerializer.new(self).serializable_hash
      })
    end
  end
end
