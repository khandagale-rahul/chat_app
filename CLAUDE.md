# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Technology Stack

- **Framework**: Ruby on Rails 8.0.2
- **Ruby Version**: 3.4.3 (required)
- **Node.js Version**: 20.19.4 (specified in `.node-version`)
- **Database**: PostgreSQL (primary app data) / SQLite3 (for solid cache, queue, cable)
- **Frontend**: Stimulus + Turbo (Hotwire stack)
- **CSS**: Bootstrap with Sass preprocessing
- **View Templates**: HAML
- **Authentication**: Session-based with `has_secure_password`
- **JSON Serialization**: Alba serializer
- **Deployment**: Kamal with Docker
- **Web Server**: Puma with Thruster (HTTP caching/compression)

## Common Commands

### Development Server
```bash
# Start the development server with CSS watching (recommended)
bin/dev

# Or start components separately
bin/rails server
yarn watch:css

# Development server runs on port 3000 by default
# Set PORT environment variable to change: PORT=4000 bin/dev
```

### Database
```bash
# Setup database (first time)
bin/rails db:setup

# Run migrations
bin/rails db:migrate

# Reset database with seed data
bin/rails db:reset
```

### Testing
```bash
# Run all tests
bin/rails test

# Run specific test file
bin/rails test test/models/user_test.rb

# Run system tests (requires Chrome/ChromeDriver)
bin/rails test:system
```

### Code Quality
```bash
# Run RuboCop linter
bundle exec rubocop

# Security analysis
bundle exec brakeman
```

### Assets
```bash
# Build CSS once
yarn build:css

# Watch CSS for changes (auto-rebuild)
yarn watch:css

# Precompile all assets for production
bin/rails assets:precompile
```

### Docker Development
```bash
# Build and start services
docker-compose up --build

# Start services (after first build)
docker-compose up

# Run commands in container
docker-compose exec web bin/rails console
docker-compose exec web bin/rails db:migrate
```

### Deployment (Kamal)
```bash
# Deploy to production
kamal deploy

# Run Rails console on production
kamal console

# SSH into production container
kamal shell

# View production logs
kamal logs

# Run database console on production
kamal dbc
```

## Architecture

### Core Models
- **User**: Authentication with `has_secure_password`, email normalization, last seen tracking
- **Session**: User session management with IP and user agent tracking
- **Chat**: Base class with STI for DirectChat and GroupChat types
- **ChatMember**: Join table for users in chats with membership tracking
- **Message**: Messages within chats with sender tracking and reactions
- **MessageReaction**: Emoji reactions to messages with user tracking

### Authentication System
- Session-based authentication via `Authentication` concern in `app/controllers/concerns/authentication.rb`
- Uses signed cookies for session persistence
- Tracks user agent and IP address for security
- Current user/session accessible via `Current` model

### Frontend Architecture
- **Stimulus controllers** in `app/javascript/controllers/` for JavaScript behavior
- **Turbo** for SPA-like navigation without full page reloads
- **Bootstrap** styling with custom Sass in `app/assets/stylesheets/application.bootstrap.scss`
- **Import maps** for JavaScript module management

### Database Configuration
- **Multiple databases**: Primary (PostgreSQL for app data), cache/queue/cable (SQLite3 for Solid stack)
- **Development**: PostgreSQL for primary DB with username/password: admin/admin
  - Local port: 5432 (native) or 5450 (Docker)
- **Solid Stack**: Uses Rails 8's Solid Cache, Queue, and Cable with separate SQLite databases
- **Database locations**: cache/queue/cable databases stored in `storage/` directory
- **Test environment**: Uses PostgreSQL for primary database only
- **Production**: PostgreSQL for primary database, SQLite3 for cache/queue/cable in `storage/` directory

