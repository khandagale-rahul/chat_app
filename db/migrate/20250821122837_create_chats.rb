class CreateChats < ActiveRecord::Migration[8.0]
  def change
    create_table :chats do |t|
      t.string :name, null: false
      t.string :description

      t.timestamps
    end
    
    add_index :chats, :name
    add_index :chats, :created_at
  end
end
