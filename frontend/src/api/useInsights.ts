import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";

export type Insight = {
  id: string;
  title: string;
  body: string;
  impact: number;
  evidenceRefs: string[];
  createdAt: string;

  // Conversion-focused fields
  urgency?: 'low' | 'medium' | 'high' | 'critical';
  monetaryImpact?: {
    monthly: number;
    annual: number;
    currency: string;
  };
  actionItems?: Array<{
    title: string;
    effort: string; // e.g., "15 minutes"
    impact: string; // e.g., "15-20% ranking boost"
    order: number;
  }>;
  successRate?: number; // e.g., 73
  successTimeframe?: string; // e.g., "30-45 days"
  psychologicalTrigger?: 'loss_aversion' | 'scarcity' | 'social_proof' | 'urgency' | 'fomo';

  primaryCTA?: {
    text: string;
    action: string;
    urgencySignal?: boolean;
  };
};

export const useInsights = () =>
  useQuery({
    queryKey: ["insights"],
    queryFn: async () => {
      const { data } = await apiClient.get<Insight[]>("/api/v1/insights");
      return data;
    },
    staleTime: 1000 * 60 * 10,
  });

export const useRegenerateInsights = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post("/api/v1/insights/regenerate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
  });
};

export const useRegenerateInsightsFromGeoGrid = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { gridData: any; targetBusinessName: string }) => {
      await apiClient.post("/api/v1/insights/from-geogrid", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["insights"] });
    },
  });
};
