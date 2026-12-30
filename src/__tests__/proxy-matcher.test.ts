import { unstable_doesMiddlewareMatch as doesProxyMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../next.config";
import { config, proxy } from "@/proxy";

vi.mock("server-only", () => ({}));

const headersMock = vi.hoisted(() => vi.fn(async () => new Headers()));
vi.mock("next/headers", () => ({ headers: headersMock }));

const main = "https://sobautofix.com";
const exchange = "https://exchange.sobautofix.com";
const matches = (url: string, headers: Record<string, string> = {}) =>
  doesProxyMatch({ config, nextConfig, url, headers: { host: new URL(url).host, ...headers } });

// The proxy is a function run on Vercel each time. It must see what it protects and nothing else.
describe("which addresses go through the proxy", () => {
  it("never lets a staff page past it", () => {
    for (const path of ["/admin", "/admin/", "/admin/bookings", "/admin/bookings/1/edit", "/admin/login", "/auth/confirm", "/auth/callback?code=x"]) {
      expect(matches(`${main}${path}`), path).toBe(true);
    }
  });

  it("sees the old stock addresses, which move to the exchange", () => {
    for (const path of ["/exchange", "/exchange/cars", "/cars-for-sale", "/cars-for-sale/ford-focus"]) expect(matches(`${main}${path}`), path).toBe(true);
  });

  it("sees every page of the exchange's own address, there and in development", () => {
    for (const path of ["/", "/cars", "/cars/ford-focus", "/sitemap.xml", "/robots.txt", "/admin", "/exchange/cars"]) {
      expect(matches(`${exchange}${path}`), path).toBe(true);
      expect(matches(`http://exchange.localhost:3000${path}`), path).toBe(true);
    }
  });

  it("leaves the workshop site's own pages and every file alone", () => {
    for (const path of ["/", "/diagnostics", "/news", "/contact", "/sitemap.xml", "/api/health", "/brand/logo.svg", "/_next/static/chunks/a.js", "/_next/image?url=x"]) {
      expect(matches(`${main}${path}`), path).toBe(false);
    }
    for (const path of ["/api/health", "/brand/logo.svg", "/_next/static/chunks/a.js", "/_next/image?url=x", "/favicon.ico"]) expect(matches(`${exchange}${path}`), path).toBe(false);
  });

  it("still drops the exchange marker when a visitor sends it", async () => {
    expect(matches(`${main}/contact`, { "x-exchange-host": "1" })).toBe(true);
    const response = await proxy(new NextRequest(`${main}/contact`, { headers: { host: "sobautofix.com", "x-exchange-host": "1", accept: "text/html" } }));
    const passedOn = (response.headers.get("x-middleware-override-headers") || "").split(",");
    expect(passedOn).toContain("accept");
    expect(passedOn).not.toContain("x-exchange-host");
  });
});

describe("where the exchange pages think they are", () => {
  afterEach(() => { vi.unstubAllEnvs(); headersMock.mockClear(); });

  it("asks for no header in production, so a page can be kept", async () => {
    vi.stubEnv("NEXT_PUBLIC_EXCHANGE_URL", exchange);
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("EXCHANGE_REDIRECTS_ENABLED", "true");
    const { getExchangeBase, isExchangeIndexable } = await import("@/lib/exchange/links");
    expect([await getExchangeBase(), await isExchangeIndexable()]).toEqual(["", true]);
    expect(headersMock).not.toHaveBeenCalled();
  });

  it("goes by the marker on a preview, which search engines must not list", async () => {
    vi.stubEnv("NEXT_PUBLIC_EXCHANGE_URL", exchange);
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("EXCHANGE_REDIRECTS_ENABLED", "true");
    const { getExchangeBase, isExchangeIndexable } = await import("@/lib/exchange/links");
    expect([await getExchangeBase(), await isExchangeIndexable()]).toEqual(["/exchange", false]);
    headersMock.mockResolvedValue(new Headers({ "x-exchange-host": "1" }));
    expect([await getExchangeBase(), await isExchangeIndexable()]).toEqual(["", false]);
  });
});
