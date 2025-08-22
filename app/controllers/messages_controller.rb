class MessagesController < ApplicationController
  before_action :set_group
  before_action :set_message, only: %i[ show edit update destroy ]

  def index
    @messages = @group.messages.includes(:sender).order(:created_at)

    render json: {}, status: :no_content
  end

  def show
  end

  def new
    @message = @group.messages.build
  end

  def edit
  end

  def create
    @message = @group.messages.build(message_params)
    @message.sender = Current.user

    respond_to do |format|
      if @message.save
        format.html { redirect_to @group, notice: "Message was successfully sent." }
        format.json { render :show, status: :created, location: [@group, @message] }
      else
        format.html { redirect_to @group, alert: "Failed to send message." }
        format.json { render json: @message.errors, status: :unprocessable_entity }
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
    def set_group
      @group ||= Group.find(params.expect(:group_id))
    end

    def set_message
      @message = @group.messages.find(params.expect(:id))
    end

    def message_params
      params.expect(message: [:text])
    end
end
