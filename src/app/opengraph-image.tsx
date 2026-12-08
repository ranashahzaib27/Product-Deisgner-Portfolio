import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { projects } from "@/lib/projects";
import { hero, site } from "@/lib/site";

export const alt = `${site.name}, senior product and graphic designer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Geist (SIL Open Font License), bundled so the card renders at build time
const fonts = join(process.cwd(), "src/assets/fonts");
const [semibold, regular] = await Promise.all([
  readFile(join(fonts, "Geist-SemiBold.ttf")),
  readFile(join(fonts, "Geist-Regular.ttf")),
]);

export default async function OgImage() {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#000", padding: 80, fontFamily: "Geist" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: "#A3A3A3", fontSize: 28 }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#fff" }} />
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: -2,
              backgroundImage: "linear-gradient(90deg, #FFFFFF, #9B9B9B)",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            <span>{hero.heading[0]}</span>
            <span>{hero.heading[1]}</span>
          </div>
          <div style={{ display: "flex", color: "#A3A3A3", fontSize: 28 }}>Senior product and graphic designer</div>
        </div>
        <div style={{ display: "flex", position: "relative", width: 300 }}>
          {projects.map((p, i) => (
            <div
              key={p.slug}
              style={{
                position: "absolute",
                top: 150 + Math.abs(i - 1.5) * 12,
                left: 40 + i * 40,
                width: 180,
                height: 240,
                borderRadius: 24,
                background: p.color,
                transform: `rotate(${(i - 1.5) * 8}deg)`,
                display: "flex",
                alignItems: "flex-end",
                padding: 16,
                color: p.onColor === "light" ? "#fff" : "#000",
                fontSize: 22,
                fontWeight: 600,
              }}
            >
              {p.name}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: regular, weight: 400, style: "normal" },
      ],
    },
  );
}
