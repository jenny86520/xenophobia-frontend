import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import type { CosmeticLook } from "@/types/cosmetic";
import { choice, skinVars } from "@/utils/cosmetics";
import { mediaUrl } from "@/utils/media";

/** Classes and CSS variables for a row in the scrim room; nothing when the player wears no frame. */
export type FrameProps = {
  className?: string;
  style?: CSSProperties;
  "data-frame"?: string;
  "data-ornament"?: string;
  "data-flame-position"?: string;
  "data-flame-intensity"?: string;
  "data-frame-label"?: "on" | "off";
  "data-frame-cancel"?: "on" | "off";
  "data-frame-burst"?: "on" | "off";
  "data-frame-speed"?: string;
  "data-orbit-count"?: string;
  "data-orbit-tail"?: string;
  "data-orbit-direction"?: string;
};

const BORDER_STYLES = {
  solid: "border-2 border-solid",
  dashed: "border-2 border-dashed",
  double: "border-4 border-double",
} as const;

const PULSE_SPEEDS = { slow: "4s", medium: "2.5s" } as const;

const ORNAMENTS = ["bracket", "snowflake", "star"] as const;

const FLAME_POSITIONS = ["bottom", "all", "corners"] as const;
const FLAME_INTENSITIES = ["low", "medium", "high"] as const;
/** How long one ember takes to drift out; the flame breathes at the same pace (never under 2 s). */
const FLAME_SPEEDS = { slow: "4s", medium: "3s", fast: "2s" } as const;

/** One defuse cycle: trace, (cancel, take back, trace again,) defused. */
const DEFUSE_SPEEDS = { slow: "10s", medium: "7.5s" } as const;
/** One countdown cycle: from 00:09 (slow) or 00:05 (medium) down to 0, then the burst. */
const COUNTDOWN_SPEEDS = { slow: "10s", medium: "7s" } as const;
const ORBIT_COUNTS = ["1", "2", "4"] as const;
const ORBIT_TAILS = ["short", "medium", "long"] as const;
const ORBIT_DIRECTIONS = ["clockwise", "counterclockwise"] as const;
/** One lap of a comet (never under 3 s). */
const ORBIT_SPEEDS = { slow: "6s", medium: "4s", fast: "3s" } as const;

/** The frames whose ring, text or glow reach outside the border, so their rows get 12px of margin. */
const WIDE_FRAMES = new Set(["frame.flame", "frame.defuse", "frame.countdown", "frame.orbit"]);

/** A switch the admins left unset counts as on, so the default is the full effect. */
function onOff(value: unknown): "on" | "off" {
  return value === false ? "off" : "on";
}

/** The ring frames share `.frame-ring` (the border drawn by `::before`, see globals.css). */
const RING_CLASSES = "frame-ring rounded-sm border-2 border-solid border-transparent px-2";

/** The only image path a frame picture may have: an uploaded image the backend serves. */
const STORED_IMAGE_PATH = /^\/media\/images\/[0-9a-f-]{36}\.(jpg|png|webp)$/;

/** `url("…")` of an image frame's picture, or null when the path is not a stored image. */
export function frameImageValue(imageUrl: string | null): string | null {
  if (!imageUrl || !STORED_IMAGE_PATH.test(imageUrl)) return null;
  return `url("${mediaUrl(imageUrl)}")`;
}

/**
 * A scrim-room frame (spec member-cosmetics): `frame.line` is a border in the main colour with an
 * optional static glow in the accent; `frame.pulse` breathes its glow between the two colours (the
 * `.frame-pulse` animation in globals.css, at least 2.5 s a cycle, playing with reduced motion too
 * since only the glow changes);
 * `frame.corners` puts an ornament in each corner (`.frame-corners`); `frame.image` draws the admins'
 * picture on the border only (`.frame-image`), a solid main-colour border when it does not load;
 * `frame.flame` glows along the chosen edges with embers drifting outwards (`.frame-flame`; with reduced motion they only twinkle; the
 * position and intensity as `data-*` attributes, both drawn behind the text or outside the border).
 * The three ring frames share `.frame-ring`, whose `::before` draws the border (with a notch at the top
 * left for the fixed English text in `::after` while `data-frame-label` is on): `frame.defuse` traces
 * the border in the progress colour with DEFUSING NN% (`data-frame-cancel` adds the cancelled take);
 * `frame.countdown` blinks faster and faster while C4 00:0N counts down (`data-frame-speed` picks the
 * start, `data-frame-burst` the last glow); `frame.orbit` sends 1, 2 or 4 comets round the border
 * (`data-orbit-*`). With reduced motion they only change colour or glow, the text still changes.
 * The frame is decoration only, so it never carries meaning.
 */
