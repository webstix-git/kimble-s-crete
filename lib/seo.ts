import type { Metadata } from "next";
import { site } from "@/lib/site";

type PageSeoInput = {
  title: string;
  description: string;
  path: string;
  index?: boolean;
  image?: string;
};

export function buildPageMetadata({
  title,
  description,
  path,
  index = true,
  image = site.ogImage,
}: PageSeoInput): Metadata {
  const url = path === "/" ? site.url : `${site.url}${path}`;
  const fullTitle =
    title.includes(site.name) || path === "/"
      ? title
      : `${title} | ${site.name}`;

  return {
    title: path === "/" ? { absolute: fullTitle } : title,
    description,
    alternates: { canonical: path },
    robots: index
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: site.name,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: image,
          alt: `${site.name} concrete work in Rockford, IL`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
  };
}
