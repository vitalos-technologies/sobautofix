# What a review looks for

The standard for every code review here: the automatic one on each pull request (`.github/workflows/claude-review.yml`), one
session checking another's, and `/code-review`. `CLAUDE.md` and `docs/exchange/ARCHITECTURE.md` have the project's rules; this
page says which breaches count.

## Report

Real defects only, each with the input or state that breaks it:

- **Who may do what:** an admin page, action or route handler without its role check on the server (`requireStaffPage`,
  `requireStaffAction`, `getStaffForRoute`); a new table without row-level security; a role that reads costs, invoices or
  customers it has no right to; the last owner removed or demoted; two-step sign-in passed by, or a remembered device taken for
  a fresh code.
- **Private facts in public:** a registration, name, phone number, email, postcode or upload in an address, in analytics or in
  a log. Every column of `sale_vehicles` is public: costs, notes, documents and offers belong in the private tables, and
  customer-facing code never reads those.
- **Honesty:** an invented review, inspection result, warranty, response time or vehicle fact. Unknown is "Not confirmed". A
  read that failed shown as zero, empty or healthy.
- **MOT:** the word anywhere on the main site; on the exchange, anything but a car's expiry date and history (no MOT service,
  price or booking anywhere).
- **Money:** `sale_vehicles.price` is whole pounds and every other money column is pence: one taken for the other, or converted
  anywhere but `src/lib/exchange/margin.ts`; a margin called profit; an issued invoice changed instead of corrected.
- **A car's status:** changed other than through the stock status service, so that a reservation or the publishing checks are
  passed by; a sold or reserved car offered as available.
- **Sent twice or not at all:** an enquiry, booking or email repeated by a second click, a retry or a repeated webhook; a
  message sent before its row is saved; a failed one that staff never see.
- **Time:** a booking, viewing or diary entry not worked out in Europe/London, or wrong on the days the clocks change.
- **Uploads:** a file trusted by its name or claimed type instead of its first bytes, or a photo stored without being
  re-encoded (it carries the place it was taken).
- **Links:** `/exchange/...` written by hand instead of `useExchangeHref()` or `exchangeHref()`; a preview or an unfinished page
  open to search engines.
- **Security:** a secret in code, in a log or under a `NEXT_PUBLIC_` name; injection (SQL, shell, a workflow expression pasted
  into a script); outside content rendered or fetched unsafely.
- **Words people read:** copy that promises what the code does not do; legal or policy wording nobody approved.
- **Tests:** one that would not catch the bug the change fixes, or that depends on the time of day, on the order of the
  tests, or on another test's data.
- **Live database changes:** an applied migration edited; one that is not safe on a live table, cannot be run twice, or grants
  more than it says; code that breaks before its migration is applied (`isMissingSchemaError`).

Not style, naming, praise or a retelling of the diff. A finding you cannot give a failing case for is a question.

## Severity

- **P1**, must be fixed before the merge: a wrong result, lost data, a security gap, or a broken rule above.
- **P2**, should be fixed: real, but limited in reach.

## Not reviewed

Made by a tool, checked by its own test, or for reference only. The review lists what it left out.

- `**/pnpm-lock.yaml`
- `workers/*/worker-configuration.d.ts`
- `content/article-imports/**`
- `**/*.svg`
