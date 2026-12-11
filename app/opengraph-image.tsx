import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#172f4b",
        color: "white",
        padding: 75,
        width: "100%",
        height: "100%",
      }}
    >
      <div style={{ fontSize: 36 }}>JGHT / 2ycho tech</div>
      <div style={{ fontSize: 76, maxWidth: 1000 }}>
        Custom digital solutions built for real-world businesses.
      </div>
      <div style={{ fontSize: 30 }}>
        John Gabriel H. Toyco · Bantayan Island, Cebu
      </div>
    </div>,
    size,
  );
}
