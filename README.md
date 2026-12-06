# ByteSight

> **See the Logic. Master the Code.**

ByteSight is a full-stack MERN Data Structures & Algorithms (DSA) learning and visualization platform featuring an interactive sandbox visualizer, an algorithms encyclopedia, a topic-wise LeetCode practice sheet with personal notes and progress tracking, and a curated YouTube video lecture hub.

## Tech Stack

- **Frontend:** React (Vite), React Router, Lucide Icons, Modular CSS & CSS Modules (dark-mode-first with light-mode toggle)
- **Backend:** Node.js, Express.js (REST API)
- **Database:** MongoDB (`bytesight_db`) via Mongoose ODM (`mongoose` v9+)
- **Auth:** JSON Web Tokens (JWT) & `bcryptjs`

## Project Structure

```text
byteSight/
├── client/                 # React + Vite frontend
│   └── src/
│       ├── components/     # Navbar, AuthModal, Interactive DS Visualizers
│       ├── context/        # AuthContext & ThemeContext
│       ├── pages/          # Home, Visualizer, Encyclopedia, Practice, Videos
│       ├── services/       # API fetch client
│       └── styles/         # Dark/Light theme variables
├── server/                 # Express + Mongoose backend
│   ├── config/             # MongoDB connection
│   ├── middleware/         # JWT auth middleware
│   ├── models/             # User, Topic, Algorithm, LeetCodeProblem, VideoLecture
│   ├── routes/             # REST endpoints (/api/auth, /topics, /algorithms, /problems, /videos, /progress)
│   └── seed/               # Standalone seedData.js script
└── package.json            # Root scripts (install:all, seed, dev, build)
```

## Getting Started

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `server/.env.example` to `server/.env` and update `MONGODB_URI` and `JWT_SECRET`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://127.0.0.1:27017/bytesight_db
   JWT_SECRET=your_strong_random_secret
   ```

3. **Seed the database:**
   ```bash
   npm run seed
   ```
   *(Demo user seeded: `demo@bytesight.dev` / `bytesight123`)*

4. **Start both servers concurrently:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`
