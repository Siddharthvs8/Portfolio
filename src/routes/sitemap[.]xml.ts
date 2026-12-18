import { createFileRoute } from "@tanstack/react-router";
import { getPublicPortfolio } from "@/lib/portfolio.functions";
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = new URL(request.url).origin;
        const { content } = await getPublicPortfolio();
        const paths = [
          "",
          ...content.sections
            .filter((s) => s.visible)
            .map((s) => (s.id === "projects" ? "projects" : s.id)),
        ];
        const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${origin}/${p}</loc></url>`).join("")}</urlset>`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public,max-age=300",
          },
        });
      },
    },
  },
});
