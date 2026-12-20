import { AboutSection } from "./AboutSection";
import { HeroSection } from "./HeroSection";
import { MarqueeSection } from "./MarqueeSection";
import { ProjectsSection } from "./ProjectsSection";
import { ServicesSection } from "./ServicesSection";

/**
 * Jack — the site's new homepage (spec: dark #0C0C0C, Kanit, gradient
 * .hero-heading, five sections in order). The wrapper doubles as the
 * document's #main target (the root skip-link points at it) and clips
 * horizontal overflow — the17.5vw display line intentionally runs wide.
 */
export function JackLanding() {
  return (
    <main id="main" tabIndex={-1} className="jack-page overflow-x-clip">
      <HeroSection />
      <MarqueeSection />
      <AboutSection />
      <ServicesSection />
      <ProjectsSection />
    </main>
  );
}
