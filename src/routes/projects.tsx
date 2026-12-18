import { createFileRoute } from "@tanstack/react-router";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";
import { portfolioQuery } from "@/lib/portfolio-query";
import { portfolioHead } from "@/lib/portfolio-head";
export const Route = createFileRoute("/projects")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portfolioQuery),
  head: ({ loaderData }) => portfolioHead(loaderData?.content, "Projects"),
  component: Page,
});
function Page() {
  return <PortfolioPage section="projects" />;
}
