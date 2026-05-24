# Billboard — Paking Duck

Billboard is an internal content operations tracker for the Paking Duck team. It gives the Head of Content and leadership real-time visibility into where every piece of content sits in the production pipeline — from research through to publish — without any manual counting or status meetings. The team logs content records here, attaches asset links, and moves records through stages as work progresses.

---

## Getting Started

No environment variables required. The app runs entirely in the browser.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to the Content Tracker.

---

## Role Switcher ("Viewing as")

In the top-right header (desktop) or top bar (mobile), you'll see a **"Viewing as"** dropdown next to the amber **Preview mode** pill. Switch between any of the 7 team members to preview the app from their perspective:

| User | Role | Access |
|---|---|---|
| Victoria | Admin | Full access — all pages, edit all records |
| Reinaldo | Lead | Dashboard, Leadership, edit all records |
| Jason | Leadership | Read-only Leadership view |
| Leslie | Creator | Tracker (own records only) |
| VV | Creator | Tracker (own records only) |
| Rivan | Creator | Tracker (own records only) |
| Mohammad | Creator | Tracker (own records only) |

The selected user persists across page refreshes via localStorage.

---

## Resetting Demo Data

Go to **Settings** (`/settings`) and click **"Reset to Demo Data"**. A confirmation dialog appears before wiping all localStorage content and reloading the original 12 sample records and 7 seed users. Useful for cleaning up after review sessions.

---

## Phase 2 Migration Note

This is Phase 1 — a scaffold with no backend, no auth, and no API routes. All data lives in localStorage under the `billboard:` key prefix.

In Phase 2:
- **`lib/storage.ts`** is the only file that needs replacing — swap its localStorage calls for Supabase client calls
- **Authentication** (Lark OAuth) will be layered on top — the mock user context and role checks are already structured to accept a real auth session
- **UI** will migrate to Lovable — the component structure and TypeScript types are designed for clean handoff
- The `billboard:` localStorage key prefix should be left intact until migration

---

*Paking Duck — Internal Tool — Confidential*
*Phase 1 Scaffold | localStorage, No Auth, No Backend*
