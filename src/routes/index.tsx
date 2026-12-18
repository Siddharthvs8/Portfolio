import { createFileRoute } from "@tanstack/react-router";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";
import { portfolioQuery } from "@/lib/portfolio-query";
import { portfolioHead } from "@/lib/portfolio-head";
// Start the home scene download early without making other pages load it.
if (typeof window !== "undefined") void import("@/components/portfolio/TechnologyScene");
export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: ({ loaderData }) => portfolioHead(loaderData?.content),
  component: Index,
});
function Index() {
  return <PortfolioPage />;
}
