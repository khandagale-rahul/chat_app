# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Technology Stack

- **Framework**: Ruby on Rails 8.0.2
- **Database**: PostgreSQL (development) / SQLite3 (for solid cache, queue, cable)
- **Frontend**: Stimulus + Turbo (Hotwire stack)
- **CSS**: Bootstrap with Sass preprocessing
- **View Templates**: HAML
- **Authentication**: Session-based with `has_secure_password`
- **Deployment**: Kamal with Docker

## Common Commands

### Development Server
```bash
# Start the development server with CSS watching
bin/dev

# Or start components separately
bin/rails server
yarn watch:css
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
# Run all tests except system tests
bin/rails test

# Run system tests with browser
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

## Architecture

### Core Models
- **User**: Authentication with `has_secure_password`, email normalization
- **Session**: User session management with IP and user agent tracking
- **Chat**: Chat rooms/groups
- **ChatMember**: Join table for users in chats
- **Message**: Messages within chats with sender tracking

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
- Multiple databases: primary (app data), cache (Solid Cache), queue (Solid Queue), cable (Solid Cable)
- Uses Rails 8's new Solid stack for caching, background jobs, and WebSocket connections

### Real-time Features
- **ActionCable WebSockets** for real-time messaging via `ChatChannel` and `UserChannel`
- **Live typing indicators** using Stimulus controller (`user_controller.js`)
- **Message broadcasting** with ActionCable after creation (not Turbo Streams)
- **Dual channel system**: `UserChannel` for bulk message loading, `ChatChannel` for typing indicators
- **Channel subscriptions** per user and per chat for isolated real-time communication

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