### Real-time Features
- **ActionCable WebSockets** for real-time messaging via `ChatChannel` and `UserChannel`
- **WebSocket endpoint**: Mounted at `/cable`
- **Live typing indicators** using Stimulus controller (`user_controller.js`)
- **Message broadcasting** with ActionCable after creation (not Turbo Streams)
- **Dual channel system**: `UserChannel` for bulk message loading, `ChatChannel` for typing indicators
- **Channel subscriptions** per user and per chat for isolated real-time communication

#### UserChannel WebSocket Methods
The `UserChannel` provides the following methods callable from the frontend via ActionCable:
- **`start_typing(data)`** - Broadcasts typing indicator to other chat members
  - Params: `{ chat_id: number }`
  - Broadcasts to: Other users in the chat
- **`get_previous_messages(data)`** - Loads historical messages with pagination
  - Params: `{ chat_id: number, top_id?: number }`
  - Returns: Bulk message data via `bulk_chats` action
  - Pagination: 20 messages per request, ordered by most recent
- **`update_last_seen()`** - Updates current user's last seen timestamp
  - Updates: `User.last_seen_at` to current time
- **`check_active_status(data)`** - Retrieves online/offline status of chat participants
  - Params: `{ chat_id: number }`
  - Returns: Status string ("Online", "Offline", or formatted last seen time)
  - Online threshold: Within last 30 seconds
- **`create_message(data)`** - Creates a new message via WebSocket (alternative to HTTP)
  - Params: `{ chat_id: number, message: string }`
  - Triggers: `Message.after_commit` callback for broadcasting to other users

### Key Patterns
- Controllers follow RESTful conventions with JSON API support via Jbuilder
- HAML templates for cleaner view syntax
- Authentication concern included in `ApplicationController`
- Uses Rails 8's new authentication patterns with `Current` for request-scoped data
- Messages automatically broadcast to chat channels after creation via `after_commit` callback
- Nested routing: chats contain messages (`/chats/:chat_id/messages`)

## Real-time Messaging Flow
- **Message Creation**: Users send messages via `MessagesController#create` with Turbo form submission
- **Broadcasting**: `Message` model's `after_commit` callback broadcasts to other chat members via `ActionCable`
- **Message Loading**: `UserChannel#get_previous_messages` handles bulk message retrieval for chat switching
- **Frontend Updates**: `user_controller.js` handles real-time message display and chat UI updates

## Key File Locations
- **Authentication logic**: `app/controllers/concerns/authentication.rb`
- **Real-time channels**: `app/channels/chat_channel.rb`, `app/channels/user_channel.rb`
- **Frontend controllers**: `app/javascript/controllers/user_controller.js`
- **Serializers**: `app/serializers/message_serializer.rb`, `app/serializers/message_reaction_serializer.rb`
- **Routes**: Nested resources `/chats/:chat_id/messages` for message operations
- **Database migrations**: Separate migration paths for each database in `db/`

## Development Environment Notes
- **Debug Mode**: Development server runs with `RUBY_DEBUG_OPEN=true` environment variable
- **Process Manager**: Uses Foreman (via `bin/dev`) to run web server and CSS watcher concurrently
- **Docker Services**:
  - PostgreSQL 16 on port 5450
  - Redis 7 on port 6380
  - Web app on port 3000

## Troubleshooting
- **Ruby version**: Requires Ruby 3.4.3 exactly (check with `ruby -v`)
- **Node.js version**: Requires Node.js 20.19.4 (check with `node -v`)
- **Database setup**: Run `bin/rails db:setup` for initial setup, includes all four databases
- **Database credentials**: PostgreSQL username: `admin`, password: `admin`
- **ActionCable**: Mounted at `/cable` endpoint, requires WebSocket support
- **CSS issues**: Run `yarn build:css` if styles aren't loading
- **Docker**: Use `docker-compose up --build` for clean container builds
- **Cache configuration**: Uses `:memory_store` in development, check `config/environments/development.rb`
- **Solid Queue**: Runs inside Puma process in development (controlled by `SOLID_QUEUE_IN_PUMA=true`)