class ChatChannel < ApplicationCable::Channel
  def subscribed
    @chat = Chat.find(params[:chat_id])
    stream_from "chat_#{@chat.id}"
  end

  def unsubscribed
    stop_typing
  end

  def start_typing(data)
    ActionCable.server.broadcast("chat_#{@chat.id}", {
      action: "start_typing",
      user_id: current_user.id,
      username: current_user.email_address
    })
  end

  def stop_typing(data = {})
    ActionCable.server.broadcast("chat_#{@chat.id}", {
      action: "stop_typing",
      user_id: current_user.id,
      username: current_user.email_address
    })
  end

  private

  def current_user
    Current.session.user
  end
end
