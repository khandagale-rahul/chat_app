class ChatMembersController < ApplicationController
  before_action :set_chat_member, only: %i[ show edit update destroy ]

  # GET /chat_members or /chat_members.json
  def index
    @chat_members = ChatMember.all
  end

  # GET /chat_members/1 or /chat_members/1.json
  def show
  end

  # GET /chat_members/new
  def new
    @chat_member = ChatMember.new
  end

  # GET /chat_members/1/edit
  def edit
  end

  # POST /chat_members or /chat_members.json
  def create
    @chat_member = ChatMember.new(chat_member_params)

    respond_to do |format|
      if @chat_member.save
        format.html { redirect_to @chat_member, notice: "Chat member was successfully created." }
        format.json { render :show, status: :created, location: @chat_member }
      else
        format.html { render :new, status: :unprocessable_entity }
        format.json { render json: @chat_member.errors, status: :unprocessable_entity }
      end
    end
  end

  # PATCH/PUT /chat_members/1 or /chat_members/1.json
  def update
    respond_to do |format|
      if @chat_member.update(chat_member_params)
        format.html { redirect_to @chat_member, notice: "Chat member was successfully updated.", status: :see_other }
        format.json { render :show, status: :ok, location: @chat_member }
      else
        format.html { render :edit, status: :unprocessable_entity }
        format.json { render json: @chat_member.errors, status: :unprocessable_entity }
      end
    end
  end

  # DELETE /chat_members/1 or /chat_members/1.json
  def destroy
    @chat_member.destroy!

    respond_to do |format|
      format.html { redirect_to chat_members_path, notice: "Chat member was successfully destroyed.", status: :see_other }
      format.json { head :no_content }
    end
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_chat_member
      @chat_member = ChatMember.find(params.expect(:id))
    end

    # Only allow a list of trusted parameters through.
    def chat_member_params
      params.expect(chat_member: [ :chat_id, :user_id ])
    end
end
