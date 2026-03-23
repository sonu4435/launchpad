# 🚀 Launchpad

> An open-source mini deployment platform — deploy your GitHub repositories to AWS with Docker, instantly.

Launchpad is a learning-first deployment platform inspired by Vercel and Render. It's built to deeply understand how Docker, AWS and Supabase work together in a real deployment pipeline — not just as a toy app, but as a system that can evolve into a full SaaS product.

---

## ✨ What It Does

- **GitHub & Google OAuth** — Log in with GitHub or Google. Connect GitHub later if you sign in with Google.
- **Repository Selection** — Browse and select any of your GitHub repositories.
- **Docker-Based Builds** — The platform clones your repo, builds a Docker image and runs it in a container.
- **AWS Deployment** — Containers are deployed to AWS EC2. Static assets go to S3. DNS managed via Route 53.
- **Live URL** — After deployment, you receive a live URL to your running application.
- **Your AWS or Ours** — Choose to use the platform's AWS account or bring your own credentials.

---

## 🧱 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Animations | Framer Motion |
| Backend | Node.js, Express.js |
| Primary DB | MongoDB (via Mongoose) |
| Secondary DB | Supabase (PostgreSQL + Auth) |
| Containerization | Docker, Docker Compose |
| Cloud | AWS (EC2, S3, IAM, Route 53) |
| Auth | GitHub OAuth, Google OAuth |

---

## 📁 Project Structure

```
launchpad/
├── frontend/               # Next.js 14 app
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   │   ├── page.tsx    # Landing page
│   │   │   ├── docs/       # Documentation system
│   │   │   ├── dashboard/  # User dashboard
│   │   │   ├── deploy/     # Deployment flow
│   │   │   └── auth/       # Auth callbacks
│   │   ├── components/
│   │   │   ├── ui/         # Reusable UI primitives
│   │   │   ├── layout/     # Header, footer, sidebar
│   │   │   ├── landing/    # Landing page sections
│   │   │   ├── docs/       # Documentation components
│   │   │   ├── dashboard/  # Dashboard components
│   │   │   └── animations/ # Framer Motion wrappers
│   │   ├── lib/            # Utilities, API client
│   │   ├── hooks/          # Custom React hooks
│   │   ├── types/          # TypeScript interfaces
│   │   └── styles/         # Global styles
│   ├── public/
│   ├── next.config.ts
│   ├── tailwind.config.ts
│   └── package.json
│
├── backend/                # Express.js API
│   ├── src/
│   │   ├── routes/         # API route definitions
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, error handling
│   │   ├── models/         # Mongoose schemas
│   │   ├── services/
│   │   │   ├── docker/     # Docker build & run logic
│   │   │   ├── aws/        # EC2, S3, IAM, Route 53
│   │   │   ├── github/     # GitHub API integration
│   │   │   └── deployment/ # Orchestration logic
│   │   ├── config/         # Environment & DB config
│   │   └── utils/          # Helpers
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml      # Full stack local setup
├── docker-compose.prod.yml # Production overrides
├── .env.example            # All required env vars
└── README.md
```

---

## 🚀 Getting Started Locally

### Prerequisites

- Node.js 18+
- Docker Desktop (or Docker Engine on Linux)
- Git
- A GitHub account
- A Google Cloud account (for Google OAuth)
- MongoDB Atlas account (free tier)
- Supabase account (free tier)
- AWS account (free tier)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/launchpad.git
cd launchpad
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Fill in all values in `.env`. See the [documentation](http://localhost:3000/docs/getting-started) for detailed setup guides for each service.

### 3. Run with Docker Compose (Recommended)

```bash
docker-compose up --build
```

This starts:
- Frontend on `http://localhost:3000`
- Backend on `http://localhost:4000`
- MongoDB on `localhost:27017`

### 4. Run Without Docker (Development)

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend (in a new terminal):**
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 Required Environment Variables

See `.env.example` for the full list. Key variables:

```env
# GitHub OAuth
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# MongoDB
MONGODB_URI=

# Supabase
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=

# AWS
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_REGION=us-east-1

# JWT
JWT_SECRET=

# App
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

---

## 🐳 How Deployment Works

1. User selects a GitHub repository
2. Backend clones the repo to a temp directory
3. Docker builds an image from the repo's Dockerfile (or auto-generates one)
4. The image is tagged and pushed to a registry (ECR or Docker Hub)
5. An EC2 instance pulls and runs the container
6. A subdomain is configured via Route 53
7. User receives a live URL

---

## 📚 Documentation

The full documentation lives inside the app at `/docs`. It covers:

- Setting up WSL, Docker, AWS, Supabase
- GitHub & Google OAuth configuration
- How the deployment pipeline works internally
- Project architecture and API design
- How to extend the platform

---

## 🛠 Development Phases

- [x] Phase 1: Project structure & configuration
- [ ] Phase 2: Documentation system
- [ ] Phase 3: Backend API & services
- [ ] Phase 4: Landing page & UI
- [ ] Phase 5: Integration & deployment

---

## 📄 License

MIT — use it, learn from it, build on it.

---

## 🤝 Contributing

This is a learning project first. PRs welcome. Open an issue before large changes.
