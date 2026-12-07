# Credits & licences

## Art

All pixel art on the site (scenes, buildings, avatar, portrait, UI, favicon, OG card) is **original**, generated
programmatically by `scripts/art/` for this project. The images in `references/` were used **only** as
mood, palette and proportion references during development. They are not shipped, traced or copied, and are excluded from git
and the deployed build.

**Tech logos:** the pixel icons in `public/assets/icons/` are simplified renditions of the respective projects' and
companies' logos, used only to name the technologies listed in the resume. All trademarks belong to their owners.

## Fonts (SIL Open Font License 1.1, self-hosted via `next/font`)

| Font          | Use                      | Author                           |
| ------------- | ------------------------ | -------------------------------- |
| Pixelify Sans | pixel display / headings | Stefie Justprince                |
| Silkscreen    | small pixel UI labels    | Jason Kottke                     |
| DotGothic16   | Japanese accents         | Fontworks Inc.                   |
| M PLUS 1p     | body text                | Coji Morishita, M+ Fonts Project |

## Audio

All audio is **original and made for this project**; there are no samples, downloads or third-party recordings.

- **Background music** is composed and played live in the browser by `src/audio/music.ts` (Web Audio): a soft, melodic score: a composed 8-bar tune for each of day / evening / night (own key, scale and tempo) on a gentle music-box/flute voice with echo, and instrument layers that follow where you are (Read mode, street, shrine).
- **Sound effects** (`public/assets/audio/*.wav`: blip, footsteps, open/close chimes, interact, shrine bell, post-box thunk, wooden ema-plaque clack, click, power-on) are synthesised by `scripts/audio/build.ts` (`npm run audio`).

## Libraries

Next.js, React (MIT) · PixiJS (MIT) · GSAP incl. ScrollTrigger / SplitText / Flip (GSAP "Standard" no-charge licence) ·
Lenis (MIT) · Zustand (MIT) · Howler.js (MIT) · Zod (MIT) · Resend SDK (MIT) · Tailwind CSS (MIT) · pngjs, jpeg-js (MIT, dev only).
