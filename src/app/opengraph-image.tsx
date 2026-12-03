import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/site";

export const alt = `${siteConfig.name} (${siteConfig.alias}) | ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const roles = [
  "Cybersecurity Researcher",
  "AI Developer",
  "Automation Engineer",
  "Clinical Engineering",
];

/**
 * Classic archival social card for Van Sokunvisal (Kalipto).
 */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background:
            "linear-gradient(135deg, #0f0d0b 0%, #181410 55%, #231c16 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: -220,
            left: 320,
            width: 720,
            height: 580,
            borderRadius: 9999,
            background: "rgba(185,147,82,0.16)",
            filter: "blur(140px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -200,
            right: -120,
            width: 540,
            height: 500,
            borderRadius: 9999,
            background: "rgba(130,34,44,0.22)",
            filter: "blur(140px)",
          }}
        />

        {/* Header row */}
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              borderRadius: 14,
              border: "2px solid rgba(209,178,120,0.55)",
              background: "rgba(130,34,44,0.28)",
              color: "#e5cfa4",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            {siteConfig.monogram}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#bfb6a6",
            }}
          >
            {siteConfig.alias} · {siteConfig.location}
          </div>
        </div>

        {/* Name + description */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 96,
              lineHeight: 1.02,
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#f5f0e6",
            }}
          >
            {siteConfig.name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 22,
              maxWidth: 920,
              fontSize: 26,
              lineHeight: 1.45,
              color: "#bfb6a6",
            }}
          >
            Cybersecurity, UX/UI design, automation &amp; clinical engineering,
            from Van Sokunvisal (Kalipto) in Cambodia.
          </div>
        </div>

        {/* Role chips */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {roles.map((role) => (
            <div
              key={role}
              style={{
                display: "flex",
                padding: "10px 20px",
                borderRadius: 9999,
                border: "1px solid rgba(209,178,120,0.28)",
                background: "rgba(245,240,230,0.04)",
                fontSize: 20,
                color: "#e5cfa4",
              }}
            >
              {role}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
