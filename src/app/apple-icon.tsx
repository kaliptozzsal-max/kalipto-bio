import { ImageResponse } from "next/og";

/**
 * Apple touch icon — opaque, square, no transparency.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f0d0b",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 132,
            height: 132,
            borderRadius: 32,
            border: "5px solid #b99352",
            color: "#f5f0e6",
            fontSize: 64,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          VS
        </div>
      </div>
    ),
    size,
  );
}
