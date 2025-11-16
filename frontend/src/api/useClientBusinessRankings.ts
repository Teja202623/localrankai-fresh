import { useQuery } from "@tanstack/react-query";
import type { GeoGridResponse } from "./useGeoGrid";
import { apiClient } from "./client";

export interface ClientBusinessRankings {
  bestRank: number | null;
  avgRank: number | null;
  appearances: number;
  gridHealth: number;
  top3Count: number;
}

export interface ClientBusinessRankingsParams {
  keyword: string;
  center_lat: number;
  center_lng: number;
  grid_size: number;
  radius_km: number;
  device?: "desktop" | "mobile";
  target_place_id: string;
}

/**
 * Calculate rankings metrics from grid response data
 * Uses the pre-calculated cell.rank and cell.targetFound values from the backend
 */
const calculateRankingsFromGridResponse = (
  gridResponse: GeoGridResponse
): ClientBusinessRankings => {
  let bestRank: number | null = null;
  let rankSum = 0;
  let rankCount = 0;
  let appearances = 0;
  let top3Count = 0;

  // Iterate through grid cells using the backend's pre-calculated values
  gridResponse.grid.forEach((cell) => {
    // Check if target was found in this cell
    if (cell.targetFound && cell.rank !== null) {
      appearances += 1;
      bestRank = bestRank === null ? cell.rank : Math.min(bestRank, cell.rank);
      rankSum += cell.rank;
      rankCount += 1;
      if (cell.rank <= 3) top3Count += 1;
    }
  });

  const avgRank = rankCount > 0 ? Math.round((rankSum / rankCount) * 10) / 10 : null;
  const totalCells = gridResponse.grid.length;
  const gridHealth = totalCells > 0 ? Math.round((top3Count / totalCells) * 100) : 0;

  return {
    bestRank,
    avgRank,
    appearances,
    gridHealth,
    top3Count,
  };
};

/**
 * Fetch rankings for the client's business using the geo grid endpoint
 * This makes a single API call and extracts the client's ranking metrics from the grid data
 */
const fetchClientBusinessRankings = async (
  params: ClientBusinessRankingsParams
): Promise<ClientBusinessRankings> => {
  console.log("[useClientBusinessRankings] Fetching with params:", params);

  const response = await apiClient.get<GeoGridResponse>("/api/v1/rankings/grid", {
    params: {
      keyword: params.keyword,
      center_lat: params.center_lat,
      center_lng: params.center_lng,
      grid_size: params.grid_size,
      radius_km: params.radius_km,
      device: params.device ?? "desktop",
      target_place_id: params.target_place_id,
    },
  });

  console.log("[useClientBusinessRankings] API Response:", response.data);

  const rankings = calculateRankingsFromGridResponse(response.data);

  console.log("[useClientBusinessRankings] Calculated rankings:", rankings);

  return rankings;
};

export const useClientBusinessRankings = (
  params: ClientBusinessRankingsParams | null
) => {
  // Disable query if params are missing or keyword is empty to avoid 400 errors
  const isKeywordEmpty = !params?.keyword || params.keyword.trim() === "";
  const isEnabled = !!params && !isKeywordEmpty;

  return useQuery({
    queryKey: ["clientBusinessRankings", params],
    queryFn: () => {
      if (!params) throw new Error("Missing parameters");
      return fetchClientBusinessRankings(params);
    },
    enabled: isEnabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
