import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

/** Share images: the site's paper, ink and accent, in its two faces (Schibsted Grotesk, Inter Tight). Rendered once at build time. */

export const OG_SIZE = { width: 1200, height: 630 };

const C = { paper: "#f2f0ea", ink: "#161513", ink2: "#45423b", ink3: "#67635a", rule: "#6b675e", hard: "#2b2925", accent: "#b23a09" };

/**
 * The image renderer measures text a letter at a time but draws whole words with kerning, so kerned words
 * come out narrower than the room left for them and the gaps between words look uneven.
 * Hiding the font's kerning tables (renaming them in the table directory) makes drawing match measuring.
 */
function withoutKerning(buf: Buffer): Buffer {
  const out = Buffer.from(buf);
  // TrueType/OpenType: table count at 4, 16-byte records from 12. WOFF: count at 12, 20-byte records from 44.
  const woff = out.toString("latin1", 0, 4) === "wOFF";
  const tables = out.readUInt16BE(woff ? 12 : 4);
  for (let i = 0; i < tables; i++) {
    const at = woff ? 44 + i * 20 : 12 + i * 16;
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
  if (title.length <= 22) return 104;
  if (title.length <= 30) return 88;
  if (title.length <= 40) return 76;
  return 68;
}

/** A topic's figure still (public/stills, made by scripts/stills.mjs), as a data URL, when there is one. */
export async function stillFor(slug: string): Promise<string | undefined> {
  try {
    return `data:image/jpeg;base64,${await readFile(join(process.cwd(), "public/stills", `${slug}.jpg`), "base64")}`;
  } catch {
    return undefined;
  }
}

export async function shareCard({ title, body, kicker, still }: { title: string; body: string; kicker?: string; still?: string }) {
  const [display, regular, semibold] = await Promise.all([
    fontData("SchibstedGrotesk-ExtraBold.woff"),
    fontData("InterTight-Regular.woff"),
    fontData("InterTight-SemiBold.woff"),
  ]);
  // Beside a figure the type has a little over half the width.
  const size = still ? Math.round(titleSize(title) * 0.66) : titleSize(title);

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
          fontFamily: "Inter Tight",
          position: "relative",
        }}
      >
        {/* The hole, large and off the corner: the mark's rings falling away, clear of the type. */}
        {still ? (
          <div style={{ position: "absolute", right: 72, top: 150, width: 464, height: 348, display: "flex", border: `2px solid ${C.rule}`, boxShadow: `6px 6px 0 ${C.hard}` }}>
            {/* The box is border-box, so the picture is the border narrower. */}
            <img src={still} width={460} height={344} alt="" />
          </div>
        ) : (
          <div style={{ position: "absolute", right: -270, bottom: -280, display: "flex", opacity: 0.35 }}>
            <Mark size={640} stroke={0.08} ink={C.ink3} dot={false} />
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Mark size={44} />
            <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: -0.4 }}>{SITE_NAME}</div>
          </div>
          {kicker && <div style={{ fontSize: 22, fontWeight: 600, letterSpacing: 2.2, textTransform: "uppercase", color: C.accent }}>{kicker}</div>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: still ? 540 : 900 }}>
          <div style={{ fontFamily: "Schibsted Grotesk", fontWeight: 800, fontSize: size, lineHeight: 1.02, letterSpacing: -0.03 * size }}>{title}</div>
          <div style={{ marginTop: still ? 24 : 32, fontSize: still ? 26 : 32, lineHeight: 1.35, color: C.ink2, maxWidth: still ? 540 : 780 }}>{body}</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Schibsted Grotesk", data: display, weight: 800, style: "normal" },
        { name: "Inter Tight", data: regular, weight: 400, style: "normal" },
        { name: "Inter Tight", data: semibold, weight: 600, style: "normal" },
      ],
    },
  );
}
