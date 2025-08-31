class ChatChannel < ApplicationCable::Channel
  def subscribed
    stream_for current_user
  end

  def unsubscribed
  end

  def mark_all_chats_received
    current_user.received_messages.update_all(received_at: true)
  end

  # def start_typing(data)
  #   @other_chat_members.each do |chat_member|
  #     ActionCable.server.broadcast("user_#{chat_member.user_id}_chat_#{@chat.id}", {
  #       action: "start_typing",
  #       user_id: current_user.id,
  #       username: current_user.email_address
  #     })
  #   end
  # end

  # def stop_typing(data = {})
  #   @other_chat_members.each do |chat_member|
  #     ActionCable.server.broadcast("user_#{chat_member.user_id}_chat_#{@chat.id}", {
  #       action: "stop_typing",
  #       user_id: current_user.id,
  #       username: current_user.email_address
  #     })
  #   end
  # end

  private

  def current_user
    @current_user ||= Current.session.user
  end
end
