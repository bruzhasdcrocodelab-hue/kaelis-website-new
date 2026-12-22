This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Copy `.env.example` to `.env` in the project root and set
`NEXT_PUBLIC_BACKEND_ORIGIN` to the backend HTTP(S) origin without a path.
`.env` is ignored by Git; `.env.example` lists the required variable.

The backend origin is shared by Next.js rewrites and validation of WebSocket
authorization and answer URLs. It is public, embedded at build time, and is not
a secret. Restart the development server after editing it; rebuild for production.

Fixed API paths, the platform header, timeouts, guest session retention and the
Google Play link are defined in `src/lib/config/constants.ts`. Localized social
links are defined in `src/lib/config/social_links.ts`.

AI requests go through the backend. WebSocket host, key, port and TLS settings
come from `/configuration`. Private API or AI keys must stay on the backend,
never in `NEXT_PUBLIC_*` variables.

Then run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Sanity Studio

The content studio is an isolated npm project in `studio/`; it does not run in the
Next.js application or change its routes. Copy `studio/.env.example` to
`studio/.env` and set `SANITY_STUDIO_PROJECT_ID` and `SANITY_STUDIO_DATASET`.

```bash
npm --prefix studio ci
npm run sanity:dev
```

Use `npm run sanity:build` to make a production build, `npm run sanity:deploy` to
deploy the Studio, and `npm run sanity:deploy-graphql` to deploy the GraphQL API.
The root `.env.example` also reserves the GraphQL URL, endpoint, and token for a
future server-side content integration; they are not consumed by the website yet.

## Kaelis guest authorization

`GuestAuth` initializes the browser sessions on mount. `src/lib/api.ts` shares each
pending authorization request and reuses its versioned session in localStorage
(`token`, `expiresAt` in milliseconds). Web Locks also coordinate initialization
across tabs when supported. Storage must be available; storage/network failures
reject the call and a later API request can retry.

The browser starts a v2 guest session with `POST /api/v2/session/bootstrap`. It
sends device metadata (`device_model`, `os_name`, `os_version`, `timezone`,
`locale`, `idfv_hash`, and `app_set_id_hash`) and web platform headers. The v2
response contains `token_type` (`Bearer`), `access_token`, and `account` at the
top level. The v2 session is stored separately as `kaelis.guest-session.v2`.
The API response type does not expose a token expiry, so the browser applies a
**24-hour client retention policy** without sliding renewal. Expired or malformed
storage is removed on the next access.

The browser calls `/api/kaelis/session/bootstrap`; Next.js rewrites that one
route to `${NEXT_PUBLIC_BACKEND_ORIGIN}/api/v2/session/bootstrap`. The current
catalog and tarot routes still use v1, so they keep their original guest session
(`kaelis.guest-session`) and Bearer token. A live check confirmed that v1 catalog
requests reject a v2 token with 403; do not combine the sessions while migrating
the remaining contracts. `apiFetch("/endpoint", options)` from `@/lib/api` still
uses the v1 session. A 401 clears the matching v1 session; the next call renews
it. Requests are not automatically replayed, to avoid repeating mutations.

Run the isolated authorization checks with `node --test tests/guest-auth.test.mjs`.
They mock fetch and localStorage and do not create real guests.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.
