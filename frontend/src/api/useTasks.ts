import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "./client";

export type Task = {
  id: string;
  title: string;
  description?: string;
  impact: number;
  effort: number;
  priority: number;
  status: "open" | "in_progress" | "done";
  actionUrl?: string | null;
};

export const useTasks = () =>
  useQuery({
    queryKey: ["tasks"],
    queryFn: async () => {
      const { data } = await apiClient.get<Task[]>("/api/v1/tasks");
      return data;
    },
  });

export const useGenerateTasks = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await apiClient.post("/api/v1/tasks/generate", {});
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Task["status"] }) => {
      await apiClient.patch(`/api/v1/tasks/${id}`, { status });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tasks"] }),
  });
};
