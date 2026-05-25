# Environment Variables Setup

This project uses two separate `.env` files — one for the **backend (server)** and one for the **frontend (Next.js)**.

---

## 1. Backend — `server/.env`

Copy the example file and fill in your values:

```bash
cp server/.env.example server/.env
```

| Variable | Description | Where to get it |
|---|---|---|
| `PORT` | Port for the Express server | Default: `5000` |
| `NODE_ENV` | `development` or `production` | Set manually |
| `MONGODB_URI` | MongoDB Atlas connection string | [MongoDB Atlas](https://cloud.mongodb.com) → Connect → Drivers |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name | [Cloudinary Console](https://cloudinary.com/console) |
| `CLOUDINARY_API_KEY` | Cloudinary API key | [Cloudinary Console](https://cloudinary.com/console) |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | [Cloudinary Console](https://cloudinary.com/console) |
| `ALLOWED_ORIGINS` | Comma-separated list of frontend URLs allowed by CORS | e.g. `http://localhost:3000,https://yourapp.vercel.app` |

### MongoDB Atlas setup

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a database user with read/write access
3. Whitelist your IP (or `0.0.0.0/0` for all IPs)
4. Click **Connect → Drivers** and copy the URI
5. Replace `<password>` in the URI with your database user's password
6. The database name `mini-linkedin` will be created automatically on first write

---

## 2. Frontend — `.env.local`

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

| Variable | Description | Where to get it |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL of your Express backend | `http://localhost:5000/api` for dev |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase API key | Firebase Console → Project Settings → Your Apps |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Firebase Console |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID | Firebase Console |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Firebase Console |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Firebase Console |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID | Firebase Console |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Firebase analytics ID | Firebase Console |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (for frontend) | [Cloudinary Console](https://cloudinary.com/console) |

### Firebase setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create or open your project
3. Go to **Project Settings → General → Your Apps → Web App**
4. Copy all config values into `.env.local`
5. Enable **Authentication → Sign-in method → Email/Password** and **Google**

---

## Running the project

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server && npm install && cd ..

# Start both (in separate terminals)
npm run dev          # Frontend on http://localhost:3000
npm run server       # Backend  on http://localhost:5000
```

---

## Data stored in MongoDB

All user data is persisted in MongoDB in the following collections:

| Collection | Fields |
|---|---|
| `users` | `firebaseUid`, `email`, `name`, `bio`, `headline`, `profilePicture`, `location`, `website`, `connections`, `connectionRequests`, `isProfileComplete`, `createdAt`, `updatedAt` |
| `posts` | `postId`, `content`, `authorId`, `authorName`, `media`, `likes`, `comments`, `shares`, `likeCount`, `commentCount`, `shareCount`, `createdAt`, `updatedAt` |

---

## Security notes

- **Never commit** `.env` or `.env.local` to git — they are in `.gitignore`
- Only commit `.env.example` and `.env.local.example` (no real secrets)
- `NEXT_PUBLIC_*` variables are exposed to the browser — never put secrets there
