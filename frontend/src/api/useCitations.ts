import { useQuery } from "@tanstack/react-query";
import { apiClient } from "./client";

export type CitationRecord = {
  source: string;
  listingUrl?: string;
  name?: string;
  address?: string;
  phone?: string;
  status: "present" | "missing" | "mismatch";
  consistencyPct: number;
  issues: string[];
  duplicate: boolean;
  opportunityScore: number;
  recommendation: string;
};

export type CitationAuditResponse = {
  tenantId: string;
  runAt: string;
  summary: {
    total: number;
    present: number;
    mismatched: number;
    missing: number;
    avgConsistency: number;
  };
  citations: CitationRecord[];
};

export const useCitations = (tenantId: string) =>
  useQuery({
    queryKey: ["citations", tenantId],
    queryFn: async () => {
      const { data } = await apiClient.get<CitationAuditResponse>("/api/v1/citations/audit", {
        params: { tenantId },
      });
      return data;
    },
    staleTime: 1000 * 60 * 60,
  });
