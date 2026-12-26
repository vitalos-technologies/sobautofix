---
name: weekly-care
description: One part of this project's weekly upkeep, done alone and kept small - flaky-tests, security, speed, unused-code, documents or odd-inputs. The scheduled tasks use it; use it too when asked to do one of these by hand.
---

# Weekly care

You do one topic, the one named in the request. Start from the Monday report: the open issue labelled `weekly-care`
(`gh api "repos/{owner}/{repo}/issues?labels=weekly-care&state=open"`). If there is none, or it is more than eight days old, make your own part: `python3 scripts/weekly_care.py tests` (or `security`, `dead-code`, `speed`).

**Anyone can read this repository,** its issues, pull requests, logs and `.pulse/`. No customer's details, no spend, and
nothing about an open weakness goes there.

## For every topic

1. **Nothing to do is a good result.** Say so in one line on that issue and stop. Don't go looking for other work.
2. **Check nobody is on it:** the open pull requests that touch the same files.
3. **One small draft pull request,** from a branch `claude/weekly-<topic>-<date>`, under about 300 changed lines. Take the
   worst one or two things, finish them, and list the rest.
4. **Fix the cause.** Never skip, repeat, loosen or delete a test to get green, never lower a limit, never
   silence a finding in the code.
5. **Prove it** with the `verify` skill, and say what you ran and saw in the pull request.
6. **Ask for a review once,** with the label `review` on the draft. Fix what it gets right.
7. **Stay out of production:** don't merge, mark ready, deploy, start a workflow that runs production, or call the live
   database or a provider. Use sample data. No helper agents.
8. **Leave one comment** on the report's issue, under 100 words: what you looked at, the pull request, what you left and
   why. Someone else checks it before it is merged.

## flaky-tests (Monday)

Take a test from the report that has no cause yet. Read both logs of the commit, the red one and the green one
(`gh api repos/{owner}/{repo}/actions/jobs/<id>/logs`), and ask what differed: the hour or the date,
another test's leftovers, tests running at the same time, the machine's network, a page that moves while it is clicked.
`lighthouse` names no test: its log says which page and which mark fell short, and it already takes the middle of three runs.
Make it fail here first: many repeats, that order, or that clock (`faketime`). If a visitor could meet the same fault, fix
the page; otherwise the test. A longer limit is a fix only when the log shows the work simply took that long.

## security (Tuesday)

The issue only has counts, because it is public. Make the list yourself: `python3 scripts/weekly_care.py security`. For each new
finding: who can reach it, and with what?

- **Not a fault:** it goes into `scripts/weekly_care.json` with its reason and the date.
- **A real hole:** tell the owner in this session, saying what is at risk, and stop there until they answer. Nothing about it
  goes in an issue, a branch, a commit, a pull request or `weekly_care.json`, not even that it exists: all of them are public
  the moment they are pushed, and merging is what closes the hole. A test in which the attack is refused goes with the fix.

Then the packages: any advisory whose fix is in the same major version, as a plain package update ("Update next to x.y.z"),
with `pnpm verify` and the browser tests. The report counts what the site runs on; `npx pnpm@10.12.1 audit` adds the tools.

## speed (Wednesday)

Even week number: the slowest page over the target, on either host. Odd: the job that keeps pull requests waiting longest
(`verify`, then the slowest of the three that wait for it). One change, measured with the same tool before and after, three runs
each. If the difference is within the noise, throw it away and say so.

## unused-code (Thursday)

For each name in the report, look for it as text too (`git grep`): SQL, workflow files and `vercel.json` use names a tool can't
see. Remove the code with its tests and its lines in the documents. If the report is quiet, one file from the longer list:
the exports nothing imports (`npx knip@5 --include exports`, with the three settings its command has in
`scripts/weekly_care.json`), most of which only need the word `export` taken off. Admin actions that no page calls come first.

## documents (Friday)

Take the three pages whose code changed most since they were last edited (`git log`): `docs/exchange/` first, and
`STAFF-GUIDE.md` above all, because staff work from it. Read the code they describe and follow their steps. Correct what is
wrong.

## odd-inputs (Saturday)

One area a week, in turn: public addresses and the exchange's filters in the query string, forms (booking, viewing, sell your
car, enquiry), API routes, what Cal.com, Resend and Cloudflare send in, what people upload. Send it what nobody planned for:
empty, very long, the wrong type, missing and repeated fields, other alphabets, other time zones, midnight, huge and negative
numbers, thousands of variations from a fixed seed, for a few minutes at most and only on your own machine. For each crash or
wrong answer: the smallest input that causes it, the fix, and an ordinary test with it. One that opens the site to an attacker
is a hole: do as under security.