export function frameProps(look: CosmeticLook | null | undefined): FrameProps {
  if (!look) return {};
  const colors = skinVars(look.params, { "--skin-main": "mainColor", "--skin-accent": "accentColor" });
  if (look.template === "frame.line") {
    const border = BORDER_STYLES[choice(look.params.borderStyle, ["solid", "dashed", "double"] as const, "solid")];
    return {
      "data-frame": look.template,
      style: colors,
      className:
        `rounded-sm px-2 ${border} border-(--skin-main) ${look.params.glow === true ? "shadow-[0_0_12px_var(--skin-accent)]" : ""}`.trim(),
    };
  }
  if (look.template === "frame.pulse") {
    const speed = PULSE_SPEEDS[choice(look.params.speed, ["slow", "medium"] as const, "slow")];
    return {
      "data-frame": look.template,
      style: { ...colors, "--skin-speed": speed } as CSSProperties,
      className: "frame-pulse rounded-sm border-2 border-solid border-(--skin-main) px-2",
    };
  }
  if (look.template === "frame.corners") {
    return {
      "data-frame": look.template,
      "data-ornament": choice(look.params.ornament, ORNAMENTS, "bracket"),
      style: colors,
      className: "frame-corners rounded-sm px-2",
    };
  }
  if (look.template === "frame.image") {
    const image = frameImageValue(look.imageUrl);
    return {
      "data-frame": look.template,
      style: (image ? { ...colors, "--skin-frame-image": image } : colors) as CSSProperties,
      className: "frame-image px-2",
    };
  }
  if (look.template === "frame.flame") {
    const speed = FLAME_SPEEDS[choice(look.params.speed, ["slow", "medium", "fast"] as const, "slow")];
    return {
      "data-frame": look.template,
      "data-flame-position": choice(look.params.position, FLAME_POSITIONS, "all"),
      "data-flame-intensity": choice(look.params.intensity, FLAME_INTENSITIES, "medium"),
      style: {
        ...skinVars(look.params, {
          "--skin-main": "mainColor",
          "--skin-flame": "flameColor",
          "--skin-ember": "emberColor",
        }),
        "--skin-speed": speed,
      } as CSSProperties,
      className: "frame-flame rounded-sm border-2 border-solid border-(--skin-main) px-2",
    };
  }
  if (look.template === "frame.defuse") {
    const speed = DEFUSE_SPEEDS[choice(look.params.speed, ["slow", "medium"] as const, "slow")];
    return {
      "data-frame": look.template,
      "data-frame-label": onOff(look.params.label),
      "data-frame-cancel": onOff(look.params.cancel),
      style: {
        ...skinVars(look.params, {
          "--skin-main": "mainColor",
          "--skin-progress": "progressColor",
          "--skin-cancel": "cancelColor",
          "--skin-success": "successColor",
        }),
        "--skin-speed": speed,
      } as CSSProperties,
      className: `${RING_CLASSES} frame-defuse`,
    };
  }
  if (look.template === "frame.countdown") {
    const key = choice(look.params.speed, ["slow", "medium"] as const, "slow");
    return {
      "data-frame": look.template,
      "data-frame-label": onOff(look.params.label),
      "data-frame-burst": onOff(look.params.burst),
      "data-frame-speed": key,
      style: {
        ...skinVars(look.params, {
          "--skin-main": "mainColor",
          "--skin-warning": "warningColor",
          "--skin-burst": "burstColor",
        }),
        "--skin-speed": COUNTDOWN_SPEEDS[key],
      } as CSSProperties,
      className: `${RING_CLASSES} frame-countdown`,
    };
  }
  if (look.template === "frame.orbit") {
    const speed = ORBIT_SPEEDS[choice(look.params.speed, ["slow", "medium", "fast"] as const, "medium")];
    return {
      "data-frame": look.template,
      "data-orbit-count": choice(look.params.count, ORBIT_COUNTS, "2"),
      "data-orbit-tail": choice(look.params.trailLength, ORBIT_TAILS, "medium"),
      "data-orbit-direction": choice(look.params.direction, ORBIT_DIRECTIONS, "clockwise"),
      style: {
        ...skinVars(look.params, { "--skin-main": "mainColor", "--skin-trail": "trailColor" }),
        "--skin-speed": speed,
      } as CSSProperties,
      className: `${RING_CLASSES} frame-orbit`,
    };
  }
  return {};
}

/**
 * Props for a scrim-room row: its own classes, plus the frame (spaced from its neighbours) when worn.
 * Flame and ring frames reach up to 10px past their border, so they get 12px of margin instead of 4px.
 */
export function frameRow(look: CosmeticLook | null | undefined, className: string): FrameProps {
  const frame = frameProps(look);
  const margin = WIDE_FRAMES.has(frame["data-frame"] ?? "") ? "my-3" : "my-1";
  return {
    "data-frame": frame["data-frame"],
    "data-ornament": frame["data-ornament"],
    "data-flame-position": frame["data-flame-position"],
    "data-flame-intensity": frame["data-flame-intensity"],
    "data-frame-label": frame["data-frame-label"],
    "data-frame-cancel": frame["data-frame-cancel"],
    "data-frame-burst": frame["data-frame-burst"],
    "data-frame-speed": frame["data-frame-speed"],
    "data-orbit-count": frame["data-orbit-count"],
    "data-orbit-tail": frame["data-orbit-tail"],
    "data-orbit-direction": frame["data-orbit-direction"],
    style: frame.style,
    className: cn(className, frame.className && `${margin} ${frame.className}`),
  };
}
