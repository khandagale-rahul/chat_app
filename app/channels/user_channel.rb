class UserChannel < ApplicationCable::Channel
  def subscribed
    stream_for current_user

    mark_all_chats_received
  end

  def unsubscribed
  end

  def mark_all_chats_received
    # current_user.received_messages.
  end

  def start_typing(data)
    chat = Chat.find_by(id: data["chat_id"])
    return unless chat
    chat.chat_members.where.not(user_id: current_user.id).each do |chat_member|
      UserChannel.broadcast_to(chat_member.user, {
        action: "start_typing",
        chat_id: chat.id,
        username: current_user.email_address
      })
    end
  end

  def get_previous_messages(data)
    chat = current_user.chats.find_by(id: data["chat_id"])
    messages = chat.messages
    messages = messages.where("id < ?", data["top_id"]) if data["top_id"].present?
    messages = messages.order(id: :desc).limit(20)

    if chat
      UserChannel.broadcast_to(current_user, {
        action: "bulk_chats",
        messages: MessageSerializer.new(messages).serializable_hash
      })
    end
  end

  def update_last_seen
    current_user.update(last_seen_at: Time.now)
  end

  def check_active_status(data)
    chat = current_user.chats.find_by(id: data["chat_id"])
    last_seen = chat.users.where.not(id: current_user.id).last.last_seen_at

    status = if last_seen.nil?
      "Offline"
    elsif last_seen > (Time.now - 30.seconds)
      "Online"
    elsif last_seen.today?
       "last seen today at #{last_seen.strftime('%I:%M %P')}"
    elsif last_seen.yesterday?
      "last seen yesterday? at #{last_seen.strftime('%I:%M %P')}"
    else
      "last seen on #{last_seen.strftime('%d/%m/%Y')} at #{last_seen.strftime('%I:%M %P')}"
    end

    UserChannel.broadcast_to(current_user, {
      action: "chat_description",
      status: status
    })
  end

  def create_message(data)
    chat = current_user.chats.find_by(id: data["chat_id"])
    return unless chat

    message = chat.messages.build(text: data["message"], sender: current_user)
    unless message.save
      UserChannel.broadcast_to(current_user, {
        action: "error",
        errors: message.errors.full_messages
      })
    end
  end

  private

  def current_user
    @current_user ||= Current.session.user
  end
end
