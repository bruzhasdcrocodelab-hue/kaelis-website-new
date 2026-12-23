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

`GuestAuth` initializes the v2 browser session on mount. `src/lib/api.ts` shares the
pending authorization request and reuses its versioned session in localStorage
(`token`, `expiresAt` in milliseconds). Web Locks also coordinate initialization
across tabs when supported. Storage must be available; storage/network failures
reject the call and a later API request can retry.

The browser starts a v2 guest session with `POST /api/v2/session/bootstrap`. It
sends `os_name` detected in the browser, the device timezone, and the active
site locale. Headers identify the site as `site`, use `kaelisai.com` as the app
ID, and use `NEXT_PUBLIC_APP_BUILD` as the app build (default `0.1.0`; update it
for each site release). The v2
response contains `token_type` (`Bearer`), `access_token`, and `account` at the
top level. The v2 session is stored separately as `kaelis.guest-session.v2`.
The API response type does not expose a token expiry, so the browser applies a
**24-hour client retention policy** without sliding renewal. Expired or malformed
storage is removed on the next access.

The browser calls `/api/kaelis/session/bootstrap`; Next.js rewrites it to
`${NEXT_PUBLIC_BACKEND_ORIGIN}/api/v2/session/bootstrap`. The catalog uses the
v2 session and routes: `/api/kaelis/v2/tarot/categories` and
`/api/kaelis/v2/tarot/spreads?category_id=…`. The v2 API has no unfiltered
spreads route, so the global spread list is assembled from category-specific
responses. Speaker loading uses `/api/kaelis/v2/tarot/speakers` and normalizes
the v2 SVG icon, image and access fields. Reading creation uses
`/api/kaelis/v2/tarot/readings` with `category_id`, `spread_id` and `speaker_id`.
After creation, `/api/kaelis/v2/tarot/readings/{id}/answer` starts generation;
`GET /api/kaelis/v2/tarot/readings/{id}` retrieves and polls the result. The
WebSocket config comes from v2 `/configuration`; its `channel_prefix`, `event`
and `auth` values drive the private channel. Channel authorization uses the v2
session and `/broadcasting/auth`. Answer events are matched by `reading_id`, and
the fallback polls by the numeric reading ID; message URLs from events are ignored.
`apiFetch` remains available for legacy v1 calls, and `apiV2Fetch` uses v2. A live check found
that the v2 guest currently receives `403 ONBOARDING_REQUIRED` for categories.
The v2 catalog, speaker, creation, result and socket flows have mocked response
tests, but must be retested against staging after backend access is changed. A
401 clears only the matching session except for private-channel authorization,
where 401 may mean the channel is denied. Requests are not replayed.

Run the auth, catalog, reading and socket contract checks with
`node --test tests/guest-auth.test.mjs tests/catalog.test.mjs tests/public-catalog-build.test.mjs tests/tarot-reading.test.mjs tests/tarot-socket.test.mjs tests/tarot-lifecycle.test.mjs`.
They mock fetch and localStorage and do not create real guests or prove staging
access.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.
