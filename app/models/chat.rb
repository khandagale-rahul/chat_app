class Chat < ApplicationRecord
  has_many :chat_members, dependent: :destroy
  has_many :users, through: :chat_members
  has_many :messages, dependent: :destroy

  def display_name_for(current_user)
    name.presence || "Chat"
  end

  def user_ids=(ids)
    self.users = User.where(id: ids.reject(&:blank?))
  end
end
