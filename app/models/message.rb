class Message < ApplicationRecord
  belongs_to :group
  belongs_to :sender, class_name: 'User'

  after_create :broadcast_message

  def broadcast_message
    ActionCable.server.broadcast("group_#{group.id}", {
      action: "new_message",
      message_html: ApplicationController.render(
        partial: 'messages/message',
        locals: { message: self }
      )
    })
  end
end
