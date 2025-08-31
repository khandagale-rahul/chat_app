class AddTypeToChats < ActiveRecord::Migration[8.0]
  def change
    add_column :chats, :type, :string
    add_index :chats, :type
  end
end
