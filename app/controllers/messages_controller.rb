class MessagesController < ApplicationController
  before_action :set_chat
  before_action :set_message, only: %i[ show edit update destroy ]

  def index
    @messages = @chat.messages.includes(:sender).order(:created_at)

    render json: {}, status: :no_content
  end

  def show
  end

  def new
    @message = @chat.messages.build
  end

  def edit
  end

  def create
    @message = @chat.messages.build(message_params)
    @message.sender = Current.user

    respond_to do |format|
      if @message.save
        format.html { redirect_to @chat, notice: "Message was successfully sent." }
        format.turbo_stream { render turbo_stream: {}, status: :no_content }
      else
        format.html { redirect_to @chat, alert: "Failed to send message." }
        format.turbo_stream { render turbo_stream: @message.errors, status: :unprocessable_entity }
      end
    end
  end

  def update
    respond_to do |format|
      if @message.update(message_params)
        format.html { redirect_to @message, notice: "Message was successfully updated.", status: :see_other }
        format.json { render :show, status: :ok, location: @message }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @message.errors, status: :unprocessable_entity }
      end
    end
  end

  def destroy
    @message.destroy!

    respond_to do |format|
      format.html { redirect_to messages_path, notice: "Message was successfully destroyed.", status: :see_other }
      format.json { head :no_content }
    end
  end

  private
    def set_chat
      @chat ||= Chat.find(params.expect(:chat_id))
    end

    def set_message
      @message = @chat.messages.find(params.expect(:id))
    end

    def message_params
      params.expect(message: [ :text ])
    end
end
