// Opens pages of the local site in Chromium, saves a picture of each in output/look/ (gitignored) and fails on an error
// page, an error in the console, a missing file or a page that scrolls sideways.
//   node .claude/skills/verify/look.cjs /diagnostics /exchange/cars          a phone, 390 wide
//   node .claude/skills/verify/look.cjs /admin/today --as owner --wide       a desktop, signed in (owner or sales)
// BASE is the site's address (default http://localhost:3000). Local only: it signs in with the seed's demo password.
const fs = require("node:fs");
const path = require("node:path");

const load = () => { try { return require("playwright"); } catch { return require("@playwright/test"); } };
const seed = fs.readFileSync("scripts/exchange-local-seed.mjs", "utf8");  // names its demo staff and their password
const staff = Object.fromEntries([...seed.matchAll(/ensureStaff\("([^"]+)", "[^"]*", "(\w+)"\)/g)].map((m) => [m[2], m[1]]));
const base = process.env.BASE || "http://localhost:3000";
const args = process.argv.slice(2);
const as = args.includes("--as") ? args[args.indexOf("--as") + 1] : "";
const wide = args.includes("--wide");
const pages = args.filter((a) => a.startsWith("/"));

(async () => {
  if (!/^(localhost|127\.0\.0\.1|exchange\.localhost)$/.test(new URL(base).hostname)) throw new Error(`only a local site: ${base}`);
  if (!pages.length || (as && !staff[as])) throw new Error("usage: look.cjs /page … [--as owner|sales] [--wide]");
  const out = path.join("output", "look");
  fs.mkdirSync(out, { recursive: true });
  const browser = await load().chromium.launch();
  const context = await browser.newContext({ viewport: wide ? { width: 1440, height: 900 } : { width: 390, height: 844 } });
  if (as) {  // sign-in is rate limited, so one session per person is kept and used again
    const kept = path.join(out, `session-${as}.json`);
    if (fs.existsSync(kept)) await context.addCookies(JSON.parse(fs.readFileSync(kept, "utf8")));
    const page = await context.newPage();
    await page.goto(`${base}/admin/exchange`);
    if (page.url().includes("/admin/login")) {
      await page.getByLabel(/email/i).fill(staff[as]);
      await page.getByLabel(/password/i).fill(seed.match(/LOCAL_PASSWORD = "([^"]+)"/)[1]);
      await page.getByRole("button", { name: /sign in/i }).click();
      await page.waitForURL((u) => !u.pathname.startsWith("/admin/login"), { timeout: 60_000 });
      fs.writeFileSync(kept, JSON.stringify(await context.cookies()));
    }
    await page.close();
  }
  let bad = 0;
  for (const address of pages) {
    const page = await context.newPage();
    const wrong = [];
    page.on("console", (m) => m.type() === "error" && wrong.push(`console: ${m.text().slice(0, 200)}`));
    page.on("pageerror", (e) => wrong.push(`page error: ${e.message.slice(0, 200)}`));
    page.on("response", (r) => r.status() >= 400 && r.url() !== base + address && wrong.push(`${r.status()} ${r.url().slice(0, 160)}`));
    const answer = await page.goto(base + address, { waitUntil: "load", timeout: 90_000 });
    if (!answer || answer.status() >= 400) wrong.push(`the page answered ${answer && answer.status()}`);
    await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
    await page.getByRole("button", { name: "Essential only" }).click({ timeout: 1_000 }).catch(() => {});  // the cookie box
    const at = new URL(page.url()).pathname;
    if (as && at !== address.split("?")[0]) wrong.push(`it went on to ${at}: is this person allowed here, or still to give a code?`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 1) wrong.push(`scrolls sideways by ${over}px`);
    const file = path.join(out, `${address.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "home"}${as ? `-${as}` : ""}${wide ? "-wide" : ""}.png`);
    // the site skips drawing what is off the screen (globals.css) and shows some sections when they are reached: draw all of
    // it, go down the page and come up again
    await page.addStyleTag({ content: "* { content-visibility: visible !important; }" });
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 400) { window.scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => setTimeout(r, 80)); }
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {});
    await page.waitForTimeout(700);
    await page.screenshot({ path: file, fullPage: true });
    console.log(`${wrong.length ? "WRONG" : "fine "} ${address}${at === address.split("?")[0] ? "" : ` -> ${at}`} "${await page.title()}" ${file}`, wrong.length ? `\n  ${wrong.join("\n  ")}` : "");
    bad += wrong.length ? 1 : 0;
    await page.close();
  }
  await browser.close();
  process.exitCode = bad ? 1 : 0;
})().catch((e) => { console.error(e.message); process.exit(1); });
