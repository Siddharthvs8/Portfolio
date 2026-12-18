import type { SiteContent } from "./portfolio-content";
export function portfolioHead(content: SiteContent | undefined, section?: string) {
  const title = section
    ? `${section} — ${content?.name ?? "Siddharth V.S."}`
    : (content?.seoTitle ?? "Siddharth V.S. — Technology, AI & Education");
  const description =
    content?.seoDescription ??
    "Technology, products and practical AI education by Siddharth V.S., founder of Procodic Private Limited.";
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
