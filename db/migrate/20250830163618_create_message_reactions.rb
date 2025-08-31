class CreateMessageReactions < ActiveRecord::Migration[8.0]
  def change
    create_table :message_reactions do |t|
      t.references :message, index: true
      t.references :user, index: true
      t.datetime :received_at
      t.datetime :read_at

      t.timestamps
    end
  end
end
