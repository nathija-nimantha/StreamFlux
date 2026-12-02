# Security Policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.
Report them privately through GitHub's
[private vulnerability reporting](https://github.com/nathija-nimantha/StreamFlux/security/advisories/new).
You should get a response within a few days.

## Secrets

- Never commit `.env*` files. Copy `env.template` to `.env.local` for local development.
- Production values are set as Environment Variables in the Vercel project settings.
- Variables prefixed with `NEXT_PUBLIC_` are bundled into the browser and are **public**.
  Only put values there that are safe to expose (e.g. the Firebase web config), and protect
  them with Firebase Security Rules and API key restrictions in Google Cloud Console.
