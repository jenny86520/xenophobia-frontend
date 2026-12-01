import { mediaUrl } from "@/utils/media";

/**
 * A photo filling its (relative, isolated) container, behind the content: party covers and race event track
 * photos (spec race-events 賽事的賽道照片). Decoration only, hidden from assistive technology. A `background`
 * scrim (`.cover-scrim`, darker on the text-heavy left, lighter to the right) keeps every text and badge above
 * it at WCAG AA on any image. Renders nothing without a photo. `src` is the backend's `/media/...` path.
 */
export function CoverBackdrop({ src }: { src: string | null | undefined }) {
  if (!src) return null;
  return (
    <div aria-hidden="true" data-cover-backdrop className="pointer-events-none absolute inset-0 -z-10">
      {/* eslint-disable-next-line @next/next/no-img-element -- original upload on the backend origin; next/image would proxy it for no gain */}
      <img src={mediaUrl(src)} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
      <div data-cover-scrim className="cover-scrim absolute inset-0" />
    </div>
  );
}
