# ThaliKit — Know What's On Your Plate

Live: https://abhiramunni.github.io/thalikit/

A simple Indian food diary: log what you eat in seconds, see calories and protein at a glance, and keep a gentle eye on the week. No signup, no backend — everything is saved in your browser's localStorage.

## What it does

- **Today's plate** — a big calorie ring (eaten vs your daily target), protein/carbs/fat bars, and a plain-words "what this means" line that updates as you log.
- **Four meals, one plate** — Breakfast, Lunch, Snacks and Dinner cards with per-dish serving steppers (+/−), remove, and per-meal subtotals.
- **Food library** — 45 Indian foods with indicative values per normal serving (idli, dosa, sambar, rice, dal, biryani, curd rice, banana, chai, payasam…), search + category filters, one-tap add to any meal.
- **Add your own food** — custom dishes stay in your library (dashed border) and can be deleted any time.
- **This week at a glance** — 7-day calorie bar chart against your target line, daily average, closest-to-target day, logging streak.
- **Weight, gently tracked** — log a weight (one per day, updates in place) with a trend chart. A 0.5 kg wobble in a week is normal.
- **Six plain-language guides** — protein on a veg thali, the plate method, sugar in chai and juice, eating out, late-night eating, festival food.
- **Targets & data** — editable calorie and protein targets, copy today's summary, remove sample data (keeps your entries), two-tap erase-all.
- **Cinematic intro** (4s, tap-to-skip, quick 1s on return) and a 3-step onboarding coach.

## The numbers in the app

All calorie and macro values are **indicative averages** for typical home servings — home recipes vary by oil, portion and recipe, and that's expected. Examples used in the app: plain dosa 168 kcal, idli (2) 78 kcal, cooked rice (1 cup) 205 kcal, sambar (1 cup) 130 kcal, chicken biryani (1 plate) 550 kcal, banana 105 kcal, filter coffee 60 kcal.

Seeded example day (removable): breakfast idli + sambar + filter coffee (268 kcal), lunch rice + sambar + poriyal + curd (567 kcal), snacks banana + chai (175 kcal) — 1,010 kcal total, 31 g protein, 163 g carbs, ~26 g fat. Previous 6 days: 1,875 / 2,140 / 1,980 / 2,210 / 1,790 / 2,055 kcal (average 2,008; closest to the 2,000 target is 1,980). Weights: 68.4 → 68.2 → 68.0 → 67.9 kg.

## Files

- `index.html` — the whole app (single file, no build step)
- `thalikit-hero.webp`, `thalikit-flatlay.webp` — AI-generated warm-editorial photos
- `qa-test.js` — headless jsdom QA (70 assertions)
- `favicon.svg`, `.nojekyll`, `LICENSE` (MIT), `MANIFEST.txt`, `404.html`, `robots.txt`

## QA

QA: 70/70 headless jsdom assertions, `node --check` OK, zero uncaught JS errors, no pictographic emoji. One real bug found and fixed pre-publish: the weight log was rendered after the canvas guard, so it stayed empty when the canvas context was unavailable — the log now renders before the canvas guard. Harness notes: meal-card DOM references must be re-queried after each re-render (stale-node clicks are silent no-ops), and logging a weight for today updates the existing entry in place (one weight per day).

## Design

Warm editorial palette (ivory paper, espresso ink, bronze/amber/gold/terracotta), Fraunces + Inter, Ken Burns photography, full-screen cinematic intro, animation-heavy but plain-language throughout. Layout: "thali plate" — circular calorie ring centerpiece + four meal cards + week/weight split + searchable food library.
