import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard, adminQuery } from "@/components/portfolio/AdminDashboard";
export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminQuery),
  head: () => ({
    meta: [
      { title: "Portfolio Dashboard — Siddharth V.S." },
      {
        name: "description",
        content: "Manage portfolio content, projects, collaborations and private messages.",
      },
      { property: "og:title", content: "Portfolio Dashboard — Siddharth V.S." },
      { property: "og:description", content: "Private portfolio management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminDashboard,
});
