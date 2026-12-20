import { SiteBackground } from "@/components/background/SiteBackground";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { StructuredData } from "@/components/seo/StructuredData";
import { siteConfig } from "@/data/site";
import { loadContentCached, loadSettingsCached } from "@/lib/admin-settings";
import { getNavLinks } from "@/lib/navigation";

/**
 * The bio experience (everything except the Jack homepage, /admin and /hero).
 *
 * Route-group layouts are invisible to the URL, so every moved page keeps its
 * path — this layout simply re-attaches the chrome the root layout used to
 * render: announcement bar, site background, navbar, the shared <main> wrapper
 * and the footer. MotionProvider lives here (not in the root) so the root can
 * render the Jack landing page with the full framer-motion `motion.*` API
 * instead of the strict LazyMotion `m.*` subset.
 */
export default async function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settings, content] = await Promise.all([
    loadSettingsCached(),
    loadContentCached(),
  ]);

  const navLinks = getNavLinks({ notes: settings.routes.notes });

  return (
    <>
      {/* Dashboard-controlled announcement bar ("" = off). */}
      {settings.announcement && (
        <div
          role="status"
          className="relative z-40 border-b border-electric-300/25 bg-void-900/95 px-4 py-2 text-center font-mono text-[11px] uppercase tracking-widest text-electric-200"
        >
          {settings.announcement}
        </div>
      )}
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
    </>
  );
}
