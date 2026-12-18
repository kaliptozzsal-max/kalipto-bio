import { FloatingShapes } from "./FloatingShapes";
import { MouseSpotlight } from "./MouseSpotlight";
import { Particles } from "./Particles";
import { PlexusNetwork } from "./PlexusNetwork";
import { WorldAtlasCanvas } from "./WorldAtlasCanvas";

/**
 * Fixed living World Atlas & Armillary backdrop shared across every route.
 * Layers a sculpted 3D rotating World Globe with inclined orbital rings and
 * great-circle comet packets over drifting stars and theme-aware lighting.
 */
export function SiteBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-mesh" />
      <FloatingShapes />
      <div className="absolute inset-0 bg-grid mask-radial-fade opacity-30" />

      {/* Cursor-reactive network plexus mesh */}
      <div className="absolute inset-0 opacity-75">
        <PlexusNetwork />
      </div>

      {/* 60fps 3D armillary World Globe + inclined rings & comet arcs */}
      <div className="absolute inset-0 opacity-95">
        <WorldAtlasCanvas />
      </div>

      {/* Twinkling starfield & warm dust synced to active heritage palette */}
      <div className="absolute inset-0 opacity-85">
        <Particles density={56} />
      </div>

      {/* Soft pointer-tracking spotlight */}
      <MouseSpotlight />

      {/* Subtle archival margin coordinates */}
      <div className="absolute top-24 left-5 hidden items-center gap-2 font-mono text-[0.5625rem] tracking-[0.18em] text-electric-300/45 uppercase xl:flex">
        <span className="size-1.5 animate-pulse rounded-full bg-electric-300/80" />
        World Atlas · Van Sokunvisal
      </div>
      <div className="absolute right-5 bottom-5 hidden font-mono text-[0.5625rem] tracking-[0.16em] text-electric-300/45 uppercase xl:block">
        11.5564° N · 104.9282° E · Cambodia
      </div>

      {/* Classic architectural corner rules */}
      <span className="absolute top-20 left-4 hidden size-9 border-t border-l border-electric-400/25 lg:block" />
      <span className="absolute top-20 right-4 hidden size-9 border-t border-r border-electric-400/25 lg:block" />
      <span className="absolute bottom-4 left-4 hidden size-9 border-b border-l border-electric-400/25 lg:block" />
      <span className="absolute right-4 bottom-4 hidden size-9 border-r border-b border-electric-400/25 lg:block" />

      <div className="absolute inset-0 bg-noise opacity-[0.035] mix-blend-soft-light" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_72%_at_52%_40%,transparent_34%,rgba(8,7,6,0.68)_100%)]" />
    </div>
  );
}
