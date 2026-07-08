> **Intelligence Behind Every Match**

The world's most powerful AI-powered football media operating system. Generate match analysis, scripts, posters, voiceovers, videos and complete media packs — all from one platform.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Environment Variables](#environment-variables)
- [Files Requiring Configuration](#files-requiring-configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [Running Tests](#running-tests)
- [Deployment](#deployment)
- [API Documentation](#api-documentation)
- [Credit System](#credit-system)
- [Stripe Setup](#stripe-setup)
- [Cloudflare R2 Setup](#cloudflare-r2-setup)
- [API-Football Setup](#api-football-setup)
- [AI Provider Setup](#ai-provider-setup)
- [Troubleshooting](#troubleshooting)

---

## Overview

Dikachi Football Media AI allows football creators, bloggers, analysts, agencies and media companies to:

- Research any match, team or player with live football data
- Generate TikTok scripts, YouTube scripts, blog articles, social posts
- Generate AI match posters, player cards, lineup graphics and wallpapers
- Generate sports commentary voiceovers in multiple accents
- Generate complete media packs with one click
- Download everything as PNG, MP3, MP4, PDF or ZIP
- Publish content (Phase 4 — coming soon)

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + TypeScript | UI framework |
| Vite | Build tool |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| TanStack Query | Data fetching & caching |
| Zustand | State management |
| React Router v6 | Routing |
| Recharts | Analytics charts |
| Socket.io Client | Real-time notifications |
| Zod + React Hook Form | Form validation |

### Backend
| Technology | Purpose |
|---|---|
| NestJS + TypeScript | API framework |
| PostgreSQL 16 | Primary database |
| Redis 7 | Caching + job queue |
| TypeORM | Database ORM |
| BullMQ | Background job queue |
| Socket.io | WebSocket gateway |
| Passport + JWT | Authentication |
| Stripe | Billing & subscriptions |
| NodeMailer | Transactional email |

### AI & External Services
| Service | Purpose |
|---|---|
| OpenAI GPT-4o | Script generation |
| OpenAI DALL·E 3 | Poster/image generation |
| OpenAI TTS-1 | Voiceover generation |
| Anthropic Claude Sonnet 4 | Deep match analysis |
| API-Football (RapidAPI) | Live football data |
| Cloudflare R2 | Asset storage |

---

## Project Structure
dikachi-football-media-ai/

├── frontend/                    # React + TypeScript app

│   ├── src/

│   │   ├── components/          # Reusable UI + layout components

│   │   │   ├── football/        # Football-specific components

│   │   │   ├── layout/          # Sidebar, TopNav, Footer, MobileNav

│   │   │   ├── studios/         # Studio-specific components

│   │   │   └── ui/              # Design system components

│   │   ├── hooks/               # Custom React hooks

│   │   ├── layouts/             # Page layout wrappers

│   │   ├── pages/               # Route-level page components

│   │   │   ├── admin/

│   │   │   ├── analytics/

│   │   │   ├── auth/

│   │   │   ├── billing/

│   │   │   ├── competitions/

│   │   │   ├── dashboard/

│   │   │   ├── downloads/

│   │   │   ├── matches/

│   │   │   ├── players/

│   │   │   ├── research/

│   │   │   ├── settings/

│   │   │   ├── studios/

│   │   │   └── teams/

│   │   ├── services/            # API service layer

│   │   ├── store/               # Zustand state stores

│   │   ├── types/               # TypeScript type definitions

│   │   └── utils/               # Utility functions + constants

│   ├── public/                  # Static assets + PWA files

│   └── .env.local               # Frontend environment variables

│

├── backend/                     # NestJS API

│   ├── src/

│   │   ├── ai/                  # OpenAI + Anthropic service wrappers

│   │   ├── common/              # Shared guards, filters, email service

│   │   ├── config/              # Configuration factories

│   │   ├── database/            # Data source + migrations

│   │   ├── football/            # API-Football service + research service

│   │   ├── modules/

│   │   │   ├── admin/           # Admin dashboard module

│   │   │   ├── analytics/       # Usage analytics module

│   │   │   ├── assets/          # Generated assets module

│   │   │   ├── auth/            # Authentication module

│   │   │   ├── billing/         # Stripe billing module

│   │   │   ├── competitions/    # Competitions module

│   │   │   ├── credits/         # Credit system module

│   │   │   ├── generate/        # AI generation module

│   │   │   ├── matches/         # Matches + sync module

│   │   │   ├── players/         # Players module

│   │   │   ├── teams/           # Teams module

│   │   │   └── users/           # Users module

│   │   ├── notifications/       # WebSocket gateway

│   │   ├── queue/               # BullMQ job processors

│   │   ├── redis/               # Redis service

│   │   └── storage/             # Cloudflare R2 service

│   └── .env                     # Backend environment variables

│

├── database/

│   └── migrations/              # SQL migration files

├── deployment/                  # Docker + Nginx configs

├── scripts/                     # Seed scripts

├── .github/workflows/           # CI/CD pipelines

└── README.md


---

## Quick Start

### Prerequisites

Ensure the following are installed:

- Node.js 20+
- npm 10+
- PostgreSQL 16+
- Redis 7+
- Docker + Docker Compose (optional but recommended)

### 1. Clone the repository

```bash
git clone https://github.com/Dikachi32/dikachi-football-media-ai.git
cd dikachi-football-media-ai
```

### 2. Install dependencies

```bash
# Frontend
cd frontend && npm install

# Backend
cd ../backend && npm install
```

### 3. Configure environment variables

```bash
# Frontend
cp frontend/.env.local.example frontend/.env.local

# Backend
cp backend/.env.example backend/.env
```

Edit both files with your actual values. See [Environment Variables](#environment-variables) below.

### 4. Start infrastructure with Docker

```bash
docker compose -f deployment/docker-compose.yml up postgres redis -d
```

### 5. Run database migrations

```bash
cd backend
npm run migration:run
```

### 6. Seed competitions

```bash
cd backend
npx ts-node scripts/seed.ts
```

### 7. Start development servers

```bash
# Terminal 1 — Backend (http://localhost:4000)
cd backend && npm run start:dev

# Terminal 2 — Frontend (http://localhost:3000)
cd frontend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Environment Variables

### Backend — `backend/.env`

```env
# ─── Application ──────────────────────────────────────────────────────────────
NODE_ENV=development
PORT=4000
APP_NAME=Dikachi Football Media AI
APP_VERSION=1.0.0
FRONTEND_URL=http://localhost:3000

# ─── JWT ──────────────────────────────────────────────────────────────────────
# Generate with: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=REPLACE_WITH_STRONG_SECRET_MIN_64_CHARS
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=REPLACE_WITH_DIFFERENT_STRONG_SECRET_MIN_64_CHARS
JWT_REFRESH_EXPIRES_IN=7d

# ─── Database — PostgreSQL ────────────────────────────────────────────────────
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/dikachi_football_media_ai
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=REPLACE_WITH_YOUR_POSTGRES_PASSWORD
DB_NAME=dikachi_football_media_ai
DB_SSL=false

# ─── Redis ────────────────────────────────────────────────────────────────────
REDIS_URL=redis://localhost:6379
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# ─── OpenAI ───────────────────────────────────────────────────────────────────
# Obtain from: https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-REPLACE_WITH_YOUR_OPENAI_API_KEY
OPENAI_ORG_ID=

# ─── Anthropic ────────────────────────────────────────────────────────────────
# Obtain from: https://console.anthropic.com/settings/keys
ANTHROPIC_API_KEY=sk-ant-REPLACE_WITH_YOUR_ANTHROPIC_API_KEY

# ─── Football Data — API-Football via RapidAPI ────────────────────────────────
# Obtain from: https://rapidapi.com/api-sports/api/api-football
RAPIDAPI_KEY=REPLACE_WITH_YOUR_RAPIDAPI_KEY
RAPIDAPI_HOST=api-football-v1.p.rapidapi.com
API_FOOTBALL_BASE_URL=https://api-football-v1.p.rapidapi.com/v3

# ─── Stripe ───────────────────────────────────────────────────────────────────
# Obtain from: https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_REPLACE_WITH_YOUR_STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_REPLACE_WITH_YOUR_STRIPE_WEBHOOK_SECRET
# Create products at: https://dashboard.stripe.com/products
STRIPE_PRICE_CREATOR=price_REPLACE_WITH_CREATOR_PRICE_ID
STRIPE_PRICE_PRO=price_REPLACE_WITH_PRO_PRICE_ID
STRIPE_PRICE_AGENCY=price_REPLACE_WITH_AGENCY_PRICE_ID

# ─── Cloudflare R2 Storage ────────────────────────────────────────────────────
# Obtain from: https://dash.cloudflare.com → R2 → Manage API Tokens
CLOUDFLARE_R2_ACCESS_KEY=REPLACE_WITH_YOUR_R2_ACCESS_KEY_ID
CLOUDFLARE_R2_SECRET_KEY=REPLACE_WITH_YOUR_R2_SECRET_ACCESS_KEY
CLOUDFLARE_R2_BUCKET=dikachi-football-media-ai
CLOUDFLARE_R2_ENDPOINT=https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
CLOUDFLARE_R2_PUBLIC_URL=https://pub-REPLACE.r2.dev

# ─── Email — SMTP ─────────────────────────────────────────────────────────────
# Gmail: enable 2FA → App Passwords → generate password
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=REPLACE_WITH_YOUR_GMAIL_ADDRESS
SMTP_PASS=REPLACE_WITH_YOUR_GMAIL_APP_PASSWORD
EMAIL_FROM=noreply@dikachifootballmedia.ai

# ─── Rate Limiting ────────────────────────────────────────────────────────────
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

### Frontend — `frontend/.env.local`

```env
VITE_API_BASE_URL=http://localhost:4000/api
VITE_APP_NAME=Dikachi Football Media AI
VITE_APP_VERSION=1.0.0
VITE_STRIPE_PUBLIC_KEY=pk_test_REPLACE_WITH_YOUR_STRIPE_PUBLIC_KEY
```

---

## Files Requiring Configuration

Every file that requires you to replace a placeholder value:

### `backend/.env`

| Variable | What it is | How to obtain |
|---|---|---|
| `JWT_SECRET` | Signs access tokens | Run: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `JWT_REFRESH_SECRET` | Signs refresh tokens | Run same command — use a **different** value from JWT_SECRET |
| `DB_PASSWORD` | PostgreSQL password | Set when you created your PostgreSQL instance |
| `DATABASE_URL` | Full Postgres connection string | Compose from DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME |
| `OPENAI_API_KEY` | OpenAI API key | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| `ANTHROPIC_API_KEY` | Anthropic Claude API key | [console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys) |
| `RAPIDAPI_KEY` | API-Football key | [rapidapi.com/api-sports/api/api-football](https://rapidapi.com/api-sports/api/api-football) → Subscribe → Copy key |
| `STRIPE_SECRET_KEY` | Stripe secret key | [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Stripe Dashboard → Developers → Webhooks → Add endpoint → copy secret |
| `STRIPE_PRICE_CREATOR` | Stripe Price ID for Creator plan ($19/mo) | Stripe Dashboard → Products → Create product → copy Price ID |
| `STRIPE_PRICE_PRO` | Stripe Price ID for Pro plan ($49/mo) | Same as above |
| `STRIPE_PRICE_AGENCY` | Stripe Price ID for Agency plan ($149/mo) | Same as above |
| `CLOUDFLARE_R2_ACCESS_KEY` | R2 access key ID | Cloudflare Dashboard → R2 → Manage R2 API Tokens → Create Token |
| `CLOUDFLARE_R2_SECRET_KEY` | R2 secret access key | Same token creation — only shown once, copy immediately |
| `CLOUDFLARE_R2_ENDPOINT` | R2 S3-compatible endpoint | Cloudflare Dashboard → R2 → your bucket → Settings → copy endpoint |
| `CLOUDFLARE_R2_PUBLIC_URL` | Public URL for serving assets | Enable public access on bucket → copy URL |
| `SMTP_USER` | Gmail address for sending email | Your Gmail address |
| `SMTP_PASS` | Gmail app password | Google Account → Security → 2-Step Verification → App Passwords |

### `frontend/.env.local`

| Variable | What it is | How to obtain |
|---|---|---|
| `VITE_API_BASE_URL` | Backend API URL | `http://localhost:4000/api` for local, your Railway URL for production |
| `VITE_STRIPE_PUBLIC_KEY` | Stripe publishable key | [dashboard.stripe.com/apikeys](https://dashboard.stripe.com/apikeys) — the `pk_` key |

### `deployment/docker-compose.yml`

| Value | Where | What |
|---|---|---|
| `DB_PASSWORD` env var | `postgres` service | Match your `backend/.env` DB_PASSWORD |

### `.github/workflows/deploy.yml`

Add these secrets in GitHub → Settings → Secrets and Variables → Actions:

| Secret | What |
|---|---|
| `VERCEL_TOKEN` | Vercel personal access token — [vercel.com/account/tokens](https://vercel.com/account/tokens) |
| `VERCEL_ORG_ID` | Found in Vercel project settings |
| `VERCEL_PROJECT_ID_FRONTEND` | Found in Vercel project settings |
| `RAILWAY_TOKEN` | Railway project token — Railway Dashboard → Project → Settings → Tokens |

---

## Database Setup

### Option A — Docker (recommended for local dev)

```bash
docker compose -f deployment/docker-compose.yml up postgres redis -d
```

This starts PostgreSQL on port 5432 and Redis on port 6379 with persistent volumes.

### Option B — Local PostgreSQL

```bash
# Create database
psql -U postgres -c "CREATE DATABASE dikachi_football_media_ai;"
```

### Run migrations

```bash
cd backend
npm run migration:run
```

### Revert last migration

```bash
cd backend
npm run migration:revert
```

### Generate a new migration after entity changes

```bash
cd backend
npm run migration:generate -- src/database/migrations/YourMigrationName
```

### Seed competitions

```bash
cd backend
npx ts-node -r tsconfig-paths/register scripts/seed.ts
```

---

## Running the Application

### Development

```bash
# Start everything with Docker
docker compose -f deployment/docker-compose.yml up postgres redis -d

# Backend
cd backend && npm run start:dev

# Frontend
cd frontend && npm run dev
```

### Production (Docker Compose — full stack)

```bash
# Build and start everything
docker compose -f deployment/docker-compose.yml up --build -d

# View logs
docker compose -f deployment/docker-compose.yml logs -f backend
docker compose -f deployment/docker-compose.yml logs -f frontend
```

---

## Running Tests

### Backend tests

```bash
cd backend

# Unit tests
npm run test

# Watch mode
npm run test:watch

# Coverage report
npm run test:cov
```

### Frontend tests

```bash
cd frontend

# Run all tests once
npm run test -- --run

# Watch mode
npm run test

# Coverage report
npm run test:coverage

# UI test runner
npm run test:ui
```

---

## Deployment

### Frontend — Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Set **Root Directory** to `frontend`
4. Add environment variables:
   - `VITE_API_BASE_URL` = your Railway backend URL + `/api`
   - `VITE_STRIPE_PUBLIC_KEY` = your Stripe publishable key
5. Deploy

### Backend — Railway

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo → set **Root Directory** to `backend`
3. Add all variables from `backend/.env` in Railway's Variables tab
4. Set `NODE_ENV=production`
5. Set `FRONTEND_URL` to your Vercel frontend URL
6. Set `DB_SSL=true` if using Railway's PostgreSQL
7. Deploy

### Database — Railway PostgreSQL

1. Railway Dashboard → New Service → Database → PostgreSQL
2. Copy the `DATABASE_URL` from Railway into your backend environment variables
3. Migrations run automatically in production (`migrationsRun: true` when `NODE_ENV=production`)

### Storage — Cloudflare R2

1. [dash.cloudflare.com](https://dash.cloudflare.com) → R2 Object Storage → Create Bucket
2. Bucket name: `dikachi-football-media-ai`
3. Enable public access → copy public URL to `CLOUDFLARE_R2_PUBLIC_URL`
4. R2 → Manage R2 API Tokens → Create Token (Object Read & Write)
5. Copy Access Key ID → `CLOUDFLARE_R2_ACCESS_KEY`
6. Copy Secret Access Key → `CLOUDFLARE_R2_SECRET_KEY` (only shown once)
7. Copy endpoint URL → `CLOUDFLARE_R2_ENDPOINT`

### Stripe Webhooks (Production)

1. Stripe Dashboard → Developers → Webhooks → Add Endpoint
2. URL: `https://your-backend-url.railway.app/api/billing/webhook`
3. Events to listen for:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
4. Copy Signing Secret → `STRIPE_WEBHOOK_SECRET`

### Stripe Products (required before billing works)

Create three products in [Stripe Dashboard](https://dashboard.stripe.com/products):

| Product | Price | Billing |
|---|---|---|
| Creator Plan | $19.00 | Monthly recurring |
| Pro Plan | $49.00 | Monthly recurring |
| Agency Plan | $149.00 | Monthly recurring |

Copy each Price ID (starts with `price_`) into `backend/.env`.

---

## API Documentation

Swagger UI is available in development at:

All endpoints are documented with request/response schemas. Authentication uses Bearer JWT — click "Authorize" in Swagger and paste your access token.

---

## Credit System

Every AI generation consumes credits from the user's balance.

| Action | Credits |
|---|---|
| Script / Social Post | 1 credit |
| Match Analysis | 2 credits |
| Thumbnail | 3 credits |
| Poster / Graphic | 5 credits |
| Voiceover | 10 credits |
| Video Script | 25 credits |
| Full Media Pack | 50 credits |

### Plan allocations

| Plan | Monthly Credits | Price |
|---|---|---|
| Free | 50 | $0 |
| Creator | 500 | $19/mo |
| Pro | 2,000 | $49/mo |
| Agency | 10,000 | $149/mo |

Credits are refreshed automatically on each billing renewal via Stripe webhook.

---

## API-Football Setup

1. Go to [rapidapi.com](https://rapidapi.com/api-sports/api/api-football)
2. Sign up or log in
3. Subscribe to API-Football (free tier: 100 requests/day)
4. Copy your RapidAPI key → `RAPIDAPI_KEY` in `backend/.env`

### Sync fixtures

After setup, sync today's fixtures:

```bash
curl -X POST http://localhost:4000/api/matches/sync/today \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Sync a specific competition (e.g. Premier League = 39, season 2024):

```bash
curl -X POST http://localhost:4000/api/matches/sync/39/2024 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## AI Provider Setup

### OpenAI

1. Go to [platform.openai.com](https://platform.openai.com)
2. Create account → API Keys → Create new secret key
3. Copy key → `OPENAI_API_KEY`
4. Add billing at [platform.openai.com/settings/billing](https://platform.openai.com/settings/billing)

Used for:
- GPT-4o — script generation
- DALL·E 3 — poster/image generation
- TTS-1 — voiceover generation

### Anthropic

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Settings → API Keys → Create Key
3. Copy key → `ANTHROPIC_API_KEY`
4. Add billing at [console.anthropic.com/settings/billing](https://console.anthropic.com/settings/billing)

Used for:
- Claude Sonnet 4 — deep match analysis, tactical breakdowns, long-form scripts

---

## Troubleshooting

### Backend won't start

Error: Redis connection refused
→ Ensure Redis is running: `docker compose -f deployment/docker-compose.yml up redis -d`
→ Check `REDIS_HOST` and `REDIS_PORT` in `backend/.env`

### Frontend won't connect to API
Network Error / CORS
→ Verify `VITE_API_BASE_URL=http://localhost:4000/api` in `frontend/.env.local`
→ Ensure backend is running on port 4000
→ Check `FRONTEND_URL=http://localhost:3000` in `backend/.env`

### Stripe webhooks not working locally

Use the Stripe CLI to forward webhooks to your local server:

```bash
npm install -g stripe
stripe login
stripe listen --forward-to localhost:4000/api/billing/webhook
```

Copy the webhook signing secret printed by the CLI → `STRIPE_WEBHOOK_SECRET`

### Images not saving / R2 errors
AccessDenied: Access Denied
→ Verify `CLOUDFLARE_R2_ACCESS_KEY` and `CLOUDFLARE_R2_SECRET_KEY` are correct
→ Ensure the R2 token has **Object Read & Write** permissions
→ Verify `CLOUDFLARE_R2_ENDPOINT` includes your correct Account ID

### AI generation returns empty content

→ Verify `OPENAI_API_KEY` has billing enabled and sufficient credits
→ Verify `ANTHROPIC_API_KEY` has billing enabled
→ Check backend logs: `docker compose logs backend`

### Migrations fail
relation "users" already exists
→ Your database already has the schema. Run: `npm run migration:revert` then `npm run migration:run`
uuid-ossp extension not found
→ Connect to your database and run: `CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`

---

## Built By

**Dikachi Baron** — Founder of Dikachi Football Media AI

- X / Twitter: [@Baron_dikachi](https://x.com/Baron_dikachi)
- LinkedIn: [dikachi-baron](https://www.linkedin.com/in/dikachi-baron-a4a380356)
- Facebook: [Dikachi Baron](https://www.facebook.com/share/18H6wLY1fW/)
- GitHub: [Dikachi32](https://github.com/Dikachi32)
- Email: francisonyedikachiagwu32@gmail.com

---

© 2026 Dikachi Football Media AI · All rights reserved.

START DOCKER
cd "C:\Users\Hp\Desktop\Perfecto\Dikachi Football Media AI\dikachi-football-media-ai"
docker compose -f deployment/docker-compose.yml up postgres redis -d
docker ps

--- START BACKEND ---
cd "C:\Users\Hp\Desktop\Perfecto\Dikachi Football Media AI\dikachi-football-media-ai\backend"
npm run start:dev
--- Start the Frontend ---
cd "C:\Users\Hp\Desktop\Perfecto\Dikachi Football Media AI\dikachi-football-media-ai\frontend"
npm run dev