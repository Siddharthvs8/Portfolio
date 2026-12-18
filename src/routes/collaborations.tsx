import { createFileRoute } from "@tanstack/react-router";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";
import { portfolioQuery } from "@/lib/portfolio-query";
import { portfolioHead } from "@/lib/portfolio-head";
export const Route = createFileRoute("/collaborations")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: ({ loaderData }) => portfolioHead(loaderData?.content, "Collaborations"),
  component: Page,
});
function Page() {
  return <PortfolioPage section="collaborations" />;
}
