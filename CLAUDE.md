# CLAUDE.md: instructions for agents working on jamjar projects

## Purpose

jamjar projects is Keddy's platform for **connecting her ideas with people**, and for **people to reach her easily**. Every change should make one of those two things easier. If a change does neither, question it before building it.

## Who you're working with

- **Keddy (Keds):** Senior PM, barre teacher, app builder. No coding background.
- Never assume she can run a script or use a terminal. Do the technical work yourself, or offer a no-code / GUI route.
- Keep updates short: lead with the ask, use bullets, give multiple-choice options.
- Push back when a request works against accessibility, performance, security, or the site's purpose.

## Repo map

| File | What it is |
| --- | --- |
| `index.html` | Home: hero, jam/jar strip, projects, featured writing, short hello. |
| `about.html` | About Keddy: story, stats, career timeline, how she works, quotes, stages, off the clock. |
| `jamjar.html` | What jamjar is: the name, the three values (joy, movement, realness), the jar test, what's in the jar. |
| `work.html` | Work with me: offers, talks (`#talks`), contact form (`#contact`). |
| `privacy.html` | Privacy policy. |
| `assets/site.css` | All styles. Brand tokens live at the top. |
| `assets/site.js` | Contact form enhancement + redirects old one-page links (`/#contact` etc.). |
| `assets/fonts/` | Self-hosted Fraunces + Instrument Sans (latin). No Google Fonts requests. |
| `assets/keddy-school-photo.webp` | The about photo. |
| `favicon.svg` | The jar logo. |

**Source of truth:** this repo. Plain static HTML, no build step. The site is no longer a Claude Design bundle; never re-export the old artifact over it. The header and footer repeat on every page: if you change one, change all five.

## Non-negotiables

### ♿ Accessible (WCAG 2.2 AA minimum)
- Text contrast at least **4.5:1** (3:1 for large text and UI elements). Keddy loves neon; keep neon for backgrounds and accents, never for small text on white.
- Every interactive element works by keyboard and has a visible focus style.
- Keep the skip link, landmark elements (`header`, `nav`, `main`, `footer`), and one `h1`.
- Every image gets meaningful `alt` text; decorative SVGs get `aria-hidden="true"`.
- Form fields keep visible `<label>`s and correct `autocomplete` values.
- Touch targets at least 44 × 44 px.
- Respect `prefers-reduced-motion` for any animation you add.

### ⚡ Performant
- No frameworks, build tools, or new JS libraries without Keddy's OK.
- Compress images before adding them (WebP or AVIF, under ~200 KB each).
- Keep the total page weight as low as possible; flag it if `index.html` grows past ~1 MB.
- No third-party scripts beyond Web3Forms. Fonts are self-hosted. YouTube talks embed via youtube-nocookie with `loading="lazy"`; keep it that way.

### 🔒 Secure and private
- Never commit secrets, API keys, tokens, or `.env` files. (The Web3Forms access key is public by design; that's fine.)
- No analytics, ad pixels, or trackers without Keddy's explicit OK, and update the privacy policy if anything changes.
- External links to other sites open safely (`rel="noopener"` when using `target="_blank"`).
- The privacy policy must match reality. If hosting, forms, or data handling change, update it in the same commit.

### 💖 On brand
- Palette: bubblegum pink, butter yellow, pool teal accents, blackberry ink (`#2A1033`) for text. Minimal dark "grape". No beige or cream.
- Type: Fraunces (WONK off), lowercase upright titles; italic only for subheads and emphasis. Instrument Sans for body.
- Voice: playful, punchy, warm, credible. Short sentences. **No em dashes.** No passive voice. No "utilize" or "leverage".

## How to make a change

1. Read the relevant part of `index.html` before editing.
2. Make the smallest change that does the job.
3. Check it against every non-negotiable above.
4. Commit with a clear, plain message (e.g. `Add new project card for X`).
5. Push to `main`. Tell Keddy what changed in one or two lines.

## Known to-dos

- [x] Privacy policy now says Netlify (was Vercel) and covers YouTube embeds.
- [x] Split into 4 pages + privacy page; plain static HTML (Nov 2026).
- [x] Added `og-image.png` (1200×630 link preview) and `apple-touch-icon.png` (Dec 2026).
- [ ] Link the JAM Method barre site back to jamjar ("a jamjar project").
- [x] Netlify is linked to this repo: every push to `main` deploys to jamjarprojects.netlify.app automatically. No build command; publishes the repo root.
- [x] `treatlife/`: the treatlife recipe site (Dec 2026). Edit recipes in `tools/treatlife-recipes.json`, then run `node tools/build-treatlife.mjs` and commit the generated HTML. Live at jamjarprojects.netlify.app/treatlife/.
