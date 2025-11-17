import { useEffect, useMemo, useState, useRef, type Dispatch, type SetStateAction } from "react";
import { MapContainer, TileLayer, Marker, Tooltip } from "react-leaflet";
import { useMap } from "react-leaflet/hooks";
import L, { type LatLngBoundsExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";
import { useRankings } from "./api/useRankings";
import type { RankingQueryParams, RankingRecord } from "./types/rankings";
import { useInsights, useRegenerateInsights, useRegenerateInsightsFromGeoGrid } from "./api/useInsights";
import { useGenerateTasks, useTasks, useUpdateTaskStatus } from "./api/useTasks";
import type { Insight } from "./api/useInsights";
import type { Task as SmartTask } from "./api/useTasks";
import { useCitations, type CitationRecord, type CitationAuditResponse } from "./api/useCitations";
import { useReviews, useReviewCampaign, type ReviewsResponse } from "./api/useReviews";
import { useGeoGrid, type GeoGridResponse, type GeoGridCell, type GeoGridItemSummary } from "./api/useGeoGrid";
import { useBusinessSummary, type BusinessSummaryPayload } from "./api/useBusinessSummary";
import { useBusinessSearch, type BusinessSearchResult } from "./api/useBusinessSearch";
import { useClientBusinessRankings, type ClientBusinessRankingsParams } from "./api/useClientBusinessRankings";
import { InsightsPanel } from "./components/InsightsPanel";
import { GMBHealthScore } from "./components/GMBHealthScore";
import { YourRankingsCard } from "./components/YourRankingsCard";
import { CRMTab } from "./components/CRMTab";

const DEFAULT_KEYWORD = import.meta.env.VITE_DEFAULT_KEYWORD ?? "";
const DEFAULT_LOCATION = Number(import.meta.env.VITE_DEFAULT_LOCATION ?? 2840);
const DEFAULT_DEVICE = (import.meta.env.VITE_DEFAULT_DEVICE ?? "desktop") as RankingQueryParams["device"];

const DEFAULT_QUERY: RankingQueryParams = {
  keyword: DEFAULT_KEYWORD,
  location_code: DEFAULT_LOCATION,
  device: DEFAULT_DEVICE,
};

const DEFAULT_TENANT_ID = import.meta.env.VITE_DEFAULT_TENANT_ID ?? "demo-tenant";
const DEFAULT_CENTER_LAT = Number(import.meta.env.VITE_DEFAULT_LAT ?? -37.905);
const DEFAULT_CENTER_LNG = Number(import.meta.env.VITE_DEFAULT_LNG ?? 144.661);
const DEFAULT_GRID_SIZE = Number(import.meta.env.VITE_DEFAULT_GRID_SIZE ?? 5);
const DEFAULT_RADIUS_KM = Number(import.meta.env.VITE_DEFAULT_RADIUS_KM ?? 10);

const GEO_TARGETS = [
  { label: "After Hours Plumbing Melbourne Pty Ltd", value: "After Hours Plumbing Melbourne Pty Ltd", placeId: "ChIJG_C86EeF1moR2P33-5uSuNU" },
  { label: "Reece Plumbing Werribee", value: "Reece Plumbing Werribee", placeId: "ChIJ-f7ODJSF1moROVDCz8fgrFc" },
  { label: "Service Today Plumber Hoppers Crossing", value: "Service Today Plumber Hoppers Crossing", placeId: "ChIJLUO15sEioSoRZodyIGVCB_Y" },
  { label: "Bohannon's Plumbing", value: "Bohannon's Plumbing", placeId: "ChIJe1Fh5gN-skMRQV48qpcgAHg" },
  { label: "JWL Plumbing", value: "JWL Plumbing", placeId: "ChIJhYMyvDNlJgkRcbWIJIZQzz8" },
];
const DEFAULT_TARGET = GEO_TARGETS[0] ?? { value: "", placeId: "" };
const DEFAULT_TARGET_NAME = import.meta.env.VITE_DEFAULT_TARGET_NAME ?? "";
const DEFAULT_TARGET_PLACE_ID = import.meta.env.VITE_DEFAULT_TARGET_PLACE_ID ?? "";

const NAV_LINKS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "keywords", label: "Keywords" },
  { id: "insights", label: "Insights" },
  { id: "geo-grid", label: "Geo Grid" },
  { id: "citations", label: "Citations" },
  { id: "reviews", label: "Reviews" },
  { id: "tasks", label: "Tasks" },
  { id: "crm", label: "CRM" },
  { id: "content-management", label: "Content Management" },
  { id: "reports", label: "Reports" },
  { id: "settings", label: "Settings" },
];

const WATCHLIST = [
  {
    title: "Map Pack drop — Werribee",
    detail: "Dropped from #4 to #7 for 'plumber werribee'",
    badge: { label: "Critical", color: "bg-red-50 text-red-700 border-red-200" },
    meta: "Needs action in 12h",
  },
  {
    title: "Citation mismatch — TrueLocal",
    detail: "Address still shows old postcode (3030).",
    badge: { label: "High", color: "bg-amber-50 text-amber-700 border-amber-200" },
    meta: "Flagged 2h ago",
  },
  {
    title: "Review velocity dip",
    detail: "Only 2 reviews logged this week. Avg target is 5.",
    badge: { label: "Medium", color: "bg-brand-light text-brand-hover border-brand-border" },
    meta: "Check automations",
  },
];

const TIMELINE = [
  { title: "GBP post published", time: "Today • 09:42", detail: "New promotion for blocked drains." },
  { title: "DataForSEO sync", time: "Yesterday • 22:00", detail: "25×25 grid ran successfully." },
  { title: "Citations refresh", time: "Yesterday • 16:05", detail: "42 directories synced." },
  { title: "Alert acknowledged", time: "Yesterday • 12:18", detail: "Duplicate listing flagged on Hotfrog." },
];

const TEAM_TASKS = [
  { title: "Update service hours on all directories", owner: "Ava", due: "Due in 2d", status: "In progress" },
  { title: "Publish case study landing page", owner: "Marcus", due: "Due in 4d", status: "Blocked" },
  { title: "Automate review request SMS", owner: "Ivy", due: "Due in 6d", status: "Next" },
];

const FALLBACK_CITATIONS: CitationRecord[] = [
  {
    source: "Yellow Pages AU",
    listingUrl: "/royal-plumbing",
    name: "Royal Plumbing Co.",
    address: "12 Riverside Ave, Werribee VIC 3030",
    phone: "+61 400 123 456",
    status: "present",
    consistencyPct: 100,
    issues: [],
    duplicate: false,
    opportunityScore: 0.81,
    recommendation: "Monitor Yellow Pages AU for updates.",
  },
  {
    source: "TrueLocal",
    listingUrl: "/royal-plumbing-werribee",
    name: "Royal Plumbing Werribee",
    address: "12 Riverside Ave, Werribee VIC 3029",
    phone: "+61 400 123 456",
    status: "mismatch",
    consistencyPct: 67,
    issues: ["Address mismatch"],
    duplicate: false,
    opportunityScore: 0.76,
    recommendation: "Fix address mismatch on TrueLocal.",
  },
  {
    source: "Hotfrog AU",
    listingUrl: "/royal-plumbing-melbourne",
    name: "Royal Plumbing Melbourne",
    address: "12 Riverside Ave, Werribee VIC 3030",
    phone: "+61 400 555 100",
    status: "mismatch",
    consistencyPct: 67,
    issues: ["Phone mismatch"],
    duplicate: true,
    opportunityScore: 0.58,
    recommendation: "Resolve duplicate listing and fix phone.",
  },
  {
    source: "AussieWeb",
    listingUrl: undefined,
    name: undefined,
    address: undefined,
    phone: undefined,
    status: "missing",
    consistencyPct: 0,
    issues: ["Listing not found"],
    duplicate: false,
    opportunityScore: 0.64,
    recommendation: "Create listing on AussieWeb.",
  },
];

const FALLBACK_REVIEWS: ReviewsResponse = {
  tenantId: DEFAULT_TENANT_ID,
  ratingAvg: 4.6,
  reviewCount: 184,
  reviews: [
    {
      reviewer: "Nina Patel",
      rating: 5,
      comment: "Royal Plumbing arrived within 30 minutes and cleared the drain immediately.",
      source: "GBP",
      publishedAt: "2025-11-05T08:12:00.000Z",
    },
    {
      reviewer: "Dylan Harper",
      rating: 4,
      comment: "Great install on the hot water system. Would have loved a slightly cleaner worksite.",
      source: "GBP",
      publishedAt: "2025-11-03T04:45:00.000Z",
    },
    {
      reviewer: "Amelia Kaur",
      rating: 5,
      comment: "Transparent pricing and friendly team. Highly recommend for emergency jobs.",
      source: "GBP",
      publishedAt: "2025-11-01T22:30:00.000Z",
    },
  ],
  sandbox: true,
  fetchedAt: new Date().toISOString(),
};

const FALLBACK_RANKINGS: RankingRecord[] = [
  { keyword: DEFAULT_KEYWORD, rank: 12, url: "https://royalplumbing.example", search_location: DEFAULT_LOCATION, device: DEFAULT_DEVICE, date: "2025-11-05" },
  { keyword: "blocked drain melbourne", rank: 18, url: "https://royalplumbing.example/blocked", search_location: 2840, device: "desktop", date: "2025-11-05" },
  { keyword: "hot water repairs", rank: 22, url: "https://royalplumbing.example/hot-water", search_location: 2840, device: "desktop", date: "2025-11-05" },
  { keyword: "emergency plumber melton", rank: 28, url: "https://royalplumbing.example/emergency", search_location: 2840, device: "desktop", date: "2025-11-05" },
];

const keywordTrend = [
  { label: "Top 3", value: 6 },
  { label: "4-10", value: 11 },
  { label: "11-20", value: 5 },
  { label: "21-50", value: 8 },
];

const computeStats = (rows: RankingRecord[]) => {
  if (!rows.length) {
    return {
      avgRank: 0,
      visibility: 0,
      reviewCount: 0,
      directoriesSynced: 0,
      bestRank: 0,
      topThreeShare: 0,
    };
  }

  const total = rows.length;
  const sumRank = rows.reduce((sum, row) => sum + row.rank, 0);
  const avgRank = Number((sumRank / total).toFixed(1));
  const bestRank = Math.min(...rows.map((row) => row.rank));
  const topTenShare = Math.round((rows.filter((row) => row.rank <= 10).length / total) * 100);
  const topThreeShare = Math.round((rows.filter((row) => row.rank <= 3).length / total) * 100);

  return {
    avgRank,
    visibility: topTenShare,
    reviewCount: 18,
    directoriesSynced: 42,
    bestRank,
    topThreeShare,
  };
};

