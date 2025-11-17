import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";

export type GeoGridItemSummary = {
  title?: string;
  placeId?: string;
  rankAbsolute?: number | null;
  rankGroup?: number | null;
  url?: string;
  lat?: number | null;
  lng?: number | null;
  address?: string;
};

export type GeoGridCell = {
  row: number;
  col: number;
  lat: number;
  lng: number;
  rank: number | null;
  targetFound: boolean;
  topTitle?: string;
  topUrl?: string;
  topRank?: number | null;
  items?: GeoGridItemSummary[];
};

export type GeoGridResponse = {
  tenantId: string;
  keyword: string;
  targetName?: string;
  targetPlaceId?: string;
  gridSize: number;
  radiusKm: number;
  device: string;
  centerLat: number;
  centerLng: number;
  grid: GeoGridCell[];
  createdAt: string;
};

export type GeoGridParams = {
  keyword: string;
  center_lat: number;
  center_lng: number;
  grid_size: number;
  radius_km: number;
  device?: "desktop" | "mobile";
  target_name?: string;
  target_place_id?: string;
};

export const useGeoGrid = (params: GeoGridParams) =>
  useQuery({
    queryKey: ["geo-grid", params],
    queryFn: async () => {
      const { data } = await apiClient.get<GeoGridResponse>("/api/v1/rankings/grid", {
        params,
      });
      return data;
    },
    enabled: false, // Manually triggered by Run Scan button only
    staleTime: 1000 * 60 * 30,
  });
