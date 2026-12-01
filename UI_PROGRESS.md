# Leatha UI work: progress record (branch `ui/phase-1-2-3`, uncommitted)

## CI configuration

`.github/workflows/ci.yml` runs on pull requests and pushes to `test`: tsc, eslint, `npm run test:contracts`,
`npm run build` (with NODE_OPTIONS=--max-old-space-size=4096) and Playwright (Chromium).
Required GitHub repository secrets (Settings > Secrets and variables > Actions):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (the public publishable key, never the service-role key)
  Signed-in tests are skipped in CI because session files are git-ignored by design (`e2e/.auth/`).
  Cloudflare build environment also needs `NODE_OPTIONS=--max-old-space-size=4096`.

## Signed-in testing (pending)

Run locally: `node scripts/save-auth.mjs student`, then `... teacher`, sign in yourself, then `npm run test:e2e`.
Session files stay in `e2e/.auth/` (git-ignored). Never commit or share them.

## Decisions taken / still open

- Approved and done: both leaderboards kept, renamed Contribution vs Arena Leaderboard, cross-linked. Sidebar label is now "Contributors".
- Approved and in progress: Ant Design to shadcn, one admin tab at a time. Done: Audit Logs. Remaining: Dashboard, Analytics, Users, Lessons, Schools, Verifications, Reports, Feedback, Rewards, Announcements, then the shell (Layout/Menu).
- Approved and done: 15 themes retained; automated contrast test added; light-mode primaries darkened for 10 themes (same hue).
