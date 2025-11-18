# Rails Real-Time Chat Application

A modern, real-time chat application built with Ruby on Rails 8, featuring WebSocket-based messaging, typing indicators, and both direct and group chat capabilities.

## Features

- **Real-time Messaging**: Instant message delivery using ActionCable WebSockets
- **Direct & Group Chats**: Support for one-on-one conversations and group discussions
- **Typing Indicators**: Live typing status updates for active conversations
- **Online Status**: Real-time user presence tracking with last seen timestamps
- **Message Reactions**: React to messages with emoji reactions
- **Responsive UI**: Bootstrap-powered interface that works on all devices
- **Secure Authentication**: Session-based authentication with encrypted passwords
- **Message History**: Infinite scroll pagination for loading previous messages

## Technology Stack

- **Backend**: Ruby on Rails 8.0.2
- **Ruby**: 3.4.3
- **Node.js**: 20.19.4
- **Database**: PostgreSQL (primary) + SQLite3 (Solid Cache/Queue/Cable)
- **Frontend**:
  - Hotwire (Turbo + Stimulus)
  - Bootstrap 5 with Sass
  - JavaScript ES6+ with Import Maps
- **Real-time**: ActionCable WebSockets
- **Template Engine**: HAML
- **JSON Serialization**: Alba
- **Authentication**: BCrypt with `has_secure_password`
- **Deployment**: Kamal with Docker
- **Web Server**: Puma with Thruster

## Prerequisites

Before you begin, ensure you have the following installed:

