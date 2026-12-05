# Speak Up Circle – Backend API

Node.js, Express.js, SQLite3, JWT, and `bcryptjs` backend for the **Speak Up Circle** community platform.

## Setup (VS Code / Standalone)

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

The standalone backend starts on `http://localhost:5000` and initializes the SQLite database automatically at `backend/database/speak_up_circle.sqlite`.

When running the full-stack workspace from the repository root (`npm run dev`), Express and the Vite React frontend run together on port `3000`.

## Database Guarantees

- **Zero fake users**: `users`, `user_follows`, `circle_followers`, `circle_members`, `event_registrations`, `posts`, `messages`, and `notifications` start completely empty.
- **10 Initial Circles**: Technology Circle, Coding Circle, Artificial Intelligence Circle, Web Development Circle, Sports Circle, Photography Circle, Music Circle, Entrepreneurship Circle, Reading Circle, and Arts Circle (each starting with 0 followers and 0 members).
- **Dynamic Counts**: All follower counts, member counts, and event participant counts are computed dynamically from SQLite records.

## REST API Endpoints (Postman Guide)

### Authentication
- `POST /api/auth/register` — `{ name, username, email, password, bio?, location? }` -> `{ token, user }`
- `POST /api/auth/login` — `{ emailOrUsername, password }` -> `{ token, user }`
- `GET /api/auth/me` — Header `Authorization: Bearer <token>` -> `{ user }`

### Circles
- `GET /api/circles` — List all circles with dynamic counts
- `GET /api/circles/:id` — Circle details, counts, events, and announcements
- `POST /api/circles` *(Auth)* — Create a new circle `{ circle_name, description, category, image? }`
- `POST /api/circles/:id/follow` *(Auth)* — Follow a circle
- `DELETE /api/circles/:id/follow` *(Auth)* — Unfollow a circle
- `POST /api/circles/:id/join` *(Auth)* — Join a circle
- `DELETE /api/circles/:id/join` *(Auth)* — Leave a circle

### Events
- `GET /api/events` — List all events with dynamic participant counts
- `GET /api/events/upcoming` — List upcoming events
- `GET /api/events/:id` — Single event details
- `POST /api/events/:id/register` *(Auth)* — Register for an event (duplicates blocked with `409`)
- `DELETE /api/events/:id/register` *(Auth)* — Cancel event registration

### Announcements
- `GET /api/announcements` — All announcements
- `GET /api/circles/:id/announcements` — Announcements for a specific circle
- `POST /api/circles/:id/announcements` *(Auth)* — `{ title, description }`

### Notifications
- `GET /api/notifications` *(Auth)* — Current user's notifications
- `PATCH /api/notifications/:id/read` *(Auth)* — Mark notification as read
- `PATCH /api/notifications/read-all` *(Auth)* — Mark all notifications as read

### User Collections & Community
- `GET /api/users/me/circles` *(Auth)* — Joined and followed circles
- `GET /api/users/me/events` *(Auth)* — Registered events
- `PATCH /api/users/me` *(Auth)* — Update profile
- `GET /api/users` — Registered community accounts (empty until users register)
- `GET /api/users/:id` — Public user profile
- `POST /api/users/:id/follow` *(Auth)* — Toggle follow user
- `GET /api/posts`, `POST /api/posts`, `PATCH /api/posts/:id`, `DELETE /api/posts/:id`, `POST /api/posts/:id/like`, `POST /api/posts/:id/comments`, `POST /api/posts/:id/share`
- `GET /api/messages`, `POST /api/messages`, `PATCH /api/messages/read/:partnerId`
