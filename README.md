# Stall — frontend

React + Vite + Material UI + Tailwind CSS. Backend (Express/Mongo) se connected.

## Run

```bash
# 1. backend chalayen (port 3000)
cd backhand && npm i && npm run start:dev

# 2. frontend
cd frontend
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
npm i
npm run dev              # http://localhost:5173
```

## Pages
| Route | Kya hai |
|---|---|
| /login, /signup, /verify, /forgot-password | Auth (JWT token localStorage mein) |
| / | Browse: search + category filter, like, comments count |
| /post/:id | Product detail, gallery, like, comments (add/edit/delete) |
| /profile/:id | Profile, follow/unfollow, followers/following list |
| /liked | Aapke liked products |
| /admin | Sirf admin: product add / edit / delete |
| /settings | Username/age update, account delete |

## Structure
```
src/
  lib/api.js          axios + token interceptor
  context/            AuthContext, ToastContext
  hooks/useData.js    react-query hooks (feed, profile, like, follow)
  components/         Navbar, PostCard, Comments, ...
  pages/              har route ka page
  theme.js            MUI theme (fonts, colors)
```
Fonts: Newsreader (headings), Instrument Sans (UI), JetBrains Mono (prices/numbers).
