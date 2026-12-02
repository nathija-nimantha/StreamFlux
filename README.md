# StreamFlux

**Live demo: https://streamflux-dusky.vercel.app**

A movie and anime discovery app built with Next.js. Browse trending, popular and top-rated titles, search across movies and anime at once, watch trailers, and keep a synced favorites list on your account.

## Features

- **Movies** from [TMDB](https://www.themoviedb.org/): trending, popular, top rated, upcoming, genre rows, and full detail pages with cast, trailers and similar titles
- **Anime** from [AniList](https://anilist.co/): trending, popular and top rated, with characters, studios and recommendations
- **Unified search** with live suggestions across movies and anime
- **Trending explorer** with time window, genre, rating, year and content-type filters
- **Accounts** with email/password sign-in, a profile (avatar, country, birthday, preferences) and favorites synced to the cloud
- Responsive, dark, glassmorphism UI

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (App Router, Turbopack), React 18, TypeScript |
| Styling | Tailwind CSS v4, Radix UI / shadcn/ui components, lucide icons |
| Auth | Firebase Authentication (email + password) |
| Database | Cloud Firestore: user profiles and favorites |
| File storage | Firebase Storage: profile avatars |
| Content APIs | TMDB REST API (movies), AniList GraphQL API (anime) |
| Hosting | Vercel (with Vercel Analytics) |

## Data model

```
users/{uid}                     profile: fullName, email, avatar, country, birthday, preferences, createdAt
users/{uid}/favorites/{key}     favorite title, key = "{movie|anime}_{id}"
avatars/{uid}/avatar.png        profile picture (Firebase Storage)
```

Movie and anime catalogue data is not stored. It's fetched from TMDB and AniList on demand and cached at the edge.

## Getting started

Requires Node.js 20+.

```bash
git clone https://github.com/nathija-nimantha/StreamFlux.git
cd StreamFlux
npm install
cp env.template .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000.

### Environment variables

| Variable | Where it's used | Notes |
| --- | --- | --- |
| `TMDB_API_KEY` | Server only | TMDB v3 API key or v4 read access token. Never exposed to the browser. |
| `NEXT_PUBLIC_FIREBASE_*` | Browser | Firebase web app config from the Firebase console. Public by design. |

AniList needs no key.

### Firebase setup

1. Create a Firebase project and add a **Web app** to get the config values.
2. Enable **Authentication → Email/Password**, **Cloud Firestore** and **Storage**.
3. Deploy the security rules in this repo:

   ```bash
   npx firebase-tools deploy --only firestore:rules,storage --project <your-project-id>
   ```

4. In Google Cloud Console, restrict the browser API key to your site's domains.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Security

- The TMDB key stays on the server: browser requests go through a validated `/api/tmdb` proxy
- Firestore and Storage rules restrict every user to their own data
- Security headers (CSP, HSTS, frame protection and more) are set in `next.config.ts`
- Dependabot, `npm audit` and gitleaks secret scanning run in CI

See [SECURITY.md](SECURITY.md) to report a vulnerability.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Anime data is provided by AniList.

## License

Copyright © 2025-2026 Nathija Nimantha. All rights reserved.

StreamFlux is a personal project. You may read the source code, but you may not copy, reuse, redistribute or deploy it without written permission. See [LICENSE](LICENSE) for the full terms, including how third-party data (TMDB, AniList) is covered.
