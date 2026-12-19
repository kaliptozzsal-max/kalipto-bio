import { NextFetchEvent, NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { loadSettingsCached } from "@/lib/admin-settings";
import type { ManagedRouteId } from "@/lib/admin-settings-schema";
import { buildVisit, recordVisit } from "@/lib/site-log";

/**
 * Edge request filter (Next.js 16 "proxy", formerly middleware).
 *
 * This is honest, layered bot mitigation — not a magic "block all bots" switch,
 * which is impossible: a determined attacker can spoof any header, rotate IPs,
 * and drive a headless browser. What this does do is cheaply reject the large
 * volume of scrapers, vulnerability scanners, and scripted junk that hit every
 * public site, before they reach the app.
 *
 * Layers:
 *  1. Known bad / scraper user agents are refused.
 *  2. Empty user agents on non-asset requests are refused (curl/scripts default).
 *  3. Requests probing common exploit paths (wp-admin, .env, .git, phpMyAdmin…)
 *     get 404'd so scanners waste no time and learn nothing.
 *
 * Legitimate search engines (Google, Bing, DuckDuckGo) are explicitly allowed
 * so SEO is unaffected.
 */

// Case-insensitive substrings of user agents we refuse. Scrapers, mass-download
// tools, and headless/automation frameworks that no real visitor uses.
const BLOCKED_UA = [
  "python-requests",
  "python-urllib",
  "scrapy",
  "curl/",
  "wget",
  "libwww-perl",
  "httrack",
  "nikto",
  "sqlmap",
  "nmap",
  "masscan",
  "acunetix",
  "nessus",
  "wpscan",
  "dirbuster",
  "gobuster",
  "feroxbuster",
  "ffuf",
  "zgrab",
  "go-http-client",
  "java/",
  "semrushbot",
  "ahrefsbot",
  "mj12bot",
  "dotbot",
  "petalbot",
  "bytespider",
  "gptbot",
  "ccbot",
  "claudebot",
  "dataforseo",
  "nuclei",
  "httpx",
  "subfinder",
  "amass",
  "zmap",
  "whatweb",
  "openvas",
  "hydra",
  "perplexitybot",
  "oai-searchbot",
  "chatgpt-user",
  "anthropic-ai",
  "google-extended",
  "meta-externalagent",
  "amazonbot",
  "cohere-ai",
];

// Search engines we always allow through, even though they are bots.
const ALLOWED_BOTS = [
  "googlebot",
  "bingbot",
  "duckduckbot",
  "slurp", // Yahoo
  "applebot",
];

// Common attack/scan paths. We answer 404 so scanners get no signal.
const BLOCKED_PATH = [
  "/wp-admin",
  "/wp-login",
  "/wp-content",
  "/wp-includes",
  "/xmlrpc.php",
  "/.env",
  "/.git",
  "/.hg",
  "/.svn",
  "/.bzr",
  "/.aws",
  "/.ssh",
  "/.htaccess",
  "/.htpasswd",
  "/.ds_store",
  "/.vscode",
  "/.idea",
  "/phpmyadmin",
  "/phpinfo",
  "/administrator",
  "/vendor/phpunit",
  "/config.php",
  "/shell",
  "/cgi-bin",
  "/actuator",
  "/server-status",
  "/server-info",
  "/metrics",
  "/graphql",
  "/swagger",
  "/api-docs",
  "/backup",
  "/dump.sql",
  "/db.sql",
];

function isCrossSiteMutation(request: NextRequest, path: string): boolean {
  if (!path.startsWith("/api/")) return false;
  if (request.method === "GET" || request.method === "HEAD" || request.method === "OPTIONS") {
    return false;
  }

  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return true;

  const origin = request.headers.get("origin")?.trim();
  if (!origin) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      request.headers.get("host")?.split(",")[0]?.trim() ||
      ""
    ).toLowerCase();
    return Boolean(requestHost) && originHost !== requestHost;
  } catch {
    return true;
  }
}

/** Page prefixes the dashboard can take offline, by managed route id. */
const MANAGED_PREFIXES: [string, ManagedRouteId][] = [
  ["/notes", "notes"],
  ["/arcade", "arcade"],
  ["/challenge", "challenge"],
  ["/open-source", "openSource"],
  ["/tools", "tools"],
  ["/void", "void"],
];

