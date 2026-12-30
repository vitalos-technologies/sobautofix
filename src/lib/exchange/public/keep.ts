import "server-only";

import { unstable_cache } from "next/cache";

const thirtySeconds = unstable_cache(async () => true, ["exchange-keep-briefly"], { revalidate: 30 });

/**
 * Call this when the database did not answer. The page being made then says "temporarily unavailable" or shows the
 * standard texts, and is kept for 30 seconds instead of the usual 15 minutes (a page is kept for as long as the
 * shortest-lived thing in it). It changes nothing on a page that is made afresh for each visitor.
 */
export async function keepBriefly() {
  try {
    await thirtySeconds();
  } catch {
    // Outside a page (a test, a script) nothing is kept.
  }
}
