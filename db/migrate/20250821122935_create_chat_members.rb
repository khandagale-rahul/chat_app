class CreateChatMembers < ActiveRecord::Migration[8.0]
  def change
    create_table :chat_members do |t|
      t.integer :chat_id, null: false
      t.integer :user_id, null: false

      t.timestamps
    end

    add_index :chat_members, :chat_id
    add_index :chat_members, :user_id
    add_index :chat_members, [ :chat_id, :user_id ], unique: true
    add_foreign_key :chat_members, :chats, column: :chat_id
    add_foreign_key :chat_members, :users, column: :user_id
  end
end
