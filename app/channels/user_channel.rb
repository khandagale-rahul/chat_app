class UserChannel < ApplicationCable::Channel
  def subscribed
    stream_for current_user
  end

  def unsubscribed
    stop_typing
  end

  def start_typing(data)
  end

  def stop_typing(data = {})
  end

  def get_last_messages(data)
    chat = current_user.chats.find_by(id: data["chat_id"])
    messages = chat.messages
    messages = messages.where("id < ?", data["top_id"]) if data["top_id"].present?
    messages = messages.order(id: :desc).limit(20)

    if chat
      UserChannel.broadcast_to(
        current_user,
        {
          action: "bulk_chats",
          messages: messages.map do |message|
            {
              sender_id: message.sender_id, text: message.text, created_at: message.created_at, id: message.id
            }
          end
        }
      )
    end
  end

  private

  def current_user
    @current_user ||= Current.session.user
  end
end
