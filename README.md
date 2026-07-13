# Book Sharing Portal

Student book exchange and borrowing platform with separate **User** and **Admin** panels.

## Stack

- **Frontend:** React (Create React App), React Router, Axios, Recharts, Socket.IO client
- **Backend:** Node.js, Express, JWT, Multer, Socket.IO
- **Database:** MongoDB (Mongoose)

> The starter backend already used Mongoose, so MongoDB is used instead of MySQL.

## Setup

### 1. MongoDB

Make sure MongoDB is running locally (`mongodb://127.0.0.1:27017`).

### 2. Backend

```bash
cd backend
npm install
npm run seed
npm start
```

API: `http://localhost:5001`

### 3. Frontend

```bash
cd frontend
npm install
npm start
```

App: `http://localhost:3000`

## Demo accounts

| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| Admin | admin@bookshare.edu   | admin123  |
| User  | alice@college.edu     | user123   |
| User  | bob@college.edu       | user123   |

## Features included

**User:** register/login, forgot/reset password, profile, dashboard stats, book CRUD + images, browse/search/filters, borrow & exchange requests, wishlist, reviews, notifications, real-time chat (Socket.IO), dark/light theme.

**Admin:** dashboard charts, user management, book moderation, categories, borrow/exchange oversight, review moderation, reports + CSV export, announcements, site settings.

## Project structure

```
backend/
  config/ models/ middleware/ controllers/ routes/ uploads/
  server.js  seed.js  .env
frontend/
  src/api  src/components  src/context  src/pages  src/pages/admin
```
