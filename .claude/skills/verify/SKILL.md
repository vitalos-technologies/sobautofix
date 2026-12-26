---
name: verify
description: Prove that a change works by using it, not only by its unit tests. Use before you call any change done, commit it, mark a pull request ready or tell someone it's fixed; also when asked to check, try out, test end to end or take screenshots.
---

# Verify

Tests say the code does what you wrote. This says it does what was asked. Do it after the last edit, on the thing itself.

1. **Say what would prove it**, in one line, before you run anything. Take it from the request, not from your diff.
2. **Start the site on demo data.** It needs Docker and no accounts or keys. Once per checkout:

   ```bash
   pnpm install
   pnpm exec supabase start -x studio,imgproxy,vector,logflare,edge-runtime,supavisor,realtime,postgres-meta
   cp .env.example .env.local    # only if there is none: it would overwrite your own settings
   eval "$(pnpm exec supabase status -o env 2>/dev/null)"
   printf '%s\n' "NEXT_PUBLIC_SUPABASE_URL=$API_URL" "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$PUBLISHABLE_KEY" \
     "SUPABASE_SECRET_KEY=$SECRET_KEY" "VEHICLE_LOOKUP_PROVIDER=mock" >> .env.local
   node scripts/exchange-local-seed.mjs
   ```

   Then, in the background, `env -u RESEND_API_KEY pnpm dev`: a server that can send email would email real people. Leave
   Supabase on its own port, 54321: the seed, the tests and the site's list of allowed pictures all name it.
   `/api/health` answers 503 "configuration required" here, and that is right: the live keys are missing.
3. **Use the part you changed.** `look.cjs` opens pages, saves a picture of each in `output/look/`, and fails on an error page,
   an error in the console, a missing file or a page that scrolls sideways. It starts at a phone's width; add `--wide` for a
   desktop. It needs Chromium: `pnpm exec playwright install chromium` where there is none.

   | You changed | Do this |
   | --- | --- |
   | A page of the workshop site | `node .claude/skills/verify/look.cjs / /diagnostics /book`, then again with `--wide` |
   | The exchange | `node .claude/skills/verify/look.cjs /exchange/cars /exchange/cars/demo-2019-ford-focus-zetec`, and as the exchange's own address: `BASE=http://exchange.localhost:3000 node .claude/skills/verify/look.cjs /cars /sell` |
   | The admin | `… look.cjs /admin/today /admin/diary --as owner`, then the same page `--as sales`: sales sees neither invoices nor costs |
   | A form a customer sends | fill it in on the local site, then find it as staff under `/admin/exchange/viewings`, `/admin/exchange/buying` or `/admin/enquiries` |
   | An email | `pnpm email:preview`, then open its page in `.email-previews/` |
   | A role, a policy or a permission | `pnpm exec supabase test db --local supabase/tests/database`, and the page as the role that must be refused |
   | A migration | on the demo data: `docker exec -i supabase_db_sobautofix-local-tests psql -U postgres -v ON_ERROR_STOP=1 < supabase/migrations/<file>`, twice. Then on an empty database: `pnpm exec supabase db reset --local --no-seed`, and the database tests above |
   | A click, a sign-in, an upload | write it as a Playwright spec in `tests/e2e`, so the check stays |
   | A workflow | a pull request that touches it runs it; read the job's log to the end, not its tick |

   After a reset, wait a few seconds and run the seed again (it stops with "schema cache" when the database is not back yet),
   and delete `output/look/session-*.json`: those sign-ins are gone. The integration tests give the demo staff a second step
   to sign in with, so take pictures of the admin before them, or reset afterwards.
4. **Try to break it once:** the empty case, a very long name, a slow or failed request, another role, midnight and the days
   the clocks change, a second click.
5. **Compare with step 1.** Look at the picture or the output yourself. A clean exit isn't proof, and neither is a page you
   didn't open.
6. **If it's wrong,** fix it and start again at step 3. When you are done: stop the server, then
   `pnpm exec supabase stop --no-backup`.

Write in the pull request what you ran and what you saw, and name what you couldn't check here and who can: real email, Cal.com
bookings, the DVLA lookup and Google reviews need the live keys. Never check on live data or with a live key.
