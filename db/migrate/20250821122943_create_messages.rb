class CreateMessages < ActiveRecord::Migration[8.0]
  def change
    create_table :messages do |t|
      t.integer :group_id
      t.integer :sender_id
      t.text :text

      t.timestamps
    end
  end
end
