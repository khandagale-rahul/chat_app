class GroupChannel < ApplicationCable::Channel
  def subscribed
    @group = Group.find(params[:group_id])
    stream_from "group_#{@group.id}"
  end

  def unsubscribed
    stop_typing
  end

  def start_typing(data)
    ActionCable.server.broadcast("group_#{@group.id}", {
      action: "start_typing",
      user_id: current_user.id,
      username: current_user.email_address
    })
  end

  def stop_typing(data = {})
    ActionCable.server.broadcast("group_#{@group.id}", {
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
