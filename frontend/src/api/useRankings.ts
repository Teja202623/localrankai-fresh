import { useQuery } from "@tanstack/react-query";
import type { RankingQueryParams, RankingRecord } from "../types/rankings";
import { apiClient } from "./client";

const DEFAULT_PARAMS: RankingQueryParams = {
  keyword: import.meta.env.VITE_DEFAULT_KEYWORD ?? "plumber werribee",
  location_code: Number(import.meta.env.VITE_DEFAULT_LOCATION ?? 2840),
  device: (import.meta.env.VITE_DEFAULT_DEVICE ?? "desktop") as RankingQueryParams["device"],
};

const fetchRankings = async (params: RankingQueryParams): Promise<RankingRecord[]> => {
  const response = await apiClient.get<RankingRecord[]>("/api/v1/rankings", { params });
  return response.data;
};

export const useRankings = (params: RankingQueryParams = DEFAULT_PARAMS) => {
  // Disable query if keyword is empty to avoid 400 errors
  const isKeywordEmpty = !params.keyword || params.keyword.trim() === "";

  return useQuery({
    queryKey: ["rankings", params],
    queryFn: () => fetchRankings(params),
    staleTime: 1000 * 60 * 5,
    enabled: !isKeywordEmpty, // Don't fetch if keyword is empty
  });
};
