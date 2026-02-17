# LearnDash — German Language LMS

Budget-optimized LMS platform for German language instruction.

## Tech Stack

| Layer    | Technology                            |
| -------- | ------------------------------------- |
| Frontend | Next.js 14, TypeScript, TailwindCSS   |
| Backend  | Express, TypeScript, Prisma ORM       |
| Database | SQLite (Dev), PostgreSQL (Production) |
| Auth     | JWT (access + refresh tokens), Bcrypt |
| Payments | Razorpay (mock mode available)        |
| Video    | Vimeo (private embed via iframe)      |
| Email    | Resend (mock mode available)          |

## Quick Start

### Prerequisites

- Node.js 18+
- npm

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Default provider is sqlite, no docker needed
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### Access

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api/v1
- Database: Local SQLite file (`backend/prisma/dev.db`)

## Project Structure

```
root/
  ├── backend/      # Express API server
  ├── frontend/     # Next.js application
  └── scripts/      # Deployment utilities
```

## Environment Variables

Both `backend/.env.example` and `frontend/.env.example` contain all required variables.

Set `USE_MOCK_SERVICES=true` in backend to use mock email and payment services during development.

## Production Architecture (Recommended)

To take this platform to production, we recommend the following stack for scalability and security:

| Component    | Recommendation       | Notes                                                                                      |
| :----------- | :------------------- | :----------------------------------------------------------------------------------------- |
| **Frontend** | **Vercel**           | Seamless Next.js deployment, global CDN, and automatic HTTPS.                              |
| **Backend**  | **Render / AWS EC2** | Reliable Node.js hosting.                                                                  |
| **Database** | **Supabase / Neon**  | Managed PostgreSQL.                                                                        |
| **Video**    | **Vimeo**            | Enable **domain-level privacy** in Vimeo settings to allow playback _only_ on your domain. |
| **Payments** | **Razorpay Live**    | Switch to Live API keys and enable **Webhook Signature Verification**.                     |

## Backward Production Notes

### 1. Database Provider Switching

The project uses **SQLite** for local development but switches to **PostgreSQL** for production builds automatically.

- **Local**: `schema.prisma` uses authentication `provider = "sqlite"`.
- **Production**: The build command `npm run build:prod` executes `switch-db-provider.js`, which modifies the schema to use `postgresql` before generating the client.

### 2. Security Configuration

The backend is configured for secure production deployment:

- **Trust Proxy**: `app.set("trust proxy", 1)` is enabled to trust load balancers (Render/Vercel).
- **Cookies**: Configured with `secure: true`, `httpOnly: true`, and `sameSite: "none"` to allow cross-domain authentication between Vercel and Render.
- **CORS**: configured to accept credentials from `FRONTEND_URL`.

## Deployment Guide (Free Tier)

This guide deploys the LMS to **Vercel** (Frontend), **Render** (Backend), and **Supabase** (Database).

> **⚠️ Free Tier Warnings**:
>
> - **Render**: The free instance "sleeps" after 15 minutes of inactivity. The first request may take **30–60 seconds** to wake up.
> - **Supabase**: The free tier has connection limits. For active student usage, upgrade to the Pro plan.

### Step 1: Database (Supabase)

1. Create a free project at [Supabase](https://supabase.com).
2. Go to **Project Settings > Database > Connection String > URI**.
3. Copy the connection string. Replace `[YOUR-PASSWORD]` with your actual DB password.
4. **Important**: Add `?pgbouncer=true` to the end of the URL if using the Transaction Pooler (port 6543).

### Step 2: Backend (Render)

1. Push this code to a GitHub repository.
2. Create a new **Web Service** on [Render](https://render.com).
3. Connect your GitHub repo.
4. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `npm run build:prod` (This runs provider switch + prisma generate + tsc)
   - **Start Command**: `npm start`
5. **Environment Variables** (Add these in Render dashboard):
   - `DATABASE_URL`: (Your Supabase connection string)
   - `DATABASE_PROVIDER`: `postgresql` (Triggers the switch script)
   - `JWT_SECRET`: (A long random string)
   - `FRONTEND_URL`: `https://your-vercel-project.vercel.app`
   - `NODE_ENV`: `production`
   - `USE_MOCK_SERVICES`: `false`
   - `RAZORPAY_KEY_ID`: (Your Live/Test Key)
   - `RAZORPAY_KEY_SECRET`: (Your Live/Test Secret)

### Step 3: Frontend (Vercel)

1. Import your GitHub repo into [Vercel](https://vercel.com).
2. Settings:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js
3. **Environment Variables**:
   - `NEXT_PUBLIC_API_URL`: `https://your-render-app.onrender.com/api/v1` (Copy URL from your Render dashboard)
4. Deploy!

### Step 4: Final Config

1. Go back to **Render** and update `FRONTEND_URL` with your actual Vercel domain.
2. **Seeding Production Data**:
   Since you cannot run `npx prisma db seed` easily on Render's ephemeral filesystem, connect to your remote Supabase DB locally:
   ```bash
   # In your local backend/.env
   DATABASE_URL="your-supabase-connection-string"
   # Then run:
   npx prisma db seed
   ```

## Default Admin Credentials

Development seed credentials are generated locally. Change credentials immediately in production via the database or a future admin profile update feature.
