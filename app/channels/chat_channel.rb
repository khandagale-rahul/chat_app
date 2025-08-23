class ChatChannel < ApplicationCable::Channel
  def subscribed
    @chat = Chat.find(params[:chat_id])
    @other_chat_members = @chat.chat_members.where.not(user_id: current_user.id)
    stream_from "user_#{current_user.id}_chat_#{@chat.id}"
  end

  def unsubscribed
    stop_typing
  end

  def start_typing(data)
    @other_chat_members.each do |chat_member|
      ActionCable.server.broadcast("user_#{chat_member.user_id}_chat_#{@chat.id}", {
        action: "start_typing",
        user_id: current_user.id,
        username: current_user.email_address
      })
    end
  end

  def stop_typing(data = {})
    @other_chat_members.each do |chat_member|
      ActionCable.server.broadcast("user_#{chat_member.user_id}_chat_#{@chat.id}", {
        action: "stop_typing",
        user_id: current_user.id,
        username: current_user.email_address
      })
    end
  end

  private

  def current_user
    @current_user ||= Current.session.user
  end
end
