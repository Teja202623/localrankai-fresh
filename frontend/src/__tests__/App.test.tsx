import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "jest-axe";
import App from "../App";

const mockRankings = [
  {
    keyword: "plumber werribee",
    rank: 3,
    url: "https://example.com",
    search_location: 2840,
    device: "desktop",
    date: "2025-11-05",
  },
];

vi.mock("../api/useRankings", () => ({
  useRankings: () => ({
    data: mockRankings,
    isLoading: false,
    isError: false,
  }),
}));

vi.mock("../api/useInsights", () => ({
  useInsights: () => ({
    data: [
      { id: "1", title: "Insight", body: "Do work", impact: 4, evidenceRefs: [], createdAt: "2025-11-05" },
    ],
    isLoading: false,
  }),
  useRegenerateInsights: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock("../api/useTasks", () => ({
  useTasks: () => ({ data: [], isLoading: false }),
  useGenerateTasks: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useUpdateTaskStatus: () => ({ mutateAsync: vi.fn() }),
}));

describe("App dashboard", () => {
  it("renders dashboard heading and KPI", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getAllByText(/plumber werribee/i).length).toBeGreaterThan(0);
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<App />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
