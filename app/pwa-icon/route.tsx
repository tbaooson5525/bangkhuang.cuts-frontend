import { ImageResponse } from "next/og";

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FDF1E3",
        color: "#222",
        fontSize: 260,
      }}
    >
      bk
    </div>,
    { width: 512, height: 512 },
  );
}
