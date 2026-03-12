# SootheScript - Bible-Based Emotional Support App

## Overview

SootheScript is a full-stack, multi-platform app that helps users find comfort in Scripture through emotion-based Bible verse browsing, AI-generated prayers, journaling, and streak tracking. It has a React + Vite web app, an Expo mobile app, and an Express API server, all in a pnpm monorepo. Motto: "Soothe. Pray. Journal. Track."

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
- **Frontend**: React + Vite + Tailwind CSS + Shadcn UI + Framer Motion + date-fns
- **AI**: OpenAI via Replit AI Integrations (prayer generation + TTS) — model: `gpt-4o-mini`
- **Auth**: Replit Auth (OIDC with PKCE)

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/              # Express API server (port 8080)
│   ├── soothe/                  # React + Vite web frontend (port 19292, previewPath /)
│   │   └── public/images/       # Time-of-day hero images (sunrise, midday, moonlight)
│   └── soothescript-mobile/     # Expo React Native mobile app (previewPath /mobile/)
│       ├── app/_layout.tsx      # Root layout with providers + fetch interceptor
│       ├── app/(tabs)/          # 6 tab screens: index, soothe, prayer, journal, calendar, account
│       ├── context/AppContext.tsx  # AsyncStorage preferences (translation, text size, notifications)
│       ├── context/AuthContext.tsx # Auth state + expo-web-browser OIDC login
│       └── constants/colors.ts  # Violet theme (#7c3aed) for light/dark mode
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

## Navigation

SootheScript uses bottom-tab navigation with 5 tabs:
1. **Home** — Time-of-day hero image + greeting + verse of the day
2. **Soothe** — Multi-emotion selector (up to 3) + KJV verse display with TTS
3. **Prayer** — AI-generated personalized prayer + TTS read-aloud
4. **Journal** — Daily reflection writing with prominent date display
5. **Calendar** — Monthly login streak view + past journal entries by date

## API Endpoints (all under /api)

### Auth
- `GET /auth/user` - Current auth user
- `GET /login`, `GET /callback`, `GET /logout` - Browser auth flow
- `POST /mobile-auth/token-exchange`, `POST /mobile-auth/logout` - Mobile auth

### Verses
- `GET /verses/:emotion` - Get KJV verses for one emotion
- `POST /verses/multi` - Get KJV verses for 1-3 emotions (returns 3 per emotion)

### Prayer
- `POST /prayer/generate` - AI prayer generation (accepts emotions array)

### Audio
- `POST /audio/speak` - Text-to-speech (base64 audio, nova voice)

### Journal
- `GET /journal` - List all user's journal entries
- `POST /journal` - Create or update journal entry for a date (upsert)
- `GET /journal/:date` - Get journal entry for specific date (YYYY-MM-DD)

### Streaks
- `GET /streak` - Get user's current streak data for the month
- `POST /streak/checkin` - Record daily check-in (called on app open)

### Favorites
- `GET /favorites`, `POST /favorites`, `DELETE /favorites/:id`

### Notifications
- `GET /notifications/preferences`, `PUT /notifications/preferences`

### User
- `GET /user/premium`

## Database Schema

- `users` - User accounts (from Replit Auth), includes `is_premium` and `subscription_ends_at`
- `sessions` - Auth sessions (required by Replit Auth)
- `favorites` - Saved verses and prayers per user
- `notification_preferences` - Per-user notification settings
- `journal_entries` - Daily journal entries (userId, date, content, mood)
- `checkin_dates` - Individual daily check-in records per user
- `user_streaks` - Aggregated streak stats per user (currentStreak, longestStreak, totalDays)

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
- **Prayer generation**: `gpt-4o-mini` via chat completions (NOT gpt-5-mini — that returned empty content)
- **Text-to-speech**: OpenAI TTS API with `nova` voice

## Hero Images

Three AI-generated images in `artifacts/soothe/public/images/`:
- `sunrise.png` — Morning (5:00 AM – 12:00 PM): Golden sunrise over a peaceful meadow
- `midday.png` — Midday (12:00 PM – 6:00 PM): Sunlight through trees, serene countryside
- `moonlight.png` — Evening (6:00 PM – 5:00 AM): Full moon over calm lake, purple-violet sky

## Monetization & Engagement Setup

### Google AdSense (Banner Ads)
1. Sign up at https://adsense.google.com and get approved for your deployed site
2. In `artifacts/soothe/index.html` → replace `ca-pub-XXXXXXXXXXXXXXXXX` with your Publisher ID
3. In `artifacts/soothe/src/components/AdBanner.tsx` → replace `data-ad-client` and `data-ad-slot` with your values
4. Ads show after verses on the Soothe tab — tasteful, unobtrusive

### App Store Rating Prompt
- Custom iOS-native-style dialog shows automatically 8 seconds after app opens (once per day, never again after rated)
- Update the App Store URL in `artifacts/soothe/src/components/RatingPrompt.tsx` (line with `apps.apple.com`)

### Daily Push Notifications
- Browser asks for notification permission after 5 seconds if signed in (once only)
- If granted, schedules a daily reminder at 9:00 AM via service worker (`public/sw.js`)
- No backend or VAPID keys needed — uses browser Notification API

### Premium Subscription (Apple/Google IAP via RevenueCat)
- Mobile IAP is handled entirely through RevenueCat + `react-native-purchases`
- Product: `premium_monthly` at $4.99/mo — entitlement: `premium`
- RevenueCat project: `proj568580fe`; App Store app: `app45f57283b9`; Play Store app: `app5578d8da95`
- Env vars: `EXPO_PUBLIC_REVENUECAT_TEST_API_KEY`, `EXPO_PUBLIC_REVENUECAT_IOS_API_KEY`, `EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY`
- `initializeRevenueCat()` called in `_layout.tsx`; `SubscriptionProvider` wraps the app
- `useSubscription()` hook (from `lib/revenuecat.tsx`) used in account screen and anywhere premium check is needed
- `isSubscribed` is derived from RevenueCat entitlement `premium`
- Purchase modal opens natively; restore purchases button included
- **Web**: Stripe still handles web subscriptions (`/api/stripe/webhook`)
- **Seed script**: `pnpm --filter @workspace/scripts exec tsx src/seedRevenueCat.ts`

### Mobile App (Expo)
- previewPath: `/mobile/`
- Auth: `expo-web-browser` opens `/api/login`, re-fetches `/api/auth/user` after close
- TTS: `expo-speech` at rate 0.84 (device text-to-speech)
- State: `AppContext` (AsyncStorage) + `AuthContext` (fetch-based)
- Fetch: global fetch interceptor in `_layout.tsx` prepends `https://$EXPO_PUBLIC_DOMAIN` for relative URLs
- Translations: KJV free; NIV/ESV/NKJV/NLT/AMP/MSG require Premium

## User Preferences

- Soft, spiritual, calming design aesthetic (pastel gradients, lavender/purple/warm neutrals)
- Reverent but accessible biblical tone in prayers
- KJV Bible translations only
- App name: SootheScript (not "Soothe")
- Bottom-tab navigation (not top navbar)
