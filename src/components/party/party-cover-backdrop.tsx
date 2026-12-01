import { CoverBackdrop } from "@/components/brand/cover-backdrop";
import type { CoverUrl } from "@/types/party";

/** A party's cover behind its row or block (the shared CoverBackdrop with its `.cover-scrim`). */
export function PartyCoverBackdrop({ coverUrl }: { coverUrl: CoverUrl }) {
  return <CoverBackdrop src={coverUrl} />;
}
