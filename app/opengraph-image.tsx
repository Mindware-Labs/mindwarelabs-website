import { ImageResponse } from "next/og";
import { readFile } from "fs/promises";
import { join } from "path";

export const alt = "Mindware Labs — Software Engineering Studio";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(
    join(
      process.cwd(),
      "public",
      "images",
      "logos",
      "white_logo_transparent_background.png",
    ),
  );
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#1e1b22",
          gap: 24,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="" width={420} style={{ width: 420 }} />
        <div
          style={{
            color: "#c4c0ca",
            fontSize: 32,
            letterSpacing: 1,
          }}
        >
          Software Engineering Studio
        </div>
      </div>
    ),
    size,
  );
}
