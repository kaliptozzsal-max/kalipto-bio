import createMDX from "@next/mdx";
import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content-Security-Policy tuned for statically prerendered routes:
 * `script-src` allows `'unsafe-inline'` so Next bootstrap/hydration scripts run
 * without forcing per-request dynamic rendering, while locking down external
 * script/connect/object/frame origins and form targets.
 */
const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://avatars.githubusercontent.com",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
];

const contentSecurityPolicy = cspDirectives.join("; ");

const PERMISSIONS_LOCKED =
  "camera=(), microphone=(), geolocation=(), browsing-topics=(), payment=(), usb=(), bluetooth=(), serial=(), accelerometer=(), gyroscope=(), magnetometer=(), midi=(), display-capture=()";

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Origin-Agent-Cluster", value: "?1" },
  {
    key: "Permissions-Policy",
    value: PERMISSIONS_LOCKED,
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const cameraToolHeaders = [
  {
    key: "Permissions-Policy",
    value: PERMISSIONS_LOCKED.replace("camera=()", "camera=(self)"),
  },
];

const apiSecurityHeaders = [
  { key: "Cache-Control", value: "no-store, max-age=0" },
  { key: "Pragma", value: "no-cache" },
  { key: "X-Robots-Tag", value: "noindex, nofollow" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  /*
   * Never ship browser source maps in production.
   */
  productionBrowserSourceMaps: false,

  /*
   * Lets `.mdx` files be treated as modules and pages. Notes live in
   * `src/content/notes`, outside `app/`, so nothing here creates routes by
   * accident — the `[slug]` page imports them explicitly.
   */
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],

  // Pin the workspace root — a stray lockfile in the home directory otherwise
  // makes Turbopack infer the wrong root.
  turbopack: {
    root: import.meta.dirname,
  },

  /*
   * `experimental.inlineCss` is deliberately left off (the default).
   *
   * Inlining the stylesheet into the document sounds like a win — it removes a
   * request — but measured on this page it made the compressed HTML ~38 KB
   * larger while saving only a ~13 KB stylesheet, and pushed Largest
   * Contentful Paint from 2.85s to 3.15s on throttled mobile. A separate
   * stylesheet also stays cacheable across navigations.
   */

  images: {
    formats: ["image/avif", "image/webp"],
    // Avatars and social preview images served by GitHub.
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Only the local camera tool may request same-origin camera access.
        source: "/tools/camera",
        headers: cameraToolHeaders,
      },
      {
        source: "/api/:path*",
        headers: apiSecurityHeaders,
      },
    ];
  },

  /*
   * Safety net for the URL shuffler (src/components/util/UrlShuffler.tsx):
   * it rewrites the address bar to a random path every second via
   * history.replaceState(), so a refresh or shared link can land on a path no
   * route matches. `fallback` is only consulted after every static file, page,
   * and dynamic route has been checked (Next.js routing order), so real pages
   * always win and only genuinely unknown paths are served the home page
   * instead of a 404. Known namespaces are excluded so their own not-found
   * responses stay intact (e.g. /tools/misspelled still 404s), and the
   * lookahead anchors on `(?:/|$)` so a path that merely starts with a
   * namespace name ("/toolsXYZ") is still rewritten.
   */
  async rewrites() {
    return {
      // Intentional CTF artifact (Breach Challenge level "Repository Ghost"):
      // serve a SIMULATED /.git/HEAD from a normal API route. Nothing real.
      beforeFiles: [
        {
          source: "/.git/HEAD",
          destination: "/api/challenge/git-head",
        },
      ],
      fallback: [
        {
          source:
            "/:slug((?!api(?:/|$)|_next(?:/|$)|jack(?:/|$)|tools(?:/|$)|notes(?:/|$)|arcade(?:/|$)|challenge(?:/|$)|open-source(?:/|$)|void(?:/|$)|favicon\\.ico$).+)",
          destination: "/",
        },
      ],
    };
  },
};

/**
 * MDX pipeline.
 *
 * Plugins are named as **strings**, not imported functions. Turbopack runs the
 * MDX transform in Rust and cannot receive JavaScript callbacks, so an imported
 * plugin would fail to serialise across that boundary. Options objects are fine
 * as long as every value is serialisable.
 *
 *   remark-frontmatter  parses the YAML block so MDX does not choke on it.
 *                       (`lib/notes.ts` reads the same block with gray-matter.)
 *   remark-gfm          tables, task lists, strikethrough, autolinks.
 *   rehype-slug         stable `id` on every heading.
 *   rehype-autolink…    makes those headings linkable.
 *   @shikijs/rehype     build-time syntax highlighting. Emits inline styles, so
 *                       no highlight theme stylesheet ships to the browser and
 *                       there is zero client-side JavaScript for code blocks.
 */
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
    rehypePlugins: [
      "rehype-slug",
      ["rehype-autolink-headings", { behavior: "wrap" }],
      ["@shikijs/rehype", { theme: "github-dark-default" }],
    ],
  },
});

export default withMDX(nextConfig);
