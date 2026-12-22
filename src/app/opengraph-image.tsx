import { ImageResponse } from "next/og";

export const alt = "Lumora: everyday clothing, considered";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#f5f3ef", color: "#1c1b19", fontFamily: "Georgia, serif" }}>
        <div style={{ fontSize: 54, letterSpacing: 4, display: "flex" }}>Lumora</div>
        <div style={{ marginTop: 48, fontSize: 112, lineHeight: 1.02, display: "flex" }}>Everyday clothing, considered.</div>
        <div style={{ marginTop: 32, fontSize: 34, color: "#6b675f", display: "flex", fontFamily: "sans-serif" }}>Knitwear, tops, bottoms and activewear.</div>
      </div>
    ),
    size,
  );
}
