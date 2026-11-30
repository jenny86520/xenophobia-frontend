import { Car } from "lucide-react";
import { cn } from "@/lib/utils";
import { mediaUrl } from "@/utils/media";

const WIDTHS = { fill: "w-full", lg: "w-24", md: "w-16", sm: "w-12" } as const;

/**
 * A car's (or a skin's) picture at 16:9 (spec race-profiles「前台的設定檔頁」, race-events「賽事頁顯示車漆」):
 * the backend's media path as a lazy `<img>`, or a car icon named after the car when there is none.
 * Sizes: `fill` the container width (the profile form's car cards), `lg` 96px, `md` 64px (rule tables),
 * `sm` 48px (skins in rule tables).
 */
export function CarThumb({
  url,
  alt,
  size = "md",
  className,
}: {
  /** A media path from the backend; null = no picture. */
  url: string | null;
  /** What the picture shows; also the placeholder's name. */
  alt: string;
  size?: keyof typeof WIDTHS;
  className?: string;
}) {
  const frame = cn(
    "aspect-video shrink-0 overflow-hidden rounded-sm border border-line-subtle bg-surface-elevated",
    WIDTHS[size],
    className,
  );
  if (!url) {
    return (
      <span role="img" aria-label={alt} className={cn(frame, "flex items-center justify-center text-ink-muted")}>
        <Car aria-hidden className="size-1/2" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- uploaded media from the backend, like covers
    <img src={mediaUrl(url)} alt={alt} loading="lazy" decoding="async" className={cn(frame, "block object-cover")} />
  );
}
