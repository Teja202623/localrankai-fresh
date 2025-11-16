import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";

export type ReviewEntry = {
  reviewer: string;
  rating: number;
  comment: string;
  source: string;
  publishedAt: string;
};

export type ReviewsResponse = {
  tenantId: string;
  ratingAvg: number;
  reviewCount: number;
  reviews: ReviewEntry[];
  sandbox: boolean;
  fetchedAt: string;
};

export type ReviewCampaignPayload = {
  channel: "sms" | "email";
  subject?: string;
  message: string;
  sandbox?: boolean;
  recipients: Array<{
    name: string;
    email?: string;
    phone?: string;
    consent: boolean;
  }>;
};

export const useReviews = (tenantId: string) =>
  useQuery({
    queryKey: ["reviews", tenantId],
    queryFn: async () => {
      const { data } = await apiClient.get<ReviewsResponse>("/api/v1/reviews", {
        params: { tenantId },
      });
      return data;
    },
    staleTime: 1000 * 60 * 15,
  });

export const useReviewCampaign = (tenantId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ReviewCampaignPayload) => {
      const { data } = await apiClient.post<{ campaignId: string; queued: number; sandbox: boolean }>(
        "/api/v1/reviews/campaign",
        payload,
        { params: { tenantId } },
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", tenantId] });
    },
  });
};
