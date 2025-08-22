# This file should ensure the existence of records required to run the application in every environment (production,
# development, test). The code here should be idempotent so that it can be executed at any point in every environment.
# The data can then be loaded with the bin/rails db:seed command (or created alongside the database with db:setup).

puts "Creating seed data..."

# Create 2 users
user1 = User.find_or_initialize_by(email_address: 'rk@example.com') do |u|
  u.name = 'Rahul Kumar'
  u.phone_number = '1234567890'
  u.password = 'password'
end
user1.save!

user2 = User.find_or_initialize_by(email_address: 'tk@example.com') do |u|
  u.name = 'Tarun Kumar'
  u.phone_number = '2234567890'
  u.password = 'password'
end
user2.save!

puts "Created #{User.count} users"

# Create 1 chat
chat = Chat.find_or_create_by!(name: 'Test Chat') do |c|
  c.description = 'A simple test chat'
end

puts "Created chat: #{chat.name}"

# Add both users to the chat
ChatMember.find_or_create_by!(chat: chat, user: user1)
ChatMember.find_or_create_by!(chat: chat, user: user2)

puts "Added users to chat"

puts "Seed data creation completed!"
puts "Users: #{User.pluck(:name, :email_address)}"
puts "Chat: #{chat.name} (#{chat.chat_members.count} members)"
