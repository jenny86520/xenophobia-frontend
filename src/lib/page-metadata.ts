import type { Metadata } from "next";
import { DEFAULT_OG_IMAGE_ALT, DEFAULT_OG_IMAGE_PATH, OG_IMAGE_SIZE } from "./og-image";

export const SITE_NAME = "XenoPhobiA";

/** The home page's title, also the root layout's default. */
export const HOME_TITLE = "XenoPhobiA | Official Site";

/** A content picture for the preview: an absolute URL (mediaUrl()) and its alternative text. */
export type PreviewImage = { url: string; alt: string };

export type PageMetadataInput = {
  /** The page's own title; the tab and the preview add 「 | XenoPhobiA」 unless `absoluteTitle`. */
  title: string;
  description: string;
  /** The page's path, resolved against metadataBase (the site's address) for og:url. */
  path: string;
  /** The content's own picture; missing or null = the default brand card. */
  image?: PreviewImage | null;
  robots?: Metadata["robots"];
  /** Use `title` as it is (the home page). */
  absoluteTitle?: boolean;
};

const DEFAULT_IMAGE = { url: DEFAULT_OG_IMAGE_PATH, alt: DEFAULT_OG_IMAGE_ALT, ...OG_IMAGE_SIZE };

/**
 * A page's whole metadata, link previews included (spec link-previews 每頁的預覽卡欄位). Every page
 * calls this, so each one sets its own complete openGraph: Next merges metadata shallowly, and a page
 * without openGraph would inherit another page's title, while one with a partial openGraph would drop
 * the site name, locale and type.
 */
export function pageMetadata({
  title,
  description: text,
  path,
  image,
  robots,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  // Plain-text content (a party's summary) keeps its line breaks; a preview is one paragraph.
  const description = text.replace(/\s+/g, " ").trim();
  const previewTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const picture = image ?? DEFAULT_IMAGE;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(robots === undefined ? {} : { robots }),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "zh_TW",
      title: previewTitle,
      description,
      url: path,
      images: [picture],
    },
    twitter: {
      card: "summary_large_image",
      title: previewTitle,
      description,
      images: [{ url: picture.url, alt: picture.alt }],
    },
  };
}
