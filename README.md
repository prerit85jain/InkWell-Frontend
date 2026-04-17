# InkWell Frontend — React + Vite

A fully responsive, modern React SPA for the InkWell blogging platform.

## Tech Stack

| Tool | Purpose |
|---|---|
| React 18 | UI framework |
| Vite 5 | Build tool + dev server |
| React Router 6 | Client-side routing |
| React Query | Server state + caching |
| Axios | HTTP client |
| React Hook Form | Form state |
| React Toastify | Toast notifications |
| date-fns | Date formatting |
| Custom CSS | Design system (no Tailwind needed) |

## Project Structure

```
src/
├── services/api.js          # All Axios API calls to all 7 microservices
├── context/AuthContext.jsx  # JWT auth state (login/register/logout)
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx       # Sticky responsive navbar with notification badge
│   │   ├── Footer.jsx       # Footer with newsletter subscription
│   │   └── PublicLayout.jsx # PublicLayout + AuthorLayout + AdminLayout
│   └── blog/
│       └── PostCard.jsx     # Reusable post card with image + stats
├── pages/
│   ├── HomePage.jsx         # Hero + paginated feed + sidebar
│   ├── PostPage.jsx         # Full article + threaded comments + likes
│   ├── SearchPage.jsx       # Full-text search
│   ├── CategoryPage.jsx     # Posts filtered by category
│   ├── TagPage.jsx          # Posts filtered by tag
│   ├── AuthorProfile.jsx    # Author public profile + posts
│   ├── auth/
│   │   └── LoginPage.jsx    # LoginPage + RegisterPage + ConfirmPage
│   ├── author/
│   │   ├── AuthorDashboard.jsx  # Stats + recent posts
│   │   ├── MyPosts.jsx          # Post table with publish/delete actions
│   │   ├── PostEditor.jsx       # Rich-text post editor (contentEditable)
│   │   ├── MyMedia.jsx          # Drag-drop media upload + gallery
│   │   └── PostComments.jsx     # Comment moderation for author's posts
│   └── admin/
│       ├── AdminDashboard.jsx   # Platform KPIs + quick navigation
│       ├── ManageUsers.jsx      # User table + role/suspend/delete
│       ├── ManagePosts.jsx      # Post table + feature/delete
│       ├── ManageComments.jsx   # Pending comments moderation
│       ├── ManageCategories.jsx # Category/tag CRUD
│       ├── ManageNewsletter.jsx # Subscribers table + campaign sender
│       ├── ManageMedia.jsx      # Platform-wide media gallery
│       └── Analytics.jsx        # KPIs, user breakdown, top posts
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the backend services

Make sure all 7 Spring Boot microservices are running:
- auth-service        → http://localhost:8081
- post-service        → http://localhost:8082
- comment-service     → http://localhost:8083
- category-service    → http://localhost:8084
- media-service       → http://localhost:8085
- newsletter-service  → http://localhost:8086
- notification-service→ http://localhost:8087

### 3. Start the frontend dev server

```bash
npm run dev
```

Open http://localhost:3000

The Vite dev server proxies all API calls to the correct backend services automatically.

### 4. Build for production

```bash
npm run build
```

The built files will be in `dist/`. You can serve them with Nginx or copy them
into the `inkwell-web` Spring Boot static resources folder.

## Environment Variables

Create a `.env` file if you need to override defaults:

```env
VITE_API_BASE_URL=http://localhost:3000
```

## Features

- ✅ Public blog feed with pagination
- ✅ Full-text search
- ✅ Category & tag filtering
- ✅ Single post view with threaded comments
- ✅ Post likes + comment likes
- ✅ Newsletter subscription (double opt-in)
- ✅ JWT authentication (register / login / logout)
- ✅ Google & GitHub OAuth2 (via backend redirect)
- ✅ Author dashboard (write, edit, publish, media)
- ✅ Rich-text post editor with toolbar
- ✅ Drag-and-drop media upload
- ✅ Comment moderation (approve / reject)
- ✅ Admin panel (users, posts, categories, comments, newsletter, media, analytics)
- ✅ Notification bell with unread count
- ✅ Fully responsive (mobile, tablet, desktop)
- ✅ Dark mode ready (CSS variables)