const KeywordRow = ({ row }: { row: RankingRecord }) => (
  <tr className="hover:bg-brand-light/60">
    <td className="p-3 border-b border-brand-border capitalize">{row.keyword}</td>
    <td className="p-3 border-b border-brand-border">{row.rank.toFixed(1)}</td>
    <td className="p-3 border-b border-brand-border">{row.rank}</td>
    <td className="p-3 border-b border-brand-border">25×25</td>
    <td className="p-3 border-b border-brand-border">{row.rank <= 10 ? "68%" : "34%"}</td>
    <td className={`p-3 border-b border-brand-border ${row.rank <= 10 ? "text-green-700" : "text-red-700"}`}>
      {row.rank <= 10 ? "+2" : "−2"}
    </td>
    <td className="p-3 border-b border-brand-border">{row.date}</td>
  </tr>
);

function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [query, setQuery] = useState<RankingQueryParams>(DEFAULT_QUERY);
  const { data, isLoading, isError } = useRankings(query);
  const { data: insights = [], isLoading: insightsLoading } = useInsights();
  const { mutateAsync: regenerateInsights, isPending: regenerating } = useRegenerateInsights();
  const { mutateAsync: regenerateInsightsFromGeoGrid, isPending: regeneratingGeoGrid } = useRegenerateInsightsFromGeoGrid();
  const { data: tasksData = [], isLoading: tasksLoading } = useTasks();
  const { mutateAsync: generateTasks, isPending: generatingTasks } = useGenerateTasks();
  const { mutateAsync: updateTaskStatus } = useUpdateTaskStatus();
  const { data: citationAudit, isLoading: citationsLoading, isRefetching: citationsRefreshing, refetch: refetchCitations } = useCitations(DEFAULT_TENANT_ID);
  const { data: reviewsData, isLoading: reviewsLoading, refetch: refetchReviews } = useReviews(DEFAULT_TENANT_ID);
  const { mutateAsync: sendReviewCampaign, isPending: campaignPending } = useReviewCampaign(DEFAULT_TENANT_ID);
  const [gridParams, setGridParams] = useState({
    keyword: DEFAULT_QUERY.keyword,
    center_lat: DEFAULT_CENTER_LAT,
    center_lng: DEFAULT_CENTER_LNG,
    grid_size: DEFAULT_GRID_SIZE,
    radius_km: DEFAULT_RADIUS_KM,
    device: DEFAULT_DEVICE,
    target_name: DEFAULT_TARGET_NAME,
    target_place_id: DEFAULT_TARGET_PLACE_ID,
  });
  const [shouldRefetch, setShouldRefetch] = useState(false);
  const {
    data: geoGridData,
    isLoading: geoGridLoading,
    isFetching: geoGridFetching,
    refetch: refetchGeoGrid,
  } = useGeoGrid(gridParams);

  // Trigger refetch when shouldRefetch flag changes (after gridParams are updated)
  useEffect(() => {
    if (shouldRefetch) {
      console.log("[App.tsx useEffect] Refetching after gridParams update with keyword:", gridParams.keyword);
      refetchGeoGrid();
      setShouldRefetch(false);
    }
  }, [shouldRefetch, gridParams.keyword, refetchGeoGrid]);

  // Monitor geoGridData updates
  useEffect(() => {
    console.log("[App.tsx] geoGridData updated from hook:", {
      gridCount: geoGridData?.grid?.length ?? 0,
      gridSize: geoGridData?.gridSize,
      keyword: geoGridData?.keyword,
      isLoading: geoGridLoading,
      isFetching: geoGridFetching,
      geoGridDataExists: !!geoGridData,
      fullData: geoGridData,
    });
  }, [geoGridData, geoGridLoading, geoGridFetching]);

  // Debug: Log when passing to GeoGridTab
  useEffect(() => {
    if (activeTab === "geo-grid") {
      console.log("[App.tsx] About to render GeoGridTab with:", {
        dataExists: !!geoGridData,
        gridCount: geoGridData?.grid?.length ?? 0,
        dataValue: geoGridData,
      });
    }
  }, [geoGridData, activeTab]);

  const [campaignMessage, setCampaignMessage] = useState<string | null>(null);
  const [selectedBusiness, setSelectedBusiness] = useState<BusinessSearchResult | null>(null);
  const rankings = data && data.length ? data : FALLBACK_RANKINGS;
  const citationRows = citationAudit?.citations ?? FALLBACK_CITATIONS;
  const citationSummary = citationAudit?.summary;
  const citationRunAt = citationAudit?.runAt;
  const reviews = reviewsData ?? FALLBACK_REVIEWS;

  const stats = useMemo(() => computeStats(rankings), [rankings]);

  const handleSendReviewCampaign = async () => {
    try {
      const result = await sendReviewCampaign({
        channel: "sms",
        message: "Thanks for choosing Royal Plumbing! Mind leaving us a quick review? https://g.page/r/royal-plumbing/review",
        sandbox: true,
        recipients: [
          { name: "Nina Patel", phone: "+61 400 987 654", consent: true },
          { name: "Dylan Harper", phone: "+61 400 765 432", consent: true },
        ],
      });
      setCampaignMessage(`Queued ${result.queued} invites (${result.sandbox ? "sandbox" : "live"})`);
    } catch (error) {
      console.error(error);
      setCampaignMessage("Failed to queue campaign. Please retry.");
    }
  };

  const dismissCampaignMessage = () => setCampaignMessage(null);

  const handleInsightCTAClick = (action: string, _insightTitle: string) => {
    // Route to appropriate page based on action
    switch (action) {
      case 'create-optimization-plan':
        // TODO: Navigate to optimization plan creation page
        break;
      case 'view-ranking-analysis':
        // TODO: Navigate to ranking analysis page
        break;
      case 'view-competitor-analysis':
        // TODO: Navigate to competitor analysis page
        break;
      case 'claim-territory':
      case 'defend-position':
      case 'expand-dominance':
        // These are handled by geography-specific insights
        break;
      case 'view-opportunity-map':
        // TODO: Navigate to opportunity map
        break;
    }
  };

  const handleRegenerateInsightsFromGeoGrid = async () => {
    if (!geoGridData) {
      return;
    }
    try {
      await regenerateInsightsFromGeoGrid({
        gridData: geoGridData,
        targetBusinessName: gridParams.target_name,
      });
    } catch (error) {
      console.error('Error regenerating insights from geo-grid:', error);
    }
  };

  return (
    <div className="layout text-brand-text font-inter">
      <aside className="sidebar">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-5 h-5 rounded-md bg-gradient-to-br from-[#7CC2F1] to-[#2C6ECB]" />
          <div className="text-[#1F5197] font-bold tracking-tight">LocalRankAI</div>
        </div>
        <div className="text-xs uppercase tracking-wide text-p-muted mb-2">Main</div>
        <nav className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <button
              type="button"
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`nav-link text-left flex items-center gap-3 px-3 py-2 rounded-md text-sm hover:bg-white hover:border hover:border-brand-border ${
                activeTab === link.id ? "active" : ""
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-brand-border" />
              {link.label}
              {link.id === "dashboard" && (
                <span className="ml-auto text-[11px] border border-brand-border bg-brand-light rounded-full px-2 py-0.5 text-[#1F5197]">
                  Live
                </span>
              )}
            </button>
          ))}
        </nav>
      </aside>

      <header className="topbar flex items-center justify-between px-6 h-[var(--topbar-h)] shadow-subtle">
        <div className="flex items-center gap-3">
          <div className="w-5 h-5 rounded-md bg-gradient-to-br from-[#7CC2F1] to-[#2C6ECB]" />
          <div className="text-[#1F5197] font-bold">LocalRankAI</div>
        </div>
        <div className="flex items-center gap-4 text-p-muted">
          <label className="sr-only" htmlFor="keyword-search">
            Search keyword
          </label>
          <input
            id="keyword-search"
            className="border border-brand-border rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
            placeholder="Search keyword…"
            value={query.keyword}
            onChange={(event) => setQuery((prev) => ({ ...prev, keyword: event.target.value }))}
          />
          <label className="sr-only" htmlFor="device-select">
            Device
          </label>
          <select
            id="device-select"
            aria-label="Device"
            className="border border-brand-border rounded-md px-2 py-1 text-sm"
            value={query.device}
            onChange={(event) => setQuery((prev) => ({ ...prev, device: event.target.value as RankingQueryParams["device"] }))}
          >
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
          </select>
          <div className="w-7 h-7 rounded-full bg-[#DCEFFD] border border-brand-border" />
        </div>
      </header>

      <main className="main relative">
        <DashboardTab
          isActive={activeTab === "dashboard"}
          stats={stats}
          rankings={rankings}
          watchlist={WATCHLIST}
          timeline={TIMELINE}
          tasks={TEAM_TASKS}
          keywordTrend={keywordTrend}
          isLoading={isLoading}
          isError={isError}
          selectedBusiness={selectedBusiness}
        />
        <KeywordsTab isActive={activeTab === "keywords"} rankings={rankings} isLoading={isLoading} />
        <InsightsTab
          isActive={activeTab === "insights"}
          insights={insights}
          isLoading={insightsLoading}
          onRegenerate={regenerateInsights}
          regenerating={regenerating}
          onCTAClick={handleInsightCTAClick}
        />
        <GeoGridTab
          isActive={activeTab === "geo-grid"}
          data={geoGridData}
          isLoading={geoGridLoading}
          isRefreshing={geoGridFetching}
          params={gridParams}
          onParamsChange={setGridParams}
          onRefresh={(tempKeywordValue?: string) => {
            // When Run Scan is clicked, sync the temporary keyword to grid params
            // This prevents auto-triggering DataForSEO API on every keystroke
            if (tempKeywordValue !== undefined) {
              console.log("[App.tsx onRefresh] Updating params with keyword:", tempKeywordValue);
              setGridParams(prev => ({
                ...prev,
                keyword: tempKeywordValue
              }));
              // Signal that we should refetch after state update
              setShouldRefetch(true);
            } else {
              // Just refetch with current params if no keyword value provided
              console.log("[App.tsx onRefresh] Refetching without keyword update");
              refetchGeoGrid();
            }
          }}
          insights={insights}
          insightsLoading={insightsLoading}
          onRegenerateInsights={handleRegenerateInsightsFromGeoGrid}
          regeneratingInsights={regeneratingGeoGrid}
          onCTAClick={handleInsightCTAClick}
          selectedBusiness={selectedBusiness}
          setSelectedBusiness={setSelectedBusiness}
        />
        <CitationsTab
          isActive={activeTab === "citations"}
          rows={citationRows}
          summary={citationSummary}
          runAt={citationRunAt}
          isLoading={citationsLoading}
          refreshing={citationsRefreshing}
          onRefresh={() => refetchCitations()}
        />
        <ReviewsTab
          isActive={activeTab === "reviews"}
          data={reviews}
          isLoading={reviewsLoading}
          sending={campaignPending}
          onRefresh={() => refetchReviews()}
          onSendCampaign={handleSendReviewCampaign}
          campaignMessage={campaignMessage}
          onDismissMessage={dismissCampaignMessage}
        />
        <TasksTab
          isActive={activeTab === "tasks"}
          tasks={tasksData}
          isLoading={tasksLoading}
          onGenerate={generateTasks}
          generating={generatingTasks}
          onUpdateStatus={(id, status) => updateTaskStatus({ id, status })}
        />
        <CRMTab isActive={activeTab === "crm"} />
        <SimplePlaceholder id="content-management" title="Content Management" activeId={activeTab} />
        <SimplePlaceholder id="reports" title="Reports" activeId={activeTab} />
        <SimplePlaceholder id="settings" title="Settings" activeId={activeTab} />
      </main>
    </div>
  );
}

interface DashboardProps {
  isActive: boolean;
  stats: ReturnType<typeof computeStats>;
  rankings: RankingRecord[];
  watchlist: typeof WATCHLIST;
  timeline: typeof TIMELINE;
  tasks: typeof TEAM_TASKS;
  keywordTrend: typeof keywordTrend;
  isLoading: boolean;
  isError: boolean;
  selectedBusiness: BusinessSearchResult | null;
}

const DashboardTab = ({
  isActive,
  stats,
  rankings,
  watchlist,
  timeline,
  tasks,
  keywordTrend,
  isLoading,
  isError,
  selectedBusiness,
}: DashboardProps) => {
  return (
    <section id="dashboard" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-p-muted">Live keyword + ranking intelligence</p>
        </div>
        <button className="btn btn-primary">New Project</button>
      </div>

      <div className="grid gap-6 lg:grid-cols-4 stagger">
        <KpiCard label="Average Rank" value={stats.avgRank ? `${stats.avgRank}` : (isLoading ? "—" : "0")} helper="+1.2" />
        <KpiCard label="Visibility" value={`${stats.visibility}%`} helper="+4%" />
        <KpiCard label="Reviews (30d)" value={`${stats.reviewCount}`} helper="+5" />
        <KpiCard label="Directories Synced" value={`${stats.directoriesSynced} / 50`} helper="+2" />
      </div>

      {selectedBusiness && (
        <div className="grid gap-6 lg:grid-cols-[2fr,1fr] stagger">
          <GMBHealthScore business={selectedBusiness} isLoading={isLoading} />
          <YourRankingsCard
            targetName={selectedBusiness.name}
            keyword={DEFAULT_QUERY.keyword}
            gridHealth={75}
            bestRank={stats.bestRank || null}
            avgRank={stats.avgRank || null}
            appearances={15}
            totalCells={625}
            top3Count={12}
            isLoading={isLoading}
          />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr] stagger">
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="font-semibold">GeoGrid — “{DEFAULT_QUERY.keyword}”</div>
            <span className="text-[11px] border border-brand-border bg-brand-light rounded-full px-2 py-0.5 text-[#1F5197]">
              Compare: Last 7d vs Prev 7d
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <label className="flex items-center gap-2">
              Grid size
              <select className="border border-brand-border rounded-md px-2 py-1" defaultValue="25x25">
                <option value="9x9">9×9</option>
                <option value="25x25">25×25</option>
                <option value="49x49">49×49</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              Radius (km)
              <input type="range" min="1" max="50" defaultValue="10" className="accent-brand-primary" />
              <span className="text-[11px] border border-brand-border rounded-full px-2 py-0.5 text-p-muted">10km</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" defaultChecked className="accent-brand-primary" /> Competitor overlay
            </label>
            <label className="flex items-center gap-2">
              Compare date
              <select className="border border-brand-border rounded-md px-2 py-1">
                <option>This week</option>
                <option>Last week</option>
                <option>30 days ago</option>
              </select>
            </label>
            <button className="btn btn-ghost">Run grid</button>
          </div>
          <div className="h-80 rounded-lg border border-dashed border-brand-border grid place-items-center text-p-muted text-sm bg-white">
            <div className="w-3/4">
              <div className="h-32 rounded bg-gradient-to-r from-[#DCEFFD] to-[#EBF5FA]" />
              <div className="mt-3 text-center text-xs text-p-muted">Map / Heat Grid Placeholder</div>
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <div className="font-semibold">Predictive What-If</div>
          <div className="space-y-3 text-sm">
            <label className="block">
              <span className="text-p-muted">Action</span>
              <select className="mt-1 border border-brand-border rounded-md px-2 py-2 w-full">
                <option>Fix citation mismatch (TrueLocal)</option>
                <option>Add GBP secondary category</option>
                <option>Increase review rate to 8/mo</option>
              </select>
            </label>
            <label className="block">
              <span className="text-p-muted">Projected uplift</span>
              <div className="flex items-center gap-2 mt-1">
                <div className="text-2xl font-semibold text-brand-primary">+3.2</div>
                <span className="text-xs border border-green-200 bg-green-50 text-green-800 rounded-full px-2 py-0.5">
                  In 14 days
                </span>
              </div>
            </label>
            <div className="border border-brand-border rounded-lg p-3 text-xs text-p-muted">
              Model confidence <strong className="text-brand-primary">82%</strong>. Applies to keywords tagged “Drain”.
            </div>
            <button className="btn btn-primary w-full">Schedule action</button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">Opportunity Watchlist</h2>
            <button className="btn btn-ghost text-sm">Create alert</button>
          </div>
          <div className="space-y-3">
            {watchlist.map((item) => (
              <div key={item.title} className="border border-brand-border rounded-lg p-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="font-semibold">{item.title}</div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full border ${item.badge.color}`}>{item.badge.label}</span>
                </div>
                <p className="text-sm text-p-muted mt-1">{item.detail}</p>
                <p className="text-xs text-p-muted mt-1">{item.meta}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">Monitoring timeline</h2>
            <button className="btn btn-ghost text-sm">Filter</button>
          </div>
          <div className="space-y-3">
            {timeline.map((entry) => (
              <div key={entry.title} className="border border-brand-border rounded-lg p-3">
                <div className="text-sm font-semibold">{entry.title}</div>
                <p className="text-xs text-p-muted">{entry.time}</p>
                <p className="text-sm text-p-muted mt-1">{entry.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-base">Keywords snapshot</h2>
              <p className="text-sm text-p-muted">Latest pull from DataForSEO</p>
            </div>
            <button className="btn btn-ghost text-sm">Export CSV</button>
          </div>
          {isError ? (
            <div className="text-red-600 text-sm">Unable to load rankings right now.</div>
          ) : (
            <div className="table-scroll">
              <table className="w-full text-sm">
                <thead className="bg-brand-light text-[#1F5197]">
                  <tr>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Keyword</th>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Rank</th>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Best</th>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Grid</th>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Visibility</th>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Δ</th>
                    <th className="text-left font-semibold p-3 border-b border-brand-border">Last Run</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading && (
                    <tr>
                      <td colSpan={7} className="p-4 text-center text-p-muted">
                        Loading latest rankings…
                      </td>
                    </tr>
                  )}
                  {!isLoading && rankings.map((row) => <KeywordRow key={`${row.keyword}-${row.date}-${row.device}`} row={row} />)}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-base">Team tasks</h2>
            <button className="btn btn-ghost text-sm">New task</button>
          </div>
          <div className="space-y-3">
            {tasks.map((task) => (
              <div key={task.title} className="border border-brand-border rounded-lg p-3">
                <div className="flex items-center justify-between text-sm">
                  <div className="font-semibold">{task.title}</div>
                  <span className="text-xs text-p-muted">{task.due}</span>
                </div>
                <p className="text-xs text-p-muted">Owner: {task.owner}</p>
                <p className="text-xs text-p-muted">Status: {task.status}</p>
              </div>
            ))}
          </div>
          <div className="text-xs text-p-muted">Need automations? Hook into Zapier or Make.</div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-base">Rank distribution</h2>
          <span className="text-xs border border-brand-border bg-brand-light rounded-full px-2 py-0.5 text-[#1F5197]">
            Last sync: 2h ago
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          {keywordTrend.map((bucket) => (
            <div key={bucket.label} className="border border-brand-border rounded-lg p-3">
              <div className="text-sm text-p-muted">{bucket.label}</div>
              <div className="text-3xl font-semibold text-brand-primary">{bucket.value}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const KeywordsTab = ({
  isActive,
  rankings,
  isLoading,
}: {
  isActive: boolean;
  rankings: RankingRecord[];
  isLoading: boolean;
}) => (
  <section id="keywords" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">Keywords</h2>
      <div className="flex gap-2">
        <button className="btn btn-ghost">Import CSV</button>
        <button className="btn btn-primary">Add Keyword</button>
      </div>
    </div>
    <div className="card p-6">
      <div className="flex flex-wrap gap-2 mb-4 text-sm">
        <select aria-label="City filter" className="border border-brand-border rounded-md px-2 py-2">
          <option>City: All</option>
          <option>Werribee</option>
          <option>Melton</option>
        </select>
        <select aria-label="Engine filter" className="border border-brand-border rounded-md px-2 py-2">
          <option>Engine: Google</option>
          <option>Bing</option>
        </select>
        <select aria-label="Grid filter" className="border border-brand-border rounded-md px-2 py-2">
          <option>Grid: 7×7</option>
          <option>9×9</option>
          <option>25×25</option>
        </select>
        <input className="border border-brand-border rounded-md px-3 py-2" placeholder="Tag: Plumbing" />
        <button className="btn btn-ghost">Reset</button>
        <button className="btn btn-primary">Apply</button>
      </div>
      <div className="overflow-hidden rounded-lg border border-brand-border">
        <table className="w-full text-sm">
          <thead className="bg-brand-light text-[#1F5197]">
            <tr>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Keyword</th>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Avg Rank</th>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Best Rank</th>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Grid</th>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Visibility</th>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Δ</th>
              <th className="text-left font-semibold p-3 border-b border-brand-border">Last Run</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="p-4 text-center text-p-muted">
                  Loading keywords…
                </td>
              </tr>
            )}
            {!isLoading &&
              rankings.map((row) => (
                <tr key={`kw-${row.keyword}-${row.date}`} className="hover:bg-brand-light/60">
                  <td className="p-3 border-b border-brand-border capitalize">{row.keyword}</td>
                  <td className="p-3 border-b border-brand-border">{row.rank.toFixed(1)}</td>
                  <td className="p-3 border-b border-brand-border">{row.rank}</td>
                  <td className="p-3 border-b border-brand-border">7×7</td>
                  <td className="p-3 border-b border-brand-border">{row.rank <= 10 ? "68%" : "32%"}</td>
                  <td className={`p-3 border-b border-brand-border ${row.rank <= 10 ? "text-green-700" : "text-red-700"}`}>
                    {row.rank <= 10 ? "+3" : "−2"}
                  </td>
                  <td className="p-3 border-b border-brand-border">{row.date}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  </section>
);

const InsightsTab = ({
  isActive,
  insights,
  isLoading,
  regenerating,
  onRegenerate,
  onCTAClick,
}: {
  isActive: boolean;
  insights: Insight[];
  isLoading: boolean;
  regenerating: boolean;
  onRegenerate: () => Promise<unknown>;
  onCTAClick?: (action: string, insightTitle: string) => void;
}) => (
  <section id="insights" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">Key Insights & Opportunities</h2>
      <button className="btn btn-primary" onClick={onRegenerate} disabled={regenerating}>
        {regenerating ? "Generating..." : "Regenerate"}
      </button>
    </div>
    <InsightsPanel insights={insights} isLoading={isLoading} onCTAClick={onCTAClick} />
  </section>
);

type GeoGridParamsState = {
  keyword: string;
  center_lat: number;
  center_lng: number;
  grid_size: number;
  radius_km: number;
  device: "desktop" | "mobile";
  target_name: string;
  target_place_id: string;
};

type GeoGridTabProps = {
  isActive: boolean;
  data?: GeoGridResponse;
  isLoading: boolean;
  isRefreshing: boolean;
  params: GeoGridParamsState;
  onParamsChange: Dispatch<SetStateAction<GeoGridParamsState>>;
  onRefresh: (tempKeyword?: string) => void;
  insights: Insight[];
  insightsLoading: boolean;
  onRegenerateInsights: () => Promise<unknown>;
  regeneratingInsights: boolean;
  onCTAClick?: (action: string, insightTitle: string) => void;
  selectedBusiness: BusinessSearchResult | null;
  setSelectedBusiness: Dispatch<SetStateAction<BusinessSearchResult | null>>;
};

type ActiveEntity = {
  id?: string;
  title: string;
};

const GeoGridTab = ({
  isActive,
  data,
  isLoading,
  isRefreshing,
  params,
  onParamsChange,
  onRefresh,
  insights,
  insightsLoading,
  onRegenerateInsights,
  regeneratingInsights,
  onCTAClick,
  selectedBusiness,
  setSelectedBusiness,
}: GeoGridTabProps) => {
  // Log when data prop is received
  useEffect(() => {
    console.log("[GeoGridTab] Received data prop:", {
      gridCount: data?.grid?.length ?? 0,
      gridSize: data?.gridSize,
      keyword: data?.keyword,
      isLoading,
      isRefreshing,
      fullData: data,
    });
  }, [data, isLoading, isRefreshing]);

  const geoCells = data?.grid ?? [];
  const totalCells = params.grid_size * params.grid_size;
  const businesses = useMemo(() => aggregateBusinessList(geoCells, totalCells), [geoCells, totalCells]);
  const [activeEntity, setActiveEntity] = useState<ActiveEntity | null>(null);
  const [showDebug] = useState(false); // Set to true to see debug info

  // Business search state
  const [searchInput, setSearchInput] = useState(params.target_name);
  const [searchResults, setSearchResults] = useState<BusinessSearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Temporary keyword state for input field (doesn't trigger API until Run Scan clicked)
  const [tempKeyword, setTempKeyword] = useState(params.keyword);
  const [isSearching, setIsSearching] = useState(false);
  const [lastUserInput, setLastUserInput] = useState<string | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const businessSearchMutation = useBusinessSearch();

  useEffect(() => {
    setActiveEntity(null);
  }, [data?.createdAt]);

  // Initialize activeEntity with default target on first mount
  useEffect(() => {
    if (!activeEntity && DEFAULT_TARGET?.placeId) {
      setActiveEntity({
        id: DEFAULT_TARGET.placeId,
        title: DEFAULT_TARGET.value,
      });
    }
  }, []);

  // Only sync searchInput with params when target_name changes from an external source (like Run Scan)
  // Don't sync if the user just made a selection (we check if lastUserInput differs)
  useEffect(() => {
    if (params.target_name && searchInput !== params.target_name && lastUserInput === null) {
      setSearchInput(params.target_name);
    }
  }, [params.target_name]);

  // Clear the lastUserInput flag once params.target_name has been updated with the new value
  useEffect(() => {
    if (lastUserInput !== null && params.target_name === lastUserInput) {
      setLastUserInput(null);
    }
  }, [params.target_name, lastUserInput]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const displayCells = useMemo(() => {
    const result = mapCellsForEntity(geoCells, activeEntity);
    console.log("[displayCells] useMemo recalculated:", result.length, "cells, activeEntity:", activeEntity?.title, "geoCells:", geoCells.length);
    return result;
  }, [geoCells, activeEntity]);

  // Grid-wide stats (unfiltered) - used for the "Your Rankings for..." section that should stay constant
  const gridWideStats = useMemo(() => deriveStatsFromCells(geoCells), [geoCells]);

  const numericFields: Array<keyof GeoGridParamsState> = ["center_lat", "center_lng", "grid_size", "radius_km"];
  const updateField = (field: keyof GeoGridParamsState, value: string | number) => {
    const nextValue = numericFields.includes(field) ? Number(value) : value;
    onParamsChange((prev) => ({
      ...prev,
      [field]: nextValue,
    }));
  };

  // Handle business search input change with debounced API call to Google Places
  const handleBusinessSearchChange = (value: string) => {
    console.log("[handleBusinessSearchChange] Input value:", value);
    setSearchInput(value);
    setShowDropdown(true);
    console.log("[handleBusinessSearchChange] Set showDropdown to true");

    if (searchTimeoutRef.current) {
      console.log("[handleBusinessSearchChange] Clearing previous timeout");
      clearTimeout(searchTimeoutRef.current);
    }

    if (!value.trim()) {
      console.log("[handleBusinessSearchChange] Empty value, clearing results");
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    console.log("[handleBusinessSearchChange] Setting timeout for API call...");
    searchTimeoutRef.current = setTimeout(async () => {
      console.log("[handleBusinessSearchChange] Timeout fired, calling mutateAsync with:", value);
      try {
        const results = await businessSearchMutation.mutateAsync({
          query: value,
          location: "Australia",
        });
        console.log("[handleBusinessSearchChange] Got results:", results);
        setSearchResults(results);
      } catch (error) {
        console.error("Business search error:", error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 500); // Debounce for 500ms
  };

  // Handle business selection from dropdown
  const handleBusinessSelect = (business: BusinessSearchResult) => {
    updateField("target_name", business.name);
    if (business.id) {
      updateField("target_place_id", business.id);
    }
    setSearchInput(business.name);
    setLastUserInput(business.name); // Mark that user just made a selection
    setSelectedBusiness(business); // Store for GMB Health Score display
    setActiveEntity({ id: business.id, title: business.name }); // Trigger rankings hook
    setShowDropdown(false);
    setSearchResults([]);
    // Auto-populate center if we have coordinates
    if (business.latitude && business.longitude) {
      updateField("center_lat", business.latitude);
      updateField("center_lng", business.longitude);
    }
  };

  const getRankVariant = (rank: number | null, targetFound = true) => {
    if (!targetFound) return "red";
    if (rank === null) return "empty";
    if (rank <= 3) return "green";
    if (rank <= 10) return "amber";
    return "red";
  };

  const activeTargetName = data?.targetName ?? params.target_name ?? DEFAULT_TARGET.value;
  const activeTargetPlaceId = data?.targetPlaceId ?? params.target_place_id ?? DEFAULT_TARGET.placeId ?? "";
  const focusName = activeEntity?.title ?? activeTargetName;
  const focusPlaceId = activeEntity?.id ?? activeTargetPlaceId;

  // Prepare parameters for client business rankings API call
  // Only call when a business is explicitly selected (activeEntity)
  const clientRankingsParams: ClientBusinessRankingsParams | null =
    activeEntity && activeEntity.id
      ? {
          keyword: params.keyword,
          center_lat: params.center_lat,
          center_lng: params.center_lng,
          grid_size: params.grid_size,
          radius_km: params.radius_km,
          device: params.device,
          target_place_id: activeEntity.id,
        }
      : null;

  const { data: clientRankings } = useClientBusinessRankings(clientRankingsParams);

  const selectedAggregate = useMemo(() => {
    // If a specific business was selected and we have rankings data, use that
    if (activeEntity && clientRankings) {
      return {
        id: activeEntity.id || "",
        title: activeEntity.title,
        bestRank: clientRankings.bestRank,
        avgRank: clientRankings.avgRank,
        appearances: clientRankings.appearances,
        top3Count: clientRankings.top3Count,
        placeId: activeEntity.id || "",
        address: undefined,
        url: undefined,
      };
    }

    // Otherwise, try to find in aggregated businesses list
    const found = businesses.find((biz) => (biz.placeId ?? biz.id) === focusPlaceId) ?? null;
    return found && found.bestRank !== null ? found : null;
  }, [activeEntity, clientRankings, businesses, focusPlaceId]);
  const derivedStats = useMemo(() => deriveStatsFromCells(displayCells), [displayCells]);
  const competitorHighlights = useMemo(
    () =>
      businesses
        .filter((biz) => (biz.placeId ?? biz.id) !== (selectedAggregate?.placeId ?? focusPlaceId ?? activeEntity?.id))
        .slice(0, 3)
        .map((biz) => ({
          name: biz.title,
          bestRank: biz.bestRank,
          avgRank: biz.avgRank,
          coveragePct: Number(((biz.appearances / totalCells) * 100).toFixed(1)),
        })),
    [businesses, selectedAggregate?.placeId, focusPlaceId, activeEntity?.id, totalCells],
  );
  const summaryPayload = useMemo<BusinessSummaryPayload | undefined>(() => {
    const statsSource = selectedAggregate ?? derivedStats;
    if (!focusName || !statsSource || statsSource.appearances === 0) {
      return undefined;
    }
    return {
      business: {
        name: focusName,
        placeId: focusPlaceId ?? selectedAggregate?.placeId,
        address: selectedAggregate?.address,
        url: selectedAggregate?.url,
      },
      stats: {
        gridSize: params.grid_size,
        radiusKm: params.radius_km,
        totalCells,
        appearances: statsSource.appearances,
        coveragePct: ("coveragePct" in statsSource) ? statsSource.coveragePct : Number(((statsSource.appearances / totalCells) * 100).toFixed(1)),
        bestRank: statsSource.bestRank,
        avgRank: statsSource.avgRank,
      },
      competitors: competitorHighlights,
    };
  }, [
    selectedAggregate,
    derivedStats,
    focusName,
    focusPlaceId,
    params.grid_size,
    params.radius_km,
    totalCells,
    competitorHighlights,
  ]);

  return (
    <section id="geo-grid" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-semibold">Geo Grid</h2>
          <p className="text-xs text-p-muted">
            {data ? `Last run ${new Date(data.createdAt).toLocaleString()}` : "Run a scan to see local rankings."}
          </p>
          {!params.keyword && (
            <p className="text-xs text-amber-600 mt-1">💡 Enter a keyword and target business to run a scan</p>
          )}
        </div>
        <button className="btn btn-primary" onClick={() => onRefresh(tempKeyword)} disabled={isRefreshing || !tempKeyword}>
          {isRefreshing ? "Scanning…" : "Run Scan"}
        </button>
      </div>

      <div className="card p-6 space-y-5 sticky top-0 z-40 bg-white" data-lpignore="true">
        <div className="grid gap-3 lg:grid-cols-[1.6fr,repeat(2,1fr),0.8fr,0.8fr]" data-lpignore="true">
          <div className="flex flex-col gap-1 relative z-40">
            <label className="text-xs font-semibold text-p-muted" htmlFor="target-name">
              Your business name
            </label>
            <input
              id="target-name"
              name="geoGridTarget"
              className="geo-input"
              value={searchInput}
              onChange={(event) => handleBusinessSearchChange(event.target.value)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
              onFocus={() => searchInput && searchResults.length > 0 && setShowDropdown(true)}
              placeholder="e.g. Pizza Palace"
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              data-novalidate="true"
              role="combobox"
              aria-autocomplete="list"
            />
            {isSearching && (
              <div className="absolute right-2 top-8 text-xs text-p-muted">Searching...</div>
            )}
            {showDropdown && searchResults.length > 0 && (
              <div
                className="absolute top-full left-0 right-0 mt-1 bg-white border border-p-border rounded shadow-lg z-50 max-h-96 overflow-y-auto"
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => {
                  console.log("[Dropdown] Mouse entered dropdown");
                  setShowDropdown(true);
                }}
              >
                {searchResults.slice(0, 8).map((business) => (
                  <div
                    key={business.id}
                    className="w-full text-left px-3 py-3 hover:bg-p-muted hover:bg-opacity-20 border-b border-p-border last:border-b-0 transition-colors cursor-pointer"
                    onClick={() => {
                      handleBusinessSelect(business);
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-medium text-p-primary text-sm">{business.name}</div>
                        <div className="text-xs text-p-muted">{business.city && `${business.city}, `}{business.state}</div>
                        {business.businessType && (
                          <div className="text-xs text-p-muted mt-0.5 capitalize">{business.businessType.replace(/_/g, " ")}</div>
                        )}
                      </div>
                      {business.rating && (
                        <div className="ml-2 text-right">
                          <div className="text-sm font-semibold text-amber-600">{business.rating.toFixed(1)}★</div>
                          <div className="text-xs text-p-muted">({business.reviewCount || 0})</div>
                        </div>
                      )}
                    </div>
                    {business.photoCount !== undefined && business.photoCount > 0 && (
                      <div className="text-xs text-p-muted mt-1">
                        📸 {business.photoCount} photos
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-p-muted" htmlFor="grid-keyword">
              Search term
            </label>
            <input
              id="grid-keyword"
              name="geoGridKeyword"
              className="geo-input"
              value={tempKeyword}
              onChange={(event) => setTempKeyword(event.target.value)}
              placeholder="e.g. pizza delivery near me"
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              data-novalidate="true"
              role="searchbox"
              aria-label="Search term"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-p-muted" htmlFor="grid-size">
              Grid size
            </label>
            <select
              id="grid-size"
              name="geoGridSize"
              className="geo-input"
              value={params.grid_size}
              onChange={(event) => updateField("grid_size", event.target.value)}
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              data-novalidate="true"
              role="listbox"
              aria-label="Grid size"
            >
              {[3, 5].map((size) => (
                <option key={size} value={size}>
                  {size}×{size} {size === 3 ? '(Fast & Cheap)' : '(Comprehensive)'}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-p-muted" htmlFor="radius">
              Radius (km)
            </label>
            <input
              id="radius"
              name="geoGridRadius"
              type="number"
              step="0.5"
              className="geo-input"
              value={params.radius_km}
              onChange={(event) => updateField("radius_km", event.target.value)}
              autoComplete="off"
              data-lpignore="true"
              data-form-type="other"
              data-novalidate="true"
              role="spinbutton"
              aria-label="Radius in kilometers"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[240px,minmax(380px,0.625fr),1fr] 2xl:grid-cols-[280px,minmax(450px,0.7fr),1fr]">
        {showDebug && (
          <div style={{
            gridColumn: '1 / -1',
            padding: '12px',
            backgroundColor: '#f0f0f0',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '12px',
            fontFamily: 'monospace',
            maxHeight: '200px',
            overflowY: 'auto',
            whiteSpace: 'pre-wrap'
          }}>
            <strong>DEBUG: Aggregated Businesses (Total Cells: {totalCells})</strong>
            {'\n'}
            {businesses.map(b => `${b.title}: ${b.top3Count ?? 0}/${totalCells} (${(((b.top3Count ?? 0)/totalCells)*100).toFixed(1)}%) | Best: ${b.bestRank} | Avg: ${b.avgRank}`).join('\n')}
          </div>
        )}
        <BusinessListPanel
          businesses={businesses}
          isLoading={isLoading}
          activeEntityId={activeEntity?.id ?? null}
          totalCells={totalCells}
          onSelect={(biz) => setActiveEntity({ id: biz.placeId ?? biz.id, title: biz.title })}
          onReset={() => setActiveEntity(null)}
          selectedBusiness={selectedBusiness}
          selectedAggregate={selectedAggregate}
        />
        <GeoGridMapPanel
          cells={displayCells}
          params={params}
          isLoading={isLoading}
          getRankVariant={getRankVariant}
          activeTargetName={focusName}
          activeTargetPlaceId={focusPlaceId}
        />
        {/* Right column: Business Profile & Rankings */}
        <div className="space-y-4">
          {/* Empty state when no business selected */}
          {!selectedBusiness ? (
            <div className="card p-6 flex items-center justify-center min-h-[300px] border-2 border-dashed border-p-border">
              <div className="text-center">
                <div className="text-4xl mb-3 opacity-40">🔍</div>
                <h3 className="text-base font-semibold text-p-primary mb-2">Search & Select Your Business</h3>
                <p className="text-sm text-p-muted mb-4">Enter your business name at the top and search to get started</p>
                <p className="text-xs text-p-muted italic">Once selected, you'll see your profile details and local rankings here</p>
              </div>
            </div>
          ) : null}

          {/* Business Profile Hero Section */}
          {selectedBusiness && (
            <div className="card m-0 rounded-lg p-6 space-y-4 border border-p-border bg-white">
              {/* Header with business name */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-p-primary">{selectedBusiness.name}</h3>
                  <p className="text-xs text-p-muted">
                    {selectedBusiness.city && `${selectedBusiness.city}, `}
                    {selectedBusiness.state}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-p-primary">
                    {selectedBusiness.rating || selectedBusiness.reviewCount || selectedBusiness.photoCount ? (
                      Math.round(
                        ((selectedBusiness.rating ?? 0) / 5 * 100 +
                          Math.min(selectedBusiness.reviewCount ?? 0, 100) +
                          (Math.min(selectedBusiness.photoCount ?? 0, 20) / 20 * 100)) / 3
                      )
                    ) : (
                      0
                    )}
                  </div>
                  <div className="text-xs text-p-muted">GMB Score</div>
                </div>
              </div>

              {/* Quick GMB metrics - 5 columns */}
              <div className="grid grid-cols-5 gap-2 pt-2">
                {/* Rating */}
                <div className="text-center">
                  {selectedBusiness.rating !== undefined && selectedBusiness.rating > 0 ? (
                    <>
                      <div className="text-lg mb-1">⭐</div>
                      <div className="text-xs font-semibold text-p-primary">{selectedBusiness.rating.toFixed(1)}</div>
                      <div className="text-xs text-p-muted">Rating</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg mb-1 opacity-30">⭐</div>
                      <div className="text-xs font-semibold text-red-600">Missing</div>
                      <div className="text-xs text-p-muted">Rating</div>
                    </>
                  )}
                </div>

                {/* Reviews */}
                <div className="text-center">
                  {selectedBusiness.reviewCount !== undefined && selectedBusiness.reviewCount > 0 ? (
                    <>
                      <div className="text-lg mb-1">💬</div>
                      <div className="text-xs font-semibold text-p-primary">{selectedBusiness.reviewCount}</div>
                      <div className="text-xs text-p-muted">Reviews</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg mb-1 opacity-30">💬</div>
                      <div className="text-xs font-semibold text-red-600">0</div>
                      <div className="text-xs text-p-muted">Reviews</div>
                    </>
                  )}
                </div>

                {/* Photos */}
                <div className="text-center">
                  {selectedBusiness.photoCount !== undefined && selectedBusiness.photoCount > 0 ? (
                    <>
                      <div className="text-lg mb-1">📸</div>
                      <div className="text-xs font-semibold text-p-primary">{selectedBusiness.photoCount}</div>
                      <div className="text-xs text-p-muted">Photos</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg mb-1 opacity-30">📸</div>
                      <div className="text-xs font-semibold text-red-600">0</div>
                      <div className="text-xs text-p-muted">Photos</div>
                    </>
                  )}
                </div>

                {/* Business Type */}
                <div className="text-center">
                  {selectedBusiness.businessType ? (
                    <>
                      <div className="text-lg mb-1">🏪</div>
                      <div className="text-xs font-semibold text-p-primary capitalize line-clamp-2">
                        {selectedBusiness.businessType.replace(/_/g, " ")}
                      </div>
                      <div className="text-xs text-p-muted">Type</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg mb-1 opacity-30">🏪</div>
                      <div className="text-xs font-semibold text-red-600">Missing</div>
                      <div className="text-xs text-p-muted">Type</div>
                    </>
                  )}
                </div>

                {/* Opening Hours */}
                <div className="text-center">
                  {selectedBusiness.currentlyOpen !== undefined ? (
                    <>
                      <div className="text-lg mb-1">{selectedBusiness.currentlyOpen ? "🟢" : "🔴"}</div>
                      <div className="text-xs font-semibold text-p-primary">
                        {selectedBusiness.currentlyOpen ? "Open now" : "Closed"}
                      </div>
                      <div className="text-xs text-p-muted">Status</div>
                    </>
                  ) : (
                    <>
                      <div className="text-lg mb-1 opacity-30">🕐</div>
                      <div className="text-xs font-semibold text-red-600">Missing</div>
                      <div className="text-xs text-p-muted">Hours</div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Empty state when no keyword entered */}
          {selectedBusiness && !params.keyword && (
            <div className="card p-6 flex items-center justify-center min-h-[250px] border-2 border-dashed border-p-border">
              <div className="text-center">
                <div className="text-4xl mb-3 opacity-40">🎯</div>
                <h3 className="text-base font-semibold text-p-primary mb-2">Enter a Search Term</h3>
                <p className="text-sm text-p-muted mb-4">Add a keyword at the top to see local rankings</p>
                <p className="text-xs text-p-muted italic">Then click "Run Scan" to analyze your visibility</p>
              </div>
            </div>
          )}

          {/* Rankings section - only show when keyword is set */}
          {selectedBusiness && params.keyword && (
            <div className="card m-0 rounded-lg p-6 space-y-3 border border-p-border bg-white">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-p-primary">Your Rankings for "{params.keyword}"</h4>
                {isRefreshing && <span className="text-xs text-p-muted">Scanning...</span>}
              </div>

              {!data || (gridWideStats?.appearances ?? 0) === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <div className="text-3xl mb-2 opacity-40">📊</div>
                    <p className="text-sm text-p-muted mb-3">No ranking data yet</p>
                    <p className="text-xs text-p-muted">Click "Run Scan" above to analyze local rankings for this keyword</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-3">
                  {/* Grid Health */}
                  <div className="rounded-lg p-3 bg-white border border-p-border">
                    <div className="text-xs text-p-muted font-medium">Grid Health</div>
                    <div className="text-2xl font-bold mt-1 text-p-primary">
                      {gridWideStats ? Math.round(((gridWideStats.top3Count ?? 0) / totalCells) * 100) : 0}%
                    </div>
                    <div className="text-xs text-p-muted mt-1">of cells top 3</div>
                  </div>

                  {/* Best Rank */}
                  <div className="rounded-lg p-3 bg-white border border-p-border">
                    <div className="text-xs text-p-muted font-medium">Best Rank</div>
                    <div className="text-2xl font-bold mt-1 text-p-primary">{gridWideStats?.bestRank ?? "—"}</div>
                    <div className="text-xs text-p-muted mt-1">Position</div>
                  </div>

                  {/* Average Rank */}
                  <div className="rounded-lg p-3 bg-white border border-p-border">
                    <div className="text-xs text-p-muted font-medium">Avg Rank</div>
                    <div className="text-2xl font-bold mt-1 text-p-primary">{gridWideStats?.avgRank ?? "—"}</div>
                    <div className="text-xs text-p-muted mt-1">Across grid</div>
                  </div>

                  {/* Appears in */}
                  <div className="rounded-lg p-3 bg-white border border-p-border">
                    <div className="text-xs text-p-muted font-medium">Appears in</div>
                    <div className="text-2xl font-bold mt-1 text-p-primary">{gridWideStats?.appearances ?? 0}</div>
                    <div className="text-xs text-p-muted mt-1">of {totalCells} cells</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Full-width Insights Section */}
      <GeoInsightsPanel
        businesses={businesses}
        cells={displayCells}
        isLoading={isLoading}
        keyword={params.keyword}
        targetName={focusName}
        activeEntityId={activeEntity?.id ?? null}
        summaryPayload={summaryPayload}
      />

      {/* Key Insights & Opportunities */}
      <div className="mt-12 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Key Insights & Opportunities</h2>
          <button className="btn btn-primary" onClick={() => onRegenerateInsights()} disabled={regeneratingInsights}>
            {regeneratingInsights ? "Generating..." : "Regenerate"}
          </button>
        </div>
        <InsightsPanel insights={insights} isLoading={insightsLoading} onCTAClick={onCTAClick} />
      </div>
    </section>
  );
};

type BusinessAggregate = {
  id: string;
  title: string;
  bestRank: number | null;
  avgRank: number | null;
  appearances: number;
  top3Count?: number; // Count of cells where business ranks in top 3
  gridHealth?: number; // Percentage of cells where business ranks in top 3
  placeId?: string;
  url?: string;
  address?: string;
};

const aggregateBusinessList = (cells: GeoGridCell[], totalCells: number = 25): BusinessAggregate[] => {
  const map = new Map<string, BusinessAggregate & { rankSum: number; rankCount: number; top3Count: number }>();
  cells.forEach((cell) => {
    cell.items?.forEach((item) => {
      // Use placeId if available, otherwise use normalized title to aggregate same business across cells
      const title = item.title ?? cell.topTitle ?? "Unnamed business";
      const key = item.placeId ?? normalizeText(title);

      const rankValue = item.rankAbsolute ?? item.rankGroup ?? cell.rank ?? null;
      const isTop3 = rankValue !== null && rankValue <= 3;
      const existing = map.get(key);
      if (existing) {
        existing.appearances += 1;
        if (isTop3) {
          existing.top3Count += 1;
        }
        if (rankValue !== null) {
          existing.bestRank = existing.bestRank === null ? rankValue : Math.min(existing.bestRank, rankValue);
          existing.rankSum += rankValue;
          existing.rankCount += 1;
        }
      } else {
        map.set(key, {
          id: key,
          title,
          bestRank: rankValue,
          avgRank: rankValue,
          appearances: 1,
          top3Count: isTop3 ? 1 : 0,
          placeId: item.placeId,
          url: item.url,
          address: item.address,
          rankSum: rankValue ?? 0,
          rankCount: rankValue !== null ? 1 : 0,
        });
      }
    });
  });

  const result = Array.from(map.values())
    .map((biz) => ({
      ...biz,
      avgRank: biz.rankCount > 0 ? Number((biz.rankSum / biz.rankCount).toFixed(1)) : null,
    }))
    .sort((a, b) => {
      // Primary sort: Grid Health % (% of total cells with top 3 ranking) - descending
      const gridHealthA = totalCells ? (a.top3Count / totalCells) * 100 : 0;
      const gridHealthB = totalCells ? (b.top3Count / totalCells) * 100 : 0;
      if (gridHealthB !== gridHealthA) {
        return gridHealthB - gridHealthA; // Higher grid health first
      }
      // Secondary sort: Best rank (lowest first)
      const rankA = a.bestRank ?? Number.POSITIVE_INFINITY;
      const rankB = b.bestRank ?? Number.POSITIVE_INFINITY;
      return rankA - rankB;
    });

  return result;
};

type BusinessListPanelProps = {
  businesses: BusinessAggregate[];
  isLoading: boolean;
  activeEntityId: string | null;
  totalCells?: number;
  onSelect: (biz: BusinessAggregate) => void;
  onReset: () => void;
  selectedBusiness: BusinessSearchResult | null;
  selectedAggregate: BusinessAggregate | null;
};

const BusinessListPanel = ({ businesses, isLoading, activeEntityId, totalCells = 25, onSelect, onReset, selectedBusiness, selectedAggregate }: BusinessListPanelProps) => (
  <div className="card p-5 flex flex-col gap-0 h-full max-h-[600px]">
    {/* Your Business Card - always shown with progressive data */}
    <div className="mb-4 pb-4 border-b border-p-border">
      <div
        role="button"
        tabIndex={0}
        className={`w-full p-3 rounded-lg border-2 text-left space-y-2 ${
          selectedAggregate
            ? "border-blue-300 bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
            : "border-gray-200 bg-gray-50 cursor-default"
        }`}
        onClick={(e) => {
          e.stopPropagation();
          if (selectedAggregate) {
            onReset();
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (selectedAggregate) {
              onReset();
            }
          }
        }}
      >
        {/* Business Name and Location */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className={`font-semibold text-sm break-words ${selectedAggregate ? "text-blue-900" : "text-gray-600"}`}>
              {selectedBusiness?.name ?? selectedAggregate?.title ?? "Clients business"}
            </div>
            <div className={`text-xs break-words ${selectedAggregate ? "text-blue-700" : "text-gray-500"}`}>
              {selectedBusiness ? (
                <>
                  {selectedBusiness.city && `${selectedBusiness.city}, `}
                  {selectedBusiness.state}
                </>
              ) : selectedAggregate ? (
                selectedAggregate.address ?? "—"
              ) : (
                "Select a business to see details"
              )}
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="flex items-center gap-2 text-xs flex-wrap">
          <span className={`pill font-semibold ${selectedAggregate ? "bg-blue-100 text-blue-800 border-blue-300" : "bg-gray-100 text-gray-600 border-gray-300"}`}>
            GRID {selectedAggregate ? `${calculateGridHealth(selectedAggregate.top3Count, totalCells)}%` : "—"}
          </span>
          <span className={`pill ${selectedAggregate ? "bg-green-100 text-green-800 border-green-300" : "bg-gray-100 text-gray-600 border-gray-300"}`}>
            BEST {selectedAggregate?.bestRank ?? "—"}
          </span>
          <span className={`pill ${selectedAggregate ? "bg-indigo-100 text-indigo-800 border-indigo-300" : "bg-gray-100 text-gray-600 border-gray-300"}`}>
            AVG {selectedAggregate?.avgRank ?? "—"}
          </span>
        </div>

        {/* Footer text */}
        {selectedAggregate && (
          <div className="text-xs text-blue-600 font-medium">Click to deselect</div>
        )}
      </div>
    </div>
    {isLoading ? (
      <div className="text-sm text-p-muted animate-pulse">Collecting businesses…</div>
    ) : businesses.length === 0 && !selectedBusiness ? (
      <div className="text-sm text-p-muted">Run a scan to see nearby competitors.</div>
    ) : (
      <ul className="flex flex-col gap-3 overflow-y-auto pr-1 flex-1">
        {/* Show selected search business as placeholder if scan hasn't run yet */}
        {selectedBusiness && businesses.length === 0 && (
          <li>
            <div className="business-row">
              <div>
                <div className="font-semibold text-sm text-blue-900">{selectedBusiness.name}</div>
                <div className="text-xs text-p-muted truncate">
                  {selectedBusiness.city && `${selectedBusiness.city}, `}
                  {selectedBusiness.state}
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="pill bg-gray-100 text-gray-600 border-gray-300">Grid —%</span>
                <span className="pill bg-gray-100 text-gray-600 border-gray-300">Best —</span>
                <span className="pill bg-gray-100 text-gray-600 border-gray-300">Avg —</span>
              </div>
            </div>
          </li>
        )}
        {businesses.map((biz) => {
          const isActive = activeEntityId === (biz.placeId ?? biz.id);
          return (
            <li key={biz.id}>
              <button type="button" className={`business-row ${isActive ? "active" : ""}`} onClick={() => onSelect(biz)}>
                <div>
                  <div className="font-semibold text-sm">{biz.title}</div>
                  <div className="text-xs text-p-muted truncate">{biz.address ?? biz.url ?? "—"}</div>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="pill bg-amber-50 text-amber-700 border-amber-200">
                    Grid {calculateGridHealth(biz.top3Count, totalCells)}%
                  </span>
                  <span className="pill bg-green-50 text-green-700 border-green-200">Best {biz.bestRank ?? "–"}</span>
                  <span className="pill bg-brand-light text-brand-primary border-brand-border">
                    Avg {biz.avgRank ?? "–"}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    )}
  </div>
);

const calculateGridHealth = (top3Count: number | undefined, totalCells: number = 25): number => {
  if (!top3Count) return 0;
  return Math.round((top3Count / totalCells) * 100);
};

const normalizeText = (value?: string) => (value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");

const matchesEntity = (item: GeoGridItemSummary, entity: ActiveEntity) => {
  if (entity.id && item.placeId) {
    return item.placeId === entity.id;
  }
  const normalizedItem = normalizeText(item.title);
  const normalizedEntity = normalizeText(entity.title);
  return normalizedItem.length > 0 && normalizedEntity.length > 0 && normalizedItem.includes(normalizedEntity);
};

const mapCellsForEntity = (cells: GeoGridCell[], entity: ActiveEntity | null): GeoGridCell[] => {
  if (!entity) return cells;
  return cells.map((cell) => {
    const match = cell.items?.find((item) => matchesEntity(item, entity));
    if (!match) {
      return {
        ...cell,
        rank: null,
        targetFound: false,
      };
    }
    const rank = match.rankAbsolute ?? match.rankGroup ?? null;
    return {
      ...cell,
      rank,
      targetFound: true,
      topTitle: match.title ?? entity.title,
      topUrl: match.url,
    };
  });
};

const deriveStatsFromCells = (cells: GeoGridCell[]) => {
  // Get all ranks (including nulls for blanks)
  const allRanks = cells.map((cell) => cell.rank);
  const filledRanks = allRanks.filter((rank): rank is number => typeof rank === "number" && !Number.isNaN(rank));
  const totalCells = cells.length;
  const appearances = filledRanks.length;

  // Count how many cells have rank <= 3
  const top3Count = filledRanks.filter((rank) => rank <= 3).length;

  if (filledRanks.length === 0) {
    return { bestRank: null, avgRank: null, appearances: 0, totalCells, coveragePct: 0, top3Count: 0 };
  }

  const bestRank = Math.min(...filledRanks);

  // Calculate average from only filled cells (not including blanks as a penalty)
  // This shows performance in areas where the business actually appears
  const avgRank = Number((filledRanks.reduce((sum, rank) => sum + rank, 0) / filledRanks.length).toFixed(1));

  return {
    bestRank,
    avgRank,
    appearances, // Count of cells with ranks, NOT total cells
    totalCells,
    coveragePct: Number(((appearances / totalCells) * 100).toFixed(1)),
    top3Count,
  };
};

type GeoInsightsProps = {
  businesses: BusinessAggregate[];
  cells: GeoGridCell[];
  isLoading: boolean;
  keyword: string;
  targetName: string;
  activeEntityId: string | null;
  summaryPayload?: BusinessSummaryPayload;
};

const GeoInsightsPanel = ({
  businesses,
  cells,
  isLoading,
  keyword,
  targetName,
  activeEntityId,
  summaryPayload,
}: GeoInsightsProps) => {
  const insight = useMemo(
    () => buildInsights(businesses, cells, activeEntityId ?? undefined),
    [businesses, cells, activeEntityId],
  );
  const {
    data: summaryData,
    isLoading: summaryLoading,
    isFetching: summaryFetching,
    isError: summaryError,
    refetch: refetchSummary,
  } = useBusinessSummary(summaryPayload);

  return (
    <div>
      {/* Full-width Insights Section */}
      <div className="card p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold">Insights</h3>
          <p className="text-xs text-p-muted">Key takeaways for {keyword} targeting {targetName}</p>
        </div>
        {isLoading ? (
          <div className="text-sm text-p-muted animate-pulse">Crunching metrics…</div>
        ) : (
          <div className="space-y-4">
            {/* Row 1: Grid Health, Best/Worst Cell, Top Competitor */}
            <div className="grid grid-cols-3 gap-4">
              {/* Grid Health */}
              <div className="insight-tile">
                <div className="text-xs text-p-muted uppercase tracking-wide">Grid Health</div>
                <div className="text-3xl font-semibold">{insight.top3Pct}%</div>
                <p className="text-xs text-p-muted">of cells rank in the top 3</p>
              </div>

              {/* Best/Worst Cell */}
              <div className="insight-tile">
                <div className="flex items-center justify-between text-xs text-p-muted uppercase tracking-wide">
                  <span>Best cell</span>
                  <span>Worst cell</span>
                </div>
                <div className="flex items-center justify-between font-semibold text-sm mt-2">
                  <span>{insight.bestCell ?? "–"}</span>
                  <span>{insight.worstCell ?? "–"}</span>
                </div>
              </div>

              {/* Top Competitor */}
              <div className="insight-tile">
                <div className="text-xs text-p-muted uppercase tracking-wide">Top competitor</div>
                <div className="font-semibold text-sm mt-1">
                  {insight.topCompetitor?.title ?? "No competitor data"}
                </div>
                {insight.topCompetitor && (
                  <p className="text-xs text-p-muted mt-1">
                    Seen {insight.topCompetitor.appearances}× · Best rank {insight.topCompetitor.bestRank ?? "–"}
                  </p>
                )}
              </div>
            </div>

            {/* Row 2: Action Hint */}
            <div className="insight-tile">
              <div className="text-xs text-p-muted uppercase tracking-wide">Action hint</div>
              <p className="text-sm text-brand-text mt-2">{insight.hint}</p>
            </div>

            {/* Business Summary (if available) */}
            {summaryPayload ? (
              <div className="insight-tile space-y-2">
                <div className="flex items-center justify-between text-xs text-p-muted uppercase tracking-wide">
                  <span>Business summary</span>
                  <button
                    className="text-brand-primary"
                    type="button"
                    onClick={() => refetchSummary()}
                    disabled={summaryLoading || summaryFetching}
                  >
                    Refresh
                  </button>
                </div>
                {summaryLoading || summaryFetching ? (
                  <p className="text-sm text-p-muted">Generating snapshot…</p>
                ) : summaryError ? (
                  <p className="text-sm text-red-600">Unable to load summary right now.</p>
                ) : summaryData?.summary ? (
                  <p className="text-sm text-brand-text">{summaryData.summary}</p>
                ) : (
                  <p className="text-sm text-p-muted">No summary available yet.</p>
                )}
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

// Helper component to fit map bounds
const MapFitBounds = ({ bounds }: { bounds: LatLngBoundsExpression }) => {
  const map = useMap();
  useEffect(() => {
    if (map && bounds) {
      // Use larger padding to ensure all markers are visible with some breathing room
      map.fitBounds(bounds, {
        padding: [60, 60],
        maxZoom: 15,  // Prevent zooming in too much
        animate: false  // Don't animate to avoid jitter
      });
    }
  }, [map, bounds]);
  return null;
};

const GeoGridMapPanel = ({
  cells,
  params,
  isLoading,
  getRankVariant,
  activeTargetName,
  activeTargetPlaceId,
}: {
  cells: GeoGridCell[];
  params: GeoGridParamsState;
  isLoading: boolean;
  getRankVariant: (rank: number | null, targetFound?: boolean) => "green" | "amber" | "red" | "empty";
  activeTargetName: string;
  activeTargetPlaceId: string;
}) => {
  console.log("[GeoGridMapPanel] Rendering with", cells.length, 'cells, keyword:', params.keyword, ', isLoading:', isLoading);

  // Calculate bounds from actual grid cells if available, otherwise use radius-based bounds
  const bounds = useMemo(() => {
    if (cells.length > 0) {
      const lats = cells.map(c => c.lat);
      const lngs = cells.map(c => c.lng);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      // Add padding to the bounds (2% expansion)
      const latPadding = (maxLat - minLat) * 0.02;
      const lngPadding = (maxLng - minLng) * 0.02;

      return [
        [minLat - latPadding, minLng - lngPadding],
        [maxLat + latPadding, maxLng + lngPadding],
      ] as LatLngBoundsExpression;
    }
    return getRadiusBounds(params.center_lat, params.center_lng, Math.max(params.radius_km, 0.5));
  }, [cells, params.center_lat, params.center_lng, params.radius_km]);

  const mapKey = `${params.center_lat}-${params.center_lng}-${params.radius_km}`;

  return (
    <div className="card geo-map-card space-y-4 flex flex-col max-h-[600px]">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold">Map view</h3>
          <p className="text-xs text-p-muted">Ranks plotted at the grid coordinates</p>
        </div>
      </div>
      <div className="geo-map flex-1 overflow-hidden">
        <MapContainer
          key={mapKey}
          bounds={bounds as LatLngBoundsExpression}
          scrollWheelZoom={false}
          className="leaflet-map"
        >
          <MapFitBounds bounds={bounds} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {!isLoading &&
            cells.map((cell) => {
              const variant = getRankVariant(cell.rank ?? null, cell.targetFound);
              const icon = getRankMarkerIcon(cell.rank, variant, cell.targetFound);
              console.log(`[GeoGridMapPanel] Rendering marker for cell ${cell.row},${cell.col} at [${cell.lat}, ${cell.lng}]`);
              return (
                <Marker key={`map-cell-${cell.row}-${cell.col}`} position={[cell.lat, cell.lng]} icon={icon}>
                  <Tooltip direction="top" offset={[0, -10]} opacity={0.9} permanent={false}>
                    <div className="flex flex-col gap-0.5 text-xs">
                      {cell.targetFound ? (
                        <>
                          <span className="font-semibold">Rank {cell.rank ?? "–"}</span>
                          <span>{activeTargetName}</span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-red-700">Not currently ranking</span>
                          {cell.topTitle && (
                            <span className="text-xs text-p-muted">
                              Top spot: {cell.topTitle}
                              {typeof cell.topRank === "number" ? ` (#${cell.topRank})` : ""}
                            </span>
                          )}
                        </>
                      )}
                      <span className="text-[10px] text-p-muted">
                        {cell.lat.toFixed(4)}, {cell.lng.toFixed(4)}
                      </span>
                    </div>
                  </Tooltip>
                </Marker>
              );
            })}
        </MapContainer>
        {isLoading && <div className="geo-map-overlay">Scanning…</div>}
      </div>
      <p className="text-xs text-p-muted">
        Circles show Google Maps rank for <strong>{params.keyword}</strong> targeting <strong>{activeTargetName}</strong>
        {activeTargetPlaceId ? ` (${activeTargetPlaceId})` : ""}. Colors follow the same thresholds as the grid: green = top 3,
        amber = top 10, red = outside top 10.
      </p>
    </div>
  );
};

type Bounds = LatLngBoundsExpression;

const getRadiusBounds = (lat: number, lng: number, radiusKm: number): Bounds => {
  const latDelta = radiusKm / 110.574;
  const lngDelta = radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180) || 1);
  return [
    [lat - latDelta, lng - lngDelta],
    [lat + latDelta, lng + lngDelta],
  ];
};

const rankMarkerIconCache = new Map<string, L.DivIcon>();

const getRankMarkerIcon = (
  rank: number | null,
  variant: "green" | "amber" | "red" | "empty",
  targetFound: boolean,
) => {
  const label = typeof rank === "number" ? Math.round(rank).toString() : "–";
  const cacheKey = `${variant}-${targetFound ? "target" : "missing"}-${label}`;
  if (!rankMarkerIconCache.has(cacheKey)) {
    rankMarkerIconCache.set(
      cacheKey,
      L.divIcon({
        className: "rank-marker-icon",
        html: `<span class="rank-marker rank-${variant}">${targetFound ? label : "–"}</span>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      }),
    );
  }
  return rankMarkerIconCache.get(cacheKey)!;
};

type GeoInsightsSummary = {
  top3Pct: number;
  bestCell: string | null;
  worstCell: string | null;
  topCompetitor: BusinessAggregate | null;
  hint: string;
};

const formatCellLabel = (cell: GeoGridCell | null) => {
  if (!cell || cell.rank === null) return null;
  return `R${cell.row + 1}C${cell.col + 1} (#${cell.rank})`;
};

const buildInsights = (
  businesses: BusinessAggregate[],
  cells: GeoGridCell[],
  activeEntityId?: string,
): GeoInsightsSummary => {
  const rankedCells = cells.filter((cell) => typeof cell.rank === "number" && cell.rank !== null);
  const top3Count = rankedCells.filter((cell) => (cell.rank ?? Infinity) <= 3).length;
  // Grid Health: percentage of TOTAL cells that rank in top 3 (not just ranked cells)
  // This ensures blank cells are accounted for and metric reflects true grid health
  const top3Pct = cells.length ? Math.round((top3Count / cells.length) * 100) : 0;

  const bestCell = rankedCells.reduce<GeoGridCell | null>((best, cell) => {
    if (!best || (cell.rank ?? Infinity) < (best.rank ?? Infinity)) return cell;
    return best;
  }, null);

  const worstCell = rankedCells.reduce<GeoGridCell | null>((worst, cell) => {
    if (!worst || (cell.rank ?? -Infinity) > (worst.rank ?? -Infinity)) return cell;
    return worst;
  }, null);

  const topCompetitor =
    businesses.find((biz) => (biz.placeId ?? biz.id) !== activeEntityId) ?? businesses[0] ?? null;

  const hint = (() => {
    if (!rankedCells.length) {
      return "Run a grid scan to capture enough data for insights.";
    }
    if (top3Pct >= 60) {
      return "Coverage looks strong — consider expanding the radius or layering new keywords.";
    }
    if (worstCell) {
      const coords = `${worstCell.lat.toFixed(2)}, ${worstCell.lng.toFixed(2)}`;
      return `Ranks fall off near ${coords}. Add GBP content or links targeting that pocket.`;
    }
    if (topCompetitor) {
      return `${topCompetitor.title} dominates the grid — analyze their listing to close the gap.`;
    }
    return "Review on-page and GBP signals to improve consistency across the grid.";
  })();

  return {
    top3Pct,
    bestCell: formatCellLabel(bestCell),
    worstCell: formatCellLabel(worstCell),
    topCompetitor,
    hint,
  };
};

type CitationsTabProps = {
  isActive: boolean;
  rows: CitationRecord[];
  summary?: CitationAuditResponse["summary"];
  runAt?: string;
  isLoading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
};

const CitationsTab = ({ isActive, rows, summary, runAt, isLoading, refreshing, onRefresh }: CitationsTabProps) => (
  <section id="citations" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 className="text-lg font-semibold">Citations Audit</h2>
        <p className="text-xs text-p-muted">{runAt ? `Last run ${new Date(runAt).toLocaleString()}` : "Awaiting first audit"}</p>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-ghost" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? "Refreshing…" : "Refresh audit"}
        </button>
        <button className="btn btn-primary" disabled>
          Export CSV
        </button>
      </div>
    </div>

    <div className="grid gap-4 md:grid-cols-4">
      <div className="card p-4">
        <div className="text-xs text-p-muted uppercase tracking-wide">Listings</div>
        <div className="text-2xl font-semibold">{summary?.total ?? rows.length}</div>
      </div>
      <div className="card p-4">
        <div className="text-xs text-p-muted uppercase tracking-wide">Consistent</div>
        <div className="text-2xl font-semibold text-green-700">{summary?.present ?? 0}</div>
      </div>
      <div className="card p-4">
        <div className="text-xs text-p-muted uppercase tracking-wide">Mismatched</div>
        <div className="text-2xl font-semibold text-amber-700">{summary?.mismatched ?? 0}</div>
      </div>
      <div className="card p-4">
        <div className="text-xs text-p-muted uppercase tracking-wide">Missing</div>
        <div className="text-2xl font-semibold text-red-700">{summary?.missing ?? 0}</div>
      </div>
    </div>

    <div className="card p-6">
      {isLoading ? (
        <div className="text-sm text-p-muted animate-pulse">Running AU directory audit…</div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-brand-border">
          <table className="w-full text-sm">
            <thead className="bg-brand-light text-[#1F5197]">
              <tr>
                <th className="text-left font-semibold p-3 border-b border-brand-border">Directory</th>
                <th className="text-left font-semibold p-3 border-b border-brand-border">Status</th>
                <th className="text-left font-semibold p-3 border-b border-brand-border">Consistency</th>
                <th className="text-left font-semibold p-3 border-b border-brand-border">Opportunity</th>
                <th className="text-left font-semibold p-3 border-b border-brand-border">Recommendation</th>
                <th className="text-left font-semibold p-3 border-b border-brand-border">Link</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.source} className="hover:bg-brand-light/60">
                  <td className="p-3 border-b border-brand-border font-semibold">{row.source}</td>
                  <td className="p-3 border-b border-brand-border">
                    <span
                      className={`text-xs rounded-full px-2 py-0.5 border ${
                        row.status === "present"
                          ? "text-green-700 border-green-200 bg-green-50"
                          : row.status === "missing"
                          ? "text-red-700 border-red-200 bg-red-50"
                          : "text-amber-700 border-amber-200 bg-amber-50"
                      }`}
                    >
                      {row.status === "present" ? "Healthy" : row.status === "missing" ? "Missing" : "Mismatch"}
                    </span>
                    {row.issues.length > 0 && <p className="text-xs text-p-muted mt-1">{row.issues.join(", ")}</p>}
                    {row.duplicate && <p className="text-xs text-red-700 mt-1">Possible duplicate</p>}
                  </td>
                  <td className="p-3 border-b border-brand-border">
                    <div className="font-semibold">{row.consistencyPct}%</div>
                    <div className="h-1.5 bg-brand-border rounded mt-1">
                      <div className="h-1.5 rounded bg-[#2C6ECB]" style={{ width: `${row.consistencyPct}%` }} />
                    </div>
                  </td>
                  <td className="p-3 border-b border-brand-border">{row.opportunityScore.toFixed(2)}</td>
                  <td className="p-3 border-b border-brand-border text-p-muted">{row.recommendation}</td>
                  <td className="p-3 border-b border-brand-border">
                    {row.listingUrl ? (
                      <a href={row.listingUrl} className="text-brand-primary underline text-xs" target="_blank" rel="noreferrer">
                        View
                      </a>
                    ) : (
                      <span className="text-xs text-p-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </section>
);

type ReviewsTabProps = {
  isActive: boolean;
  data: ReviewsResponse;
  isLoading: boolean;
  sending: boolean;
  onRefresh: () => void;
  onSendCampaign: () => Promise<void>;
  campaignMessage: string | null;
  onDismissMessage: () => void;
};

const ReviewsTab = ({
  isActive,
  data,
  isLoading,
  sending,
  onRefresh,
  onSendCampaign,
  campaignMessage,
  onDismissMessage,
}: ReviewsTabProps) => (
  <section id="reviews" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h2 className="text-lg font-semibold">Reviews</h2>
        <p className="text-xs text-p-muted">
          Google Business Profile · Avg rating {data.ratingAvg.toFixed(1)} from {data.reviewCount} reviews
        </p>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-ghost" onClick={onRefresh} disabled={isLoading}>
          {isLoading ? "Refreshing…" : "Refresh"}
        </button>
        <button className="btn btn-primary" onClick={onSendCampaign} disabled={sending}>
          {sending ? "Queuing…" : "Send 2 invites"}
        </button>
      </div>
    </div>

    {campaignMessage && (
      <div className="card p-4 flex items-center justify-between bg-brand-light border border-brand-border text-sm">
        <span>{campaignMessage}</span>
        <button className="text-xs text-brand-primary underline" onClick={onDismissMessage}>
          Dismiss
        </button>
      </div>
    )}

    <div className="card p-6 space-y-4">
      {isLoading ? (
        <div className="text-sm text-p-muted animate-pulse">Fetching latest GBP reviews…</div>
      ) : (
        <ul className="space-y-4">
          {data.reviews.map((review) => (
            <li key={`${review.reviewer}-${review.publishedAt}`} className="border-b border-brand-border pb-4">
              <div className="flex items-center justify-between text-sm">
                <div className="font-semibold">{review.reviewer}</div>
                <div className="text-xs text-p-muted">{new Date(review.publishedAt).toLocaleDateString()}</div>
              </div>
              <div className="text-xs text-amber-600 mb-1">{"★".repeat(review.rating)}</div>
              <p className="text-sm text-p-muted">{review.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  </section>
);

const TasksTab = ({
  isActive,
  tasks,
  isLoading,
  generating,
  onGenerate,
  onUpdateStatus,
}: {
  isActive: boolean;
  tasks: SmartTask[];
  isLoading: boolean;
  generating: boolean;
  onGenerate: () => Promise<unknown>;
  onUpdateStatus: (id: string, status: "open" | "in_progress" | "done") => Promise<unknown>;
}) => (
  <section id="tasks" className={`tab polaris-page space-y-6 ${isActive ? "active" : ""}`}>
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">Smart Tasks</h2>
      <button className="btn btn-primary" onClick={onGenerate} disabled={generating}>
        {generating ? "Generating…" : "Generate from Insights"}
      </button>
    </div>
    {isLoading ? (
      <div className="card p-6 animate-pulse">Loading tasks…</div>
    ) : tasks.length === 0 ? (
      <div className="card p-6 text-sm text-p-muted">No smart tasks yet. Generate a set using the button above.</div>
    ) : (
      <div className="grid gap-4 lg:grid-cols-2">
        {tasks.map((task) => (
          <div key={task.id} className="card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{task.title}</h3>
              <span className="text-xs pill">Priority {task.priority}</span>
            </div>
            <p className="text-sm text-p-muted">{task.description}</p>
            <div className="text-xs text-p-muted flex gap-3">
              <span>Impact {task.impact}/5</span>
              <span>Effort {task.effort}/5</span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-p-muted" htmlFor={`status-${task.id}`}>
                Status
              </label>
              <select
                id={`status-${task.id}`}
                className="border border-brand-border rounded-md px-2 py-1 text-sm"
                defaultValue={task.status}
                onChange={(event) => onUpdateStatus(task.id, event.target.value as "open" | "in_progress" | "done")}
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
);

const SimplePlaceholder = ({ id, title, activeId }: { id: string; title: string; activeId: string }) => (
  <section id={id} className={`tab polaris-page space-y-6 ${activeId === id ? "active" : ""}`}>
    <div className="card p-10 text-center text-p-muted">
      <h2 className="text-lg font-semibold mb-2">{title}</h2>
      <p className="text-sm">This section will mirror the design from the mockup in the next iteration.</p>
    </div>
  </section>
);

const KpiCard = ({ label, value, helper }: { label: string; value: string; helper?: string }) => (
  <div className="card p-6">
    <div className="text-xs uppercase tracking-wide text-p-muted mb-1.5">{label}</div>
    <div className="flex items-center gap-2 text-2xl font-bold">
      <span>{value}</span>
      {helper && (
        <span className="text-xs border border-green-200 text-green-800 bg-green-50 rounded-full px-2 py-0.5">{helper}</span>
      )}
    </div>
    <div className="mt-2 h-1.5 rounded bg-brand-border">
      <div className="h-1.5 rounded bg-[#2C6ECB] animate-widthGrow" style={{ width: "75%" }} />
    </div>
  </div>
);

export default App;