- Ruby 3.4.3 (use [rbenv](https://github.com/rbenv/rbenv) or [rvm](https://rvm.io/))
- Node.js 20.19.4 (use [nvm](https://github.com/nvm-sh/nvm))
- PostgreSQL 16+
- Yarn or npm
- Docker & Docker Compose (optional, for containerized development)

## Getting Started

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/chat_app.git
   cd chat_app
   ```

2. **Install Ruby dependencies**
   ```bash
   bundle install
   ```

3. **Install Node.js dependencies**
   ```bash
   yarn install
   # or
   npm install
   ```

4. **Setup the database**

   Make sure PostgreSQL is running, then:
   ```bash
   bin/rails db:setup
   ```

   This will create all databases (primary, cache, queue, cable), run migrations, and seed initial data.

   Default PostgreSQL credentials:
   - Username: `admin`
   - Password: `admin`
   - Database: `chat_app_development`

5. **Start the development server**
   ```bash
   bin/dev
   ```

   This starts both the Rails server and CSS watcher using Foreman.

   The application will be available at [http://localhost:3000](http://localhost:3000)

### Docker Development Setup

Alternatively, you can run the application using Docker:

1. **Build and start containers**
   ```bash
   docker-compose up --build
   ```

2. **Setup the database** (in another terminal)
   ```bash
   docker-compose exec web bin/rails db:setup
   ```

3. **Access the application**

   Navigate to [http://localhost:3000](http://localhost:3000)

Docker services:
- Rails app: Port 3000
- PostgreSQL: Port 5450 (host) → 5432 (container)
- Redis: Port 6380 (host) → 6379 (container)

## Database Architecture

The application uses a multi-database setup:

- **Primary Database (PostgreSQL)**: User data, chats, messages, reactions
- **Cache Database (SQLite3)**: Solid Cache for Rails caching
- **Queue Database (SQLite3)**: Solid Queue for background jobs
- **Cable Database (SQLite3)**: Solid Cable for ActionCable connections

## Core Models

- **User**: Authentication, profile, and session management
- **Chat**: Base class with Single Table Inheritance (STI)
  - `DirectChat`: One-on-one conversations
  - `GroupChat`: Multi-user group conversations
- **ChatMember**: Join table managing user membership in chats
- **Message**: Chat messages with sender tracking
- **MessageReaction**: Emoji reactions on messages
- **Session**: User session tracking with IP and user agent

## Real-Time Architecture

### WebSocket Channels

The application uses two ActionCable channels:

1. **UserChannel** (`app/channels/user_channel.rb`)
   - Handles bulk message operations and status updates
   - Methods:
     - `get_previous_messages`: Load message history with pagination
     - `create_message`: Send new messages via WebSocket
     - `update_last_seen`: Update user presence timestamp
     - `check_active_status`: Get online/offline status of chat participants
     - `start_typing`: Broadcast typing indicators

2. **ChatChannel** (`app/channels/chat_channel.rb`)
   - Per-chat subscriptions for real-time updates
   - Handles typing indicators and presence

### Message Flow

1. User sends message via form submission or WebSocket
2. Message is created in database
3. `after_commit` callback broadcasts to ActionCable
4. Other chat members receive message in real-time
5. Frontend Stimulus controller updates UI

## API Endpoints

### Authentication
- `POST /session` - Sign in
- `DELETE /session` - Sign out
- `GET /registration/new` - Registration form
- `POST /registration` - Create account

### Chats
- `GET /chats` - List all user's chats
- `GET /chats/:id` - Show specific chat
- `POST /chats` - Create new direct/group chat

### Messages
- `GET /chats/:chat_id/messages` - List messages (JSON)
- `POST /chats/:chat_id/messages` - Create message
- `PATCH /chats/:chat_id/messages/:id` - Update message
- `DELETE /chats/:chat_id/messages/:id` - Delete message

## Testing

```bash
# Run all tests
bin/rails test

# Run specific test file
bin/rails test test/models/user_test.rb

# Run system tests
bin/rails test:system

# Run code quality checks
bundle exec rubocop
bundle exec brakeman
```

## Development Commands

### Rails Console
```bash
bin/rails console
```

### Database Operations
```bash
# Run migrations
bin/rails db:migrate

# Reset database
bin/rails db:reset

# Drop and recreate
bin/rails db:drop db:create db:migrate db:seed
```

### Asset Management
```bash
# Build CSS once
yarn build:css

# Watch CSS for changes
yarn watch:css

# Precompile assets for production
bin/rails assets:precompile
```

## Deployment

The application is configured for deployment with [Kamal](https://kamal-deploy.org/).

```bash
# Deploy to production
kamal deploy

# View logs
kamal logs

# Run Rails console on production
kamal console

# SSH into production container
kamal shell

# Database console on production
kamal dbc
```

## Environment Variables

Create a `.env` file in the root directory for local development:

```env
DATABASE_URL=postgresql://admin:admin@localhost:5432/chat_app_development
RAILS_ENV=development
PORT=3000
RUBY_DEBUG_OPEN=true
SOLID_QUEUE_IN_PUMA=true
```

For production, configure:
- `SECRET_KEY_BASE`
- `DATABASE_URL`
- `RAILS_MASTER_KEY`

## Project Structure

```
chat_app/
├── app/
│   ├── channels/          # ActionCable channels
│   ├── controllers/       # Request handlers
│   ├── javascript/        # Stimulus controllers
│   ├── models/           # ActiveRecord models
│   ├── serializers/      # Alba JSON serializers
│   └── views/            # HAML templates
├── config/
│   ├── cable.yml         # ActionCable configuration
│   ├── database.yml      # Multi-database setup
│   └── routes.rb         # Application routes
├── db/
│   ├── migrate/          # Database migrations
│   └── seeds.rb          # Seed data
├── public/               # Static files
├── storage/              # Solid Cache/Queue/Cable databases
└── test/                 # Test suite
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Code Quality

The project follows Ruby and Rails best practices:

- **RuboCop**: Ruby style guide enforcement
- **Brakeman**: Security vulnerability scanning
- **Rails conventions**: RESTful routing, skinny controllers, fat models

## Troubleshooting

### Common Issues

**Database connection errors**
- Verify PostgreSQL is running: `psql -U admin -d chat_app_development`
- Check credentials in [config/database.yml](config/database.yml)

**ActionCable not connecting**
- WebSocket endpoint: `ws://localhost:3000/cable`
- Check browser console for connection errors
- Verify Redis is running (if using Redis adapter in production)

**CSS not loading**
- Run `yarn build:css` to compile stylesheets
- Check [app/assets/builds/application.css](app/assets/builds/application.css) exists

**Ruby version mismatch**
- Install Ruby 3.4.3: `rbenv install 3.4.3`
- Set local version: `rbenv local 3.4.3`

**Node.js version mismatch**
- Install Node 20.19.4: `nvm install 20.19.4`
- Use correct version: `nvm use 20.19.4`

## License

This project is available as open source under the terms of the [MIT License](LICENSE).

## Acknowledgments

- Built with [Ruby on Rails 8](https://rubyonrails.org/)
- Real-time features powered by [ActionCable](https://guides.rubyonrails.org/action_cable_overview.html)
- Frontend framework by [Hotwire](https://hotwired.dev/)
- Styling with [Bootstrap 5](https://getbootstrap.com/)

## Contact

For questions or support, please open an issue on GitHub.

---

Made with Ruby on Rails 8
