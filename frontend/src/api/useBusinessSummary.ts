import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";

export type BusinessSummaryPayload = {
  business: {
    name: string;
    placeId?: string;
    address?: string;
    url?: string;
  };
  stats: {
    gridSize: number;
    radiusKm: number;
    totalCells: number;
    appearances: number;
    coveragePct: number;
    bestRank: number | null;
    avgRank: number | null;
  };
  competitors?: Array<{
    name: string;
    bestRank: number | null;
    avgRank: number | null;
    coveragePct: number;
  }>;
};

export type BusinessSummaryResponse = {
  summary: string;
};

export const useBusinessSummary = (payload?: BusinessSummaryPayload) =>
  useQuery({
    queryKey: [
      "business-summary",
      payload?.business?.placeId ?? payload?.business?.name,
      payload?.stats?.bestRank,
      payload?.stats?.avgRank,
      payload?.stats?.coveragePct,
    ],
    queryFn: async () => {
      if (!payload) {
        return null;
      }
      const { data } = await apiClient.post<BusinessSummaryResponse>("/api/v1/insights/business-summary", payload);
      return data;
    },
    enabled: Boolean(payload?.business?.name),
    staleTime: 1000 * 60 * 60,
  });
