# Soothe - Bible-Based Emotional Support App

## Overview

Soothe is a full-stack web app that helps users find comfort in Scripture through emotion-based Bible verse browsing, AI-generated prayers, and text-to-speech audio. Built with React + Vite frontend and Express backend in a pnpm monorepo.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + Tailwind CSS + Shadcn UI
- **AI**: OpenAI via Replit AI Integrations (prayer generation + TTS)
- **Auth**: Replit Auth (OIDC with PKCE)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server (port 8080)
│   └── soothe/             # React + Vite frontend (port 19292, previewPath /)
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   ├── db/                 # Drizzle ORM schema + DB connection
│   ├── integrations-openai-ai-server/  # OpenAI server-side client
│   ├── integrations-openai-ai-react/   # OpenAI React hooks
│   └── replit-auth-web/    # Replit Auth browser hook (useAuth)
├── scripts/                # Utility scripts
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── tsconfig.json
└── package.json
```

## Features

### Core Features
- **Emotion Selector**: Beautiful pastel-gradient cards for 10 emotions (Joy, Anxiety, Anger, Sadness, Fear, Peace, Gratitude, Loneliness, Hope, Stress)
- **Bible Verses**: 8 curated KJV verses per emotion
- **AI Prayer Generation**: OpenAI-powered compassionate prayers via POST /api/prayer/generate
- **Text-to-Speech**: Read verses/prayers aloud via POST /api/audio/speak (OpenAI TTS)
- **Favorites**: Save/bookmark verses and prayers (requires auth)
- **User Auth**: Replit Auth login/logout
- **Premium Status**: UI for premium upgrade (placeholder, no Stripe yet)
- **Ad Banners**: Shown to non-premium users as placeholder

### API Endpoints (all under /api)
- `GET /healthz` - Health check
- `GET /auth/user` - Current auth user
- `GET /login`, `GET /callback`, `GET /logout` - Auth flow
- `GET /verses/:emotion` - Get KJV verses for emotion
- `POST /prayer/generate` - AI prayer generation
- `POST /audio/speak` - Text-to-speech (base64 audio)
- `GET /favorites` - List user's favorites (auth required)
- `POST /favorites` - Save a favorite (auth required)
- `DELETE /favorites/:id` - Remove a favorite (auth required)
- `GET /notifications/preferences` - Get notification prefs (auth required)
- `PUT /notifications/preferences` - Update notification prefs (auth required)
- `GET /user/premium` - Get user's premium status (auth required)

## Database Schema

- `users` - User accounts (from Replit Auth), includes `is_premium` and `subscription_ends_at`
- `sessions` - Auth sessions (required by Replit Auth)
- `favorites` - Saved verses and prayers per user
- `notification_preferences` - Per-user notification settings

## Development

```bash
# Run codegen after OpenAPI spec changes
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes
pnpm --filter @workspace/db run push

# Install all packages
pnpm install --no-frozen-lockfile
```

## AI Integration

Uses Replit AI Integrations for OpenAI access (no user API key required). Billed to Replit credits.
- **Prayer generation**: `gpt-5-mini` via chat completions
- **Text-to-speech**: OpenAI TTS API with `nova` voice

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all lib packages as project references.

- **Always typecheck from the root**: `pnpm run typecheck`
- **`emitDeclarationOnly`** — only `.d.ts` files during typecheck

## User Preferences

- Soft, spiritual, calming design aesthetic (pastel gradients, lavender/purple/warm neutrals)
- Reverent but accessible biblical tone in prayers
- KJV Bible translations
