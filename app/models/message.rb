class Message < ApplicationRecord
  belongs_to :group
  belongs_to :sender, class_name: 'User'

  after_create :broadcast_message

  def broadcast_message
    broadcast_append_to(
      [group, "messages"],
      target: 'messages',
      partial: 'messages/message',
      locals: { message: self }
    )
  end
end
