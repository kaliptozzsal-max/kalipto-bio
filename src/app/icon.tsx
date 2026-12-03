import { ImageResponse } from "next/og";

/**
 * Generated favicon.
 */
export const size = { width: 48, height: 48 };
export const contentType = "image/png";

export default function Icon() {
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
          color: "#d1b278",
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: "-0.04em",
          border: "2px solid #82222c",
        }}
      >
        VS
      </div>
    ),
    size,
  );
}
