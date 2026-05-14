# Auth Project

An authentication system built with Next.js 16, MongoDB, and JWT-based sessions.

## Features

- User signup with hashed passwords
- User login with credential validation
- Protected dashboard route
- Stateless JWT session management via httpOnly cookies
- Logout functionality

## Tech Stack

| Layer            | Technology                |
| ---------------- | ------------------------- |
| Framework        | Next.js 16 (App Router)   |
| Language         | TypeScript                |
| Styling          | Tailwind CSS v4           |
| Database         | MongoDB Atlas             |
| ODM              | Mongoose                  |
| Auth             | JWT via `jose` (HS256)    |
| Password Hashing | bcryptjs (10 salt rounds) |
| Validation       | Zod                       |

## Project Structure

```
app/
├── page.tsx              # Home page
├── layout.tsx            # Root layout
├── login/
│   └── page.tsx          # Login form
├── signup/
│   └── page.tsx          # Signup form
├── dashboard/
│   └── page.tsx          # Protected dashboard
├── lib/
│   ├── session.ts        # JWT session utilities
│   └── db.ts             # MongoDB connection
├── models/
│   └── User.ts           # Mongoose User schema
└── actions/
    └── auth.ts           # Server actions (signup, login, logout)
```

## Routes

| Route        | Access    | Description                                                 |
| ------------ | --------- | ----------------------------------------------------------- |
| `/`          | Public    | Home page                                                   |
| `/signup`    | Public    | Register a new account                                      |
| `/login`     | Public    | Login to existing account                                   |
| `/dashboard` | Protected | User dashboard (redirects to `/login` if not authenticated) |

## How Authentication Works

1. **Signup** — Password is hashed with bcrypt, user saved to MongoDB, JWT created and stored in httpOnly cookie
2. **Login** — Password compared against stored hash, JWT created and stored in httpOnly cookie
3. **Protected routes** — Session cookie is read, JWT verified using `SESSION_SECRET`, userId extracted
4. **Logout** — Session cookie is deleted, user redirected to login

The JWT uses HS256 (HMAC-SHA256). The server never stores tokens — verification works by recomputing the HMAC signature on every request and comparing it with the incoming token's signature.

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- MongoDB Atlas account (or local MongoDB)

### Setup

1. Clone the repository and install dependencies:

```bash
pnpm install
```

2. Create a `.env.local` file in the root:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>
SESSION_SECRET=your-strong-random-secret-key
```

3. Run the development server:

```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

| Variable         | Description                                                       |
| ---------------- | ----------------------------------------------------------------- |
| `MONGODB_URI`    | MongoDB connection string                                         |
| `SESSION_SECRET` | Secret key used to sign JWT tokens — keep this strong and private |

## Security Notes

- Passwords are never stored in plain text — bcrypt with 10 salt rounds
- Session cookie is `httpOnly` (no JS access) and `secure` in production
- JWT payload is base64 encoded, not encrypted — do not store sensitive data in it
- Tokens expire after 7 days
