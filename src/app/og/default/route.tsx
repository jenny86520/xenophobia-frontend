import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { OG_IMAGE_SIZE } from "@/lib/og-image";

/** Built once: the card holds no member or event data (spec link-previews 預設預覽圖). */
export const dynamic = "force-static";

/*
 * The image renderer reads no CSS variables and no oklch(), so the design tokens it needs are written
 * out here as sRGB: --xpa-background, --xpa-ink, --xpa-ink-secondary and --xpa-signal in globals.css.
 * Change them together.
 */
const BACKGROUND = "#09090b";
const INK = "#f1efea";
const INK_SECONDARY = "#c2bfba";
const SIGNAL = "#fb2c36";

const BRAND = "XenoPhobiA";

/** The brand name with its originally uppercase letters in signal red, as BrandName draws it on the site. */
function brandLetters() {
  return [...BRAND].map((letter, index) => (
    <span key={index} style={{ color: letter === letter.toUpperCase() ? SIGNAL : INK }}>
      {letter}
    </span>
  ));
}

/** The site-wide link-preview card (spec link-previews 預設預覽圖): dark ground, the XPA logo and the name. */
export async function GET() {
  const logo = await readFile(join(process.cwd(), "public/brand/xpa-logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 64,
        padding: "0 96px",
        backgroundColor: BACKGROUND,
        borderLeft: `24px solid ${SIGNAL}`,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws plain <img> elements */}
      <img src={logoSrc} width={240} height={240} alt="" />
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, letterSpacing: -4 }}>{brandLetters()}</div>
        <div style={{ display: "flex", fontSize: 44, color: INK_SECONDARY }}>Official Site</div>
      </div>
    </div>,
    OG_IMAGE_SIZE,
  );
}
