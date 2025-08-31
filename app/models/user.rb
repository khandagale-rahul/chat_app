class User < ApplicationRecord
  has_secure_password
  has_many :sessions, dependent: :destroy
  has_many :chat_members, dependent: :destroy
  has_many :chats, through: :chat_members
  has_many :sent_messages, class_name: "Message", foreign_key: "sender_id", dependent: :destroy
  has_many :messages, through: :chats

  normalizes :email_address, with: ->(e) { e.strip.downcase }

  def received_messages
    messages.where.not(sender_id: id)
  end
end
