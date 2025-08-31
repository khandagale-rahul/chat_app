class MessageSerializer
  include Alba::Resource

  attributes :id, :text, :created_at, :sender_id
  has_many :message_reactions
end
