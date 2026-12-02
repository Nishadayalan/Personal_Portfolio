# Open TODOs (data I need from Nisha)

Nothing here is invented on the site. Each item shows a "coming soon" state, or is simply omitted, until it's filled in.

## Links: `src/content/profile.ts`

- [ ] **Reviora:** live demo URL (`demoUrl`); the resume says Vercel + Render
- [ ] **Reviora:** GitHub repo URL (`repoUrl`)
- [ ] **Employee Task Management Platform:** GitHub repo URL
- [ ] **CHARM:** GitHub repo URL
- [ ] **SchemeSense:** GitHub repo URL
- [ ] **Resume:** put a **phone-free** PDF at `public/resume.pdf`, then set `profile.links.resume.href = "/resume.pdf"`

## Missing resume data

- [ ] Project years / dates for Reviora, Task Management, CHARM, SchemeSense (Journey gates)
- [ ] CHARM patent: application number and filing date (optional; plaque just says "Patent filed")
- [ ] Any other achievements, hackathons, publications or certifications not on the resume
- [ ] Production domain → set `NEXT_PUBLIC_SITE_URL` (canonical, OG, sitemap)

## Avatar

- [x] Description: light skin, black hair, light pink skirt, white sleeveless sweater, winter cap
- [ ] Confirm the differentiating details chosen to keep it original: **low braid** over one shoulder, **cream knit beanie with pink pom-pom and no band/logo**, **lanyard + ID badge**. Change any of them in `docs/ART_SPEC.md` §1
- [ ] Final art for sprite sheet + 128×128 portrait (spec in `docs/ART_SPEC.md`)

## Env vars (Vercel)

- [ ] `RESEND_API_KEY`
- [ ] `CONTACT_TO_EMAIL`
- [ ] optional `CONTACT_FROM_EMAIL` (verified domain sender)
