class User < ApplicationRecord
  has_secure_password
  has_many :sessions, dependent: :destroy
  has_many :group_members, dependent: :destroy
  has_many :groups, through: :group_members
  has_many :sent_messages, class_name: 'Message', foreign_key: 'sender_id', dependent: :destroy

  normalizes :email_address, with: ->(e) { e.strip.downcase }
end
