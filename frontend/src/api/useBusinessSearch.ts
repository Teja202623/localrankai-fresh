import { useMutation } from "@tanstack/react-query";
import { apiClient } from "./client";

export interface BusinessSearchResult {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phoneNumber?: string;
  websiteUrl?: string;
  latitude?: number;
  longitude?: number;
  // GMB Optimization fields
  rating?: number;
  reviewCount?: number;
  businessType?: string;
  photoCount?: number;
  currentlyOpen?: boolean;
}

interface SearchBusinessesParams {
  query: string;
  location?: string;
}

const searchBusinesses = async (params: SearchBusinessesParams): Promise<BusinessSearchResult[]> => {
  console.log("[searchBusinesses] Called with params:", params);
  try {
    const response = await apiClient.get<{ success: boolean; count: number; results: BusinessSearchResult[] }>(
      "/api/v1/business/search",
      { params: { query: params.query, location: params.location || "Australia" } }
    );
    console.log("[searchBusinesses] Full response:", response.data);
    console.log("[searchBusinesses] Response.data.results:", response.data.results);
    console.log("[searchBusinesses] Results length:", response.data.results?.length);
    return response.data.results;
  } catch (error) {
    console.error("[searchBusinesses] Error calling API:", error);
    throw error;
  }
};

export const useBusinessSearch = () => {
  return useMutation({
    mutationFn: (params: SearchBusinessesParams) => searchBusinesses(params),
  });
};
