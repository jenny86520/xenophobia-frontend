import type { ComponentType } from "react";
import { cn } from "@/lib/utils";
import { mediaUrl } from "@/utils/media";

/**
 * A card's 16:9 picture (spec visual-design-system): the backend's `/media/...` image, decorative (`alt=""`),
 * or without one the brand wash (`.card-fallback`) with a hidden icon. `.link-card-media` lets the card zoom
 * the picture on hover and focus.
 */
export function CardMedia({
  src,
  icon: Icon,
  className,
}: {
  src: string | null | undefined;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" }>;
  className?: string;
}) {
  return (
    <div
      data-card-media
      className={cn("link-card-media relative aspect-video overflow-clip bg-surface-elevated", className)}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- original upload on the backend origin; next/image would proxy it for no gain
        <img src={mediaUrl(src)} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
      ) : (
        <div data-card-fallback className="card-fallback flex size-full items-center justify-center">
          <Icon aria-hidden="true" className="size-10 text-ink-muted" />
        </div>
      )}
    </div>
  );
}
