import { ImageResponse } from "next/og";
import { Mark } from "@/lib/og";

/** The home-screen icon: the mark on paper. iOS rounds the corners itself. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f2f0ea" }}>
        <Mark size={124} stroke={1.6} />
      </div>
    ),
    size,
  );
}
