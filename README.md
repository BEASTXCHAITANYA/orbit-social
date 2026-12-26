# Orbit Social

A mini social post application: create an account, post text or photos, and like and comment on everyone's posts. Built for the 3W Full Stack Internship assignment, with a UI inspired by TaskPlanet.

**Live app:** https://orbit-social-pied-gamma.vercel.app
**API:** https://orbit-social-api-qhk7.onrender.com

## Features

- Sign up and log in with email and password (bcrypt hashes, JWT sessions)
- Post text, an image, or both
- Public feed showing the username, content, like count and comment count
- Like and comment with instant UI updates, undone if the request fails
- See the usernames of everyone who liked or commented
- Sort by newest, most liked or most commented, or show only your own posts
- Infinite scroll backed by cursor pagination
- Emoji picker and highlighted hashtags
- Responsive layout for phones and desktops
- Accessible: keyboard focus outlines, 44 px tap targets, readable contrast, reduced-motion support

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React, Vite, Material UI, React Router |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB (Atlas in production) |

## Run it locally

Needs Node.js 22.9 or newer.

**Backend** (http://localhost:4000)

```bash
cd backend
npm install
cp .env.example .env   # fill in MONGODB_URI and JWT_SECRET
npm run dev
```

To try it without a database, skip the `.env` step and run `npm run dev:memory`. It uses a temporary in-memory MongoDB, and the data is lost when it stops.

**Frontend** (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

**Tests:** `cd backend && npm test`

## Project structure

```
backend/src
  config/       environment and database setup
  models/       User and Post
  routes/       URL to controller mapping
  controllers/  request handling
  middleware/   auth, image upload, errors
  utils/        validation, cursors, image type detection
frontend/src
  api/          all calls to the backend
  context/      logged-in user, notifications
  hooks/        useFeed: paging and local post updates
  components/   reusable UI
  pages/        feed, login and signup
```

## API

| Method | Path | Login | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | | Create an account |
| POST | `/api/auth/login` | | Log in |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/posts?sort=&author=&cursor=&limit=` | | One page of the feed |
| POST | `/api/posts` | Yes | Create a post (multipart: `text`, `image`) |
| DELETE | `/api/posts/:id` | Yes | Delete your own post |
| GET | `/api/posts/:id/image` | | Post image |
| PUT / DELETE | `/api/posts/:id/like` | Yes | Like / unlike |
| GET | `/api/posts/:id/likes` | | Who liked it (latest 100) |
| GET | `/api/posts/:id/comments?offset=` | | Comments, newest page first |
| POST | `/api/posts/:id/comments` | Yes | Add a comment |

## Design decisions

- **Two collections only.** `users` and `posts`, as the brief asks. Likes, comments and the image are embedded in each post.
- **Images live in MongoDB.** Render's free disk is wiped on each deploy. The browser shrinks photos to 1280 px first, and the feed query leaves the image bytes out. A larger app would use object storage.
- **Cursor pagination.** Each page continues from the last post seen, so deep pages stay fast and new posts do not cause duplicates.
- **Atomic likes.** A like and its counter change in one database operation, so double clicks cannot count twice.
- **Known limit.** MongoDB documents are capped at 16 MB, so a post with a very large number of comments would need a separate comments collection.

## Deploy

1. **MongoDB Atlas:** create a free cluster and a database user, allow access from `0.0.0.0/0` (Render's free plan has no fixed IP), and copy the connection string with `/social` as the database name.
2. **Render:** New > Blueprint, choose this repository, and enter `MONGODB_URI`. For `CLIENT_URL`, enter `http://localhost:5173` for now.
3. **Vercel:** import the repository, set the root directory to `frontend`, and add `VITE_API_URL` with the Render URL.
4. **Render again:** set `CLIENT_URL` to the Vercel URL. Without this the browser blocks requests.

Render's free service sleeps when idle, so the first request can take about a minute. The app shows a message while it wakes.
