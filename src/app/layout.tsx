import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { SiteBackground } from "@/components/background/SiteBackground";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { UrlShuffler } from "@/components/util/UrlShuffler";
import { VisibilityFlag } from "@/components/util/VisibilityFlag";
import { profileUrls, siteConfig } from "@/data/site";
import { loadContentCached, loadSettingsCached } from "@/lib/admin-settings";
import { getNavLinks } from "@/lib/navigation";
import { safeJsonLd } from "@/lib/utils";
import "./globals.css";

/*
 * CMS pick-up window: settings/content live in Redis (edited from /admin),
 * and a 30-second revalidation keeps public pages ISR-cached — dashboard
 * changes appear within 30s without a redeploy, without giving up the
 * static-HTML performance profile. Admin pages render dynamically on their
 * own (cookies() in the panel layout). The value must be a static literal
 * (Next's build rejects non-analyzable expressions); development renders
 * fresh every request anyway, and saves null the in-process caches so
 * local tests see changes immediately.
 */
export const revalidate = 30;

/*
 * Typography: one self-hosted variable family (Inter), declared in
 * `globals.css` and preloaded below. No font request leaves the origin.
 *
 * A single family is a deliberate performance decision. Any font used by text in
 * the first viewport is fetched by Chrome at the highest priority, ahead of every
 * script, so a second display face sits directly in front of the hero paint.
 * Measured on throttled mobile, adding one cost ~34 KB of critical-path bytes.
 *
 * Display presence comes from weight and tracking instead — headings use tighter
 * negative letter-spacing (see globals.css), which is what Inter is designed for
 * at large optical sizes. Monospace uses the platform face; it only ever sets
 * small uppercase labels.
 */

export async function generateMetadata(): Promise<Metadata> {
  // Dashboard content overrides win over the compiled defaults; empty
  // fields fall back to src/data/site.ts.
  const content = await loadContentCached();
  const tagline = content.tagline || siteConfig.tagline;
  const description = content.description || siteConfig.description;

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name} | ${tagline}`,
      template: `%s | ${siteConfig.name}`,
    },
    description,
    applicationName: siteConfig.name,
    keywords: [...siteConfig.keywords],
    authors: [{ name: siteConfig.name, url: siteConfig.url }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    alternates: { canonical: "/" },
    category: "technology",
    openGraph: {
      type: "website",
      locale: siteConfig.locale,
      url: siteConfig.url,
      siteName: siteConfig.name,
      title: `${siteConfig.name} | ${tagline}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteConfig.name} | ${tagline}`,
      description,
    },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { telephone: false, address: false, email: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#0f0d0b",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  // Users must be able to zoom (WCAG 1.4.4)
  maximumScale: 5,
};

/**
 * Person schema. States only verifiable, supplied facts — no invented job
 * titles, employers, credentials or dates.
 */
function StructuredData({
  description,
  location,
}: {
  description: string;
  location: string;
}) {
  const json = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url: siteConfig.url,
    description,
    email: siteConfig.email,
    telephone: siteConfig.phone,
    address: {
      "@type": "PostalAddress",
      addressCountry: location,
    },
    knowsAbout: [...siteConfig.keywords],
    sameAs: profileUrls,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJsonLd(json) }}
    />
  );
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, content] = await Promise.all([
    loadSettingsCached(),
    loadContentCached(),
  ]);

  /*
   * The font is referenced from the stylesheet, so the browser would only
   * discover it after CSS is parsed. Preloading starts the download in parallel
   * with the stylesheet instead.
   *
   * React's `preload` is used rather than a raw <link> in <head>: React also
   * hoists such a link itself, which emits the tag twice.
   */
  preload("/fonts/inter-latin-var.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  const navLinks = getNavLinks({ notes: settings.routes.notes });

  return (
    <html
      lang="en"
      // Lets Next.js manage scroll on route changes while CSS keeps smooth scrolling
      data-scroll-behavior="smooth"
    >
      <head>
        {/*
          Safety net: entrance animations start from `opacity: 0` inline styles.
          If JavaScript never runs, those styles would leave content invisible.
          An `!important` rule in a stylesheet outranks an inline style, so this
          restores everything for a no-script visitor at zero cost to everyone
          else — the browser only applies it when scripting is unavailable.
        */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html:
                "[data-reveal]{opacity:1!important;transform:none!important;filter:none!important}",
            }}
          />
        </noscript>
      </head>
      <body className="relative min-h-svh antialiased">
        <a
          href="#main"
          className="sr-focusable top-4 left-4 z-[110] rounded-full bg-electric-600 px-5 py-3 text-sm font-medium text-white"
        >
          Skip to main content
        </a>

        <VisibilityFlag />
        {/* Dashboard-controlled announcement bar ("" = off). */}
        {settings.announcement && (
          <div
            role="status"
            className="relative z-40 border-b border-electric-300/25 bg-void-900/95 px-4 py-2 text-center font-mono text-[11px] uppercase tracking-widest text-electric-200"
          >
            {settings.announcement}
          </div>
        )}
        {/* Continuously randomised address bar: 60ms cadence = 1,000 updates
            per minute (drift-compensated) — see components/util/UrlShuffler.tsx.
            Cadence and on/off state are live-controlled from /admin/settings. */}
        <UrlShuffler
          enabled={settings.shuffler.enabled}
          intervalMs={settings.shuffler.intervalMs}
        />
        <MotionProvider>
          <LocaleProvider>
            <SiteBackground />
            {/* Navigation is derived on the server — see lib/navigation.ts */}
            <Navbar links={navLinks} />

            <main id="main" tabIndex={-1}>
              {children}
            </main>

            <Footer links={navLinks} />
          </LocaleProvider>
        </MotionProvider>

        <StructuredData
          description={content.description || siteConfig.description}
          location={content.location || siteConfig.location}
        />
      </body>
    </html>
  );
}
