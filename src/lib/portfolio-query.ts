import { queryOptions } from "@tanstack/react-query";
import { getPublicPortfolio } from "./portfolio.functions";
export const portfolioQuery = queryOptions({
  queryKey: ["portfolio"],
  queryFn: () => getPublicPortfolio(),
  staleTime: 30000,
});
