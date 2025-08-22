class CreateMessages < ActiveRecord::Migration[8.0]
  def change
    create_table :messages do |t|
      t.integer :chat_id, null: false
      t.integer :sender_id, null: false
      t.text :text, null: false

      t.timestamps
    end

    add_index :messages, :chat_id
    add_index :messages, :sender_id
    add_index :messages, :created_at
    add_index :messages, [ :chat_id, :created_at ]
    add_foreign_key :messages, :chats, column: :chat_id
    add_foreign_key :messages, :users, column: :sender_id
  end
end
