import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

/** Share images: the site's paper, ink and accent, in Geist. Rendered once at build time. */

export const OG_SIZE = { width: 1200, height: 630 };

const C = { paper: "#f2f0ea", ink: "#161513", ink2: "#45423b", ink3: "#67635a", rule: "#b3b3b3", accent: "#b23a09" };

/**
 * The image renderer measures text a letter at a time but draws whole words with kerning, so kerned words
 * come out narrower than the room left for them and the gaps between words look uneven.
 * Hiding the font's kerning tables (renaming them in the table directory) makes drawing match measuring.
 */
function withoutKerning(buf: Buffer): Buffer {
  const out = Buffer.from(buf);
  const tables = out.readUInt16BE(4);
  for (let i = 0; i < tables; i++) {
    const at = 12 + i * 16;
    const tag = out.toString("latin1", at, at + 4);
    if (tag === "GPOS" || tag === "kern") out.write(tag === "GPOS" ? "xPOS" : "xern", at, "latin1");
  }
  return out;
}

export const fontData = async (file: string) => withoutKerning(await readFile(join(process.cwd(), "assets/fonts", file)));

/** The wordmark's glyph, as in components/RabbitMark.tsx. */
export function Mark({ size, stroke = 1.5, ink = C.ink, dot = true }: { size: number; stroke?: number; ink?: string; dot?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <circle cx="16" cy="16" r="15" fill="none" stroke={ink} strokeWidth={stroke} />
      <circle cx="17.5" cy="17.5" r="10" fill="none" stroke={ink} strokeWidth={stroke} />
      <circle cx="19" cy="19" r="5.5" fill="none" stroke={ink} strokeWidth={stroke} />
      {dot && <circle cx="20" cy="20" r="2.2" fill={C.accent} />}
    </svg>
  );
}

/** Title sizes that keep long topic names to three lines. */
function titleSize(title: string) {
  if (title.length <= 22) return 112;
  if (title.length <= 40) return 88;
  return 72;
}

export async function shareCard({ title, body, kicker }: { title: string; body: string; kicker?: string }) {
  const [semibold, regular, mono] = await Promise.all([
    fontData("Geist-SemiBold.ttf"),
    fontData("Geist-Regular.ttf"),
    fontData("GeistMono-Regular.ttf"),
  ]);
  const size = titleSize(title);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: C.paper,
          color: C.ink,
          fontFamily: "Geist",
          position: "relative",
        }}
      >
        {/* The hole, large and off the corner: the mark's rings falling away, clear of the type. */}
        <div style={{ position: "absolute", right: -270, bottom: -280, display: "flex", opacity: 0.35 }}>
          <Mark size={640} stroke={0.08} ink={C.ink3} dot={false} />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Mark size={44} />
            <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.6 }}>{SITE_NAME}</div>
          </div>
          {kicker && <div style={{ fontFamily: "Geist Mono", fontSize: 24, color: C.ink3 }}>{kicker}</div>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900 }}>
          <div style={{ fontSize: size, fontWeight: 600, lineHeight: 0.98, letterSpacing: -size * 0.035 }}>{title}</div>
          <div style={{ marginTop: 32, fontSize: 32, lineHeight: 1.35, color: C.ink2, maxWidth: 780 }}>{body}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
