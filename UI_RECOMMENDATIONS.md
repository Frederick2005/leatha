# Leatha UI: decisions awaiting approval

Nothing below has been changed in code. Each item needs your yes/no.

## 1. `/leaderboard` vs `/arena/leaderboard`
They are **not duplicates**. They rank different data:
- `/leaderboard` reads `profiles.points` ordered by `points` (contribution points).
- `/arena/leaderboard` reads `arena_profiles.xp` ordered by `xp` (Arena XP).

Merging would remove one of two real rankings. Recommendation: keep both routes; rename the labels to
"Contribution leaderboard" and "Arena leaderboard", and cross-link them. Label-only change, no route removal.

## 2. Arena navigation
`ArenaNav` is a section sub-nav (8 tabs) beneath the global sidebar, which has a single "Arena" entry.
That is a normal two-level structure, not duplication. Already done (no structural change): `nav` landmark,
`aria-current`, focus ring, right-edge fade on mobile. Recommendation: keep the tab bar; only the
leaderboard label confusion above needs fixing.

## 3. Admin page and Ant Design
`src/routes/admin.tsx` (about 1,600 lines) is the only file importing `antd` and `@ant-design/icons`; it uses
about 25 Table/Form/Modal/Tabs elements. Its built chunk is about 1.2 MB, so it only affects admins
(it is already a separate route chunk). Recommendation: do not replace wholesale. Migrate in stages, one tab
at a time, to shadcn Table/Dialog/Tabs/Form (Tabs first, then Modals, then Tables, then Forms), keeping
antd until the last tab moves. Drop `antd`, `@ant-design/pro-components` and `@ant-design/icons` only
once nothing imports them. Needs approval before starting.

## 4. The 15 themes
Themes: blue, cyan, forest, green, indigo, midnight-gold, neon-cyber, ocean, orange, pink, purple, red,
sunset, teal, yellow (each light/dark). Recommendation: keep all; they are user customisation. Add a contrast
check (WCAG AA for `--primary` on `--primary-foreground`, and body text on `--background`) to the Playwright
suite, and fix any failing theme by adjusting its tokens, not by removing it. Needs approval to change any theme.

## 5. Build memory
`vite build` ran out of memory at Node's default heap and passes with
`NODE_OPTIONS=--max-old-space-size=4096`. Set it in the Cloudflare build environment variables.
