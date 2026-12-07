# Nisha

A portfolio for **Nisha D** (full-stack developer) built as a small walkable Japanese neighbourhood in
32-bit-era pixel art, with a fast, accessible **Read mode** that is always available.

> Status: **Phase 3 complete.** Read mode is finished. Explore mode is a walkable town with all 7 places:
> station, departures board + post box (Contact), Ramen-ya (About), arcade cabinets (Projects), tech shop (Skills),
> shrine path with 7 milestone gates (Journey) and the ema board (Achievements). Explore is the default on desktop.
> Atmosphere and polish (Phase 4) and hardening (Phase 5) are next.

**Explore controls:** WASD / arrows move · Shift run · E interact · click or tap to walk · R or Esc back to Read mode.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in RESEND_API_KEY + CONTACT_TO_EMAIL to test the contact form
npm run dev                  # http://localhost:3000
```

Works the same on Windows, macOS and Linux (no bash-only scripts).

## Scripts

| Script                                 | What it does                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------- |
| `npm run dev` / `build` / `start`      | Next.js dev / production build / serve                                                |
| `npm run lint` · `typecheck` · `check` | ESLint · `tsc --noEmit` · both + contrast check                                       |
| `npm run format`                       | Prettier                                                                              |
| `npm run art`                          | Regenerate all placeholder pixel art into `public/assets` (+ favicon/OG in `src/app`) |
| `npm run palette`                      | Re-measure palettes from `references/` → `docs/palettes.json` (dev only)              |
| `npm run audio`                        | Regenerate the synthesised sound effects into `public/assets/audio`                   |
| `npm run contrast`                     | WCAG AA check of every text/surface token pair in all three themes                    |

## Environment variables

| Name                   | Required         | Purpose                                              |
| ---------------------- | ---------------- | ---------------------------------------------------- |
| `RESEND_API_KEY`       | for contact form | Resend API key (free tier)                           |
| `CONTACT_TO_EMAIL`     | for contact form | inbox that receives letters                          |
| `CONTACT_FROM_EMAIL`   | optional         | verified sender. Defaults to `onboarding@resend.dev` |
| `NEXT_PUBLIC_SITE_URL` | recommended      | production URL for canonical / OG / sitemap          |

## Deploy (Vercel)

Import the repo, set the env vars above, deploy. No other config needed.

## Where things live

```
src/content/profile.ts     ← all content (single source of truth for Read + Explore)
src/styles/tokens.css      ← day / evening / night design tokens
src/styles/ui-kit.css      ← pixel panels, buttons, focus rings, scrollbars
src/components/read-mode/  ← sections (server components) + small client islands
src/components/hud/        ← sticky train-line nav, theme toggle, resume button
src/game/                  ← Explore mode: engine/, systems/ (input, camera, collision), entities/, scenes/, zones/
src/app/api/contact/       ← Resend route handler (zod, honeypot, rate limit)
src/assets/manifest.ts     ← every asset path + pixel size
scripts/art/               ← programmatic placeholder art generator
docs/                      ← ART_SPEC, CREDITS, DECISIONS, TODO
```

To swap in final art, replace a PNG in `public/assets/` with one of the same size (see `docs/ART_SPEC.md`).
Don't re-run `npm run art` afterwards, or it will overwrite your files.