function managedRouteOf(pathname: string): ManagedRouteId | null {
  for (const [prefix, id] of MANAGED_PREFIXES) {
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return id;
  }
  return null;
}

export async function proxy(request: NextRequest, event?: NextFetchEvent) {
  const ua = request.headers.get("user-agent")?.toLowerCase() ?? "";
  const path = request.nextUrl.pathname.toLowerCase();
  const rawUrl = request.url.toLowerCase();

  // 1. Reject path traversal / null-byte probes and obvious scanner paths with 404.
  //    Exception: /.git/HEAD is an intentional CTF artifact (challenge level
  //    "Repository Ghost") rewritten to a simulated route — never a real repo.
  const isCtfGitHead = path === "/.git/head";
  if (
    rawUrl.includes("%00") ||
    path.includes("..") ||
    rawUrl.includes("%2e%2e") ||
    (!isCtfGitHead && BLOCKED_PATH.some((p) => path.startsWith(p) || path.includes(p)))
  ) {
    return new NextResponse("Not found", { status: 404 });
  }

  // 2. Reject cross-site state-changing API requests at the edge.
  if (isCrossSiteMutation(request, path)) {
    return new NextResponse("Forbidden", {
      status: 403,
      headers: { "Cache-Control": "no-store" },
    });
  }

  const isAllowedBot = ALLOWED_BOTS.some((b) => ua.includes(b));

  if (!isAllowedBot) {
    // 2. Refuse known bad / automation user agents.
    if (BLOCKED_UA.some((b) => ua.includes(b))) {
      return new NextResponse("Access denied", {
        status: 403,
        headers: { "Cache-Control": "no-store" },
      });
    }

    // 3. Refuse empty user agents (default for many scripts) on real pages.
    if (ua.length === 0) {
      return new NextResponse("Access denied", {
        status: 403,
        headers: { "Cache-Control": "no-store" },
      });
    }
  }

  /*
   * ── Admin session guard ─────────────────────────────────────────────
   * Every /admin page and /api/admin route (login screen excepted) needs
   * the signed session cookie. Pages get redirected to the login screen;
   * API routes get 401 JSON. Route handlers repeat the check (defense in
   * depth) — see src/app/api/admin/*.
   */
  const pathname = request.nextUrl.pathname;
  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginPage = pathname === "/admin/login";
  // Login/logout must be reachable WITHOUT a session — they are how a
  // session is created and destroyed.
  const isSessionApi =
    pathname === "/api/admin/login" || pathname === "/api/admin/logout";

  let response: NextResponse;

  if ((isAdminApi || isAdminPage) && !isLoginPage && !isSessionApi) {
    const token = request.cookies.get(ADMIN_COOKIE)?.value;
    const authed = await verifySessionToken(token);
    if (!authed) {
      response = isAdminApi
        ? NextResponse.json(
            { ok: false, message: "Unauthorized." },
            { status: 401 },
          )
        : NextResponse.redirect(new URL("/admin/login", request.url));
    } else {
      response = NextResponse.next();
    }
  } else if (!isAdminApi && managedRouteOf(pathname)) {
    /*
     * ── Dashboard route visibility ────────────────────────────────────
     * Pages taken offline in /admin/settings redirect home here. Settings
     * come from the shared 5s module cache so Redis is hit at most once
     * per window per runtime.
     */
    const managed = managedRouteOf(pathname);
    const settings = await loadSettingsCached();
    response =
      managed && !settings.routes[managed]
        ? NextResponse.redirect(new URL("/", request.url))
        : NextResponse.next();
  } else {
    response = NextResponse.next();
  }

  /*
   * ── Visitor logging ────────────────────────────────────────────────
   * Page-ish requests become log entries LPUSHed to Redis (newest first).
   * The dashboard's own API polling is excluded so the log is about
   * visitors. Delivery rides the proxy event's waitUntil when available
   * so logging never delays the response.
   */
  if (!isAdminApi) {
    const entry = buildVisit(request, pathname, response.status);
    const delivered = recordVisit(entry);
    if (event && typeof event.waitUntil === "function") {
      event.waitUntil(delivered);
    } else {
      await delivered;
    }
  }

  return response;
}

export const config = {
  /*
   * Run on everything except Next internals, the image optimizer, and static
   * files (fonts, images, icons). Static assets do not need filtering and
   * skipping them keeps the edge check cheap.
   */
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:woff2|png|jpg|jpeg|gif|webp|svg|ico)$).*)",
  ],
};
