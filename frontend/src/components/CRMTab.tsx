import { useEffect, useState } from "react";
import PipelineFunnel from "./PipelineFunnel";

interface DashboardMetrics {
  prospects: {
    total: number;
    contacted: number;
    interested: number;
    closedWon: number;
    conversionRate: string;
  };
  customers: {
    total: number;
    monthlyRevenue: number;
  };
  emails: {
    sent: number;
    opened: number;
    replied: number;
    openRate: string;
    replyRate: string;
  };
  calls: {
    scheduled: number;
    completed: number;
  };
}

interface PipelineData {
  pipeline: Record<string, number>;
  total: number;
  conversionRate: string;
}

interface CRMTabProps {
  isActive: boolean;
}

const PIPELINE_STAGES = [
  "new",
  "contacted",
  "replied",
  "scheduled",
  "called",
  "proposal",
  "closed_won",
  "closed_lost",
];

const STAGE_LABELS: Record<string, string> = {
  new: "New",
  contacted: "Contacted",
  replied: "Replied",
  scheduled: "Scheduled",
  called: "Called",
  proposal: "Proposal",
  closed_won: "Closed Won",
  closed_lost: "Closed Lost",
};

const STAGE_COLORS: Record<string, string> = {
  new: "bg-slate-100",
  contacted: "bg-blue-100",
  replied: "bg-purple-100",
  scheduled: "bg-indigo-100",
  called: "bg-cyan-100",
  proposal: "bg-warning-100",
  closed_won: "bg-success-100",
  closed_lost: "bg-error-100",
};

export const CRMTab = ({ isActive }: CRMTabProps) => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [pipeline, setPipeline] = useState<PipelineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<"dashboard" | "pipeline" | "weekly" | "leads" | "companies">("dashboard");

  useEffect(() => {
    if (!isActive) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [metricsRes, pipelineRes] = await Promise.all([
          fetch("/api/crm/dashboard/metrics"),
          fetch("/api/crm/pipeline"),
        ]);

        if (metricsRes.ok) {
          const data = await metricsRes.json();
          setMetrics(data);
        } else {
          console.error("Metrics endpoint returned:", metricsRes.status);
          setError(`Failed to fetch metrics: ${metricsRes.status}`);
        }

        if (pipelineRes.ok) {
          const data = await pipelineRes.json();
          setPipeline(data);
        } else {
          console.error("Pipeline endpoint returned:", pipelineRes.status);
          setError(`Failed to fetch pipeline: ${pipelineRes.status}`);
        }
      } catch (error) {
        console.error("Error fetching CRM data:", error);
        setError(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">CRM Dashboard</h1>
        <p className="text-slate-600 mt-1">Real-time sales pipeline and email campaign tracking</p>
      </div>

      {/* View Selector - Always Visible */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveView("dashboard")}
          className={`px-6 py-3 font-medium border-b-2 transition whitespace-nowrap ${
            activeView === "dashboard"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveView("pipeline")}
          className={`px-6 py-3 font-medium border-b-2 transition whitespace-nowrap ${
            activeView === "pipeline"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Pipeline
        </button>
        <button
          onClick={() => setActiveView("weekly")}
          className={`px-6 py-3 font-medium border-b-2 transition whitespace-nowrap ${
            activeView === "weekly"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Weekly Report
        </button>
        <button
          onClick={() => setActiveView("leads")}
          className={`px-6 py-3 font-medium border-b-2 transition whitespace-nowrap ${
            activeView === "leads"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          All Leads
        </button>
        <button
          onClick={() => setActiveView("companies")}
          className={`px-6 py-3 font-medium border-b-2 transition whitespace-nowrap ${
            activeView === "companies"
              ? "border-primary-600 text-primary-600"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Companies
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      ) : error ? (
        <div className="bg-error-50 border border-error-200 rounded-lg p-6 text-error-800">
          <h3 className="font-bold mb-2">⚠️ Error Loading CRM Data</h3>
          <p className="text-sm mb-4">{error}</p>
          <p className="text-xs text-slate-600">
            Check that the backend API is running and the database has data.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-error-600 text-white rounded-lg hover:bg-error-700 text-sm"
          >
            Retry
          </button>
        </div>
      ) : !metrics && !pipeline ? (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-blue-800">
          <h3 className="font-bold mb-2">ℹ️ No Data Yet</h3>
          <p className="text-sm mb-4">
            The CRM is empty. Create some test data to see metrics:
          </p>
          <code className="block bg-blue-100 p-3 rounded mt-2 text-xs mb-4">
            npm run crm:email:stats
          </code>
          <p className="text-xs text-slate-600">
            Or send emails via Phase 2 to auto-populate the CRM.
          </p>
        </div>
      ) : (
        <>
          {/* Dashboard View */}
          {activeView === "dashboard" && metrics && <DashboardView metrics={metrics} />}

          {/* Pipeline View */}
          {activeView === "pipeline" && (
            pipeline ? (
              <PipelineView pipeline={pipeline} />
            ) : (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
              </div>
            )
          )}

          {/* Weekly Report View */}
          {activeView === "weekly" && <WeeklyReportView />}

          {/* Leads View */}
          {activeView === "leads" && <LeadsView />}

          {/* Companies View */}
          {activeView === "companies" && <CompaniesView />}
        </>
      )}
    </div>
  );
};

const DashboardView = ({ metrics }: { metrics: DashboardMetrics }) => {
  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Prospects Card */}
        <MetricCard
          title="Prospects"
          value={metrics.prospects.total}
          subtitle={`${metrics.prospects.contacted} contacted`}
          icon="👥"
          color="bg-blue-50 border-blue-200"
        />

        {/* Interested Card */}
        <MetricCard
          title="Interested"
          value={metrics.prospects.interested}
          subtitle={`${metrics.prospects.conversionRate}% conversion`}
          icon="💬"
          color="bg-success-50 border-success-200"
        />

        {/* Closed Won Card */}
        <MetricCard
          title="Customers"
          value={metrics.customers.total}
          subtitle={`$${metrics.customers.monthlyRevenue.toFixed(0)}/mo`}
          icon="💰"
          color="bg-warning-50 border-warning-200"
        />

        {/* Email Stats Card */}
        <MetricCard
          title="Open Rate"
          value={`${metrics.emails.openRate}%`}
          subtitle={`${metrics.emails.replied}/${metrics.emails.sent} replied`}
          icon="📧"
          color="bg-purple-50 border-purple-200"
        />
      </div>

      {/* Email Campaign Details */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">📧 Email Campaigns</h2>
        <div className="space-y-3">
          <StatRow label="Total Sent" value={metrics.emails.sent} />
          <StatRow label="Opened" value={`${metrics.emails.opened} (${metrics.emails.openRate}%)`} />
          <StatRow label="Replied" value={`${metrics.emails.replied} (${metrics.emails.replyRate}%)`} />
          <StatRow label="Bounce/Failed" value={metrics.emails.sent - metrics.emails.opened} />
        </div>
      </div>

      {/* Email Performance Targets */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6">🎯 Email Performance vs Targets</h2>
        <div className="space-y-6">
          {/* Open Rate */}
          <PerformanceMetric
            label="Open Rate"
            current={parseFloat(metrics.emails.openRate)}
            target={25}
            unit="%"
            description="Subject line & sender effectiveness"
            status={parseFloat(metrics.emails.openRate) >= 25 ? "on-target" : "below-target"}
          />

          {/* Click-to-Open Rate */}
          <PerformanceMetric
            label="Click-to-Open Rate"
            current={metrics.emails.sent > 0 ? ((metrics.emails.replied / metrics.emails.opened) * 100).toFixed(1) : 0}
            target={6}
            unit="%"
            description="Email content relevance (replies / opens)"
            status={(metrics.emails.sent > 0 ? ((metrics.emails.replied / metrics.emails.opened) * 100) : 0) >= 6 ? "on-target" : "below-target"}
          />

          {/* Response Rate */}
          <PerformanceMetric
            label="Response Rate"
            current={metrics.emails.sent > 0 ? ((metrics.emails.replied / metrics.emails.sent) * 100).toFixed(2) : 0}
            target={1}
            unit="%"
            description="Interest level & sales effectiveness"
            status={(metrics.emails.sent > 0 ? ((metrics.emails.replied / metrics.emails.sent) * 100) : 0) >= 1 ? "on-target" : "below-target"}
          />

          {/* Bounce Rate */}
          <PerformanceMetric
            label="Bounce Rate"
            current={metrics.emails.sent > 0 ? (((metrics.emails.sent - metrics.emails.opened) / metrics.emails.sent) * 100).toFixed(2) : 0}
            target={5}
            unit="%"
            description="List health (lower is better)"
            status={(metrics.emails.sent > 0 ? (((metrics.emails.sent - metrics.emails.opened) / metrics.emails.sent) * 100) : 0) <= 5 ? "on-target" : "above-target"}
            isInverse={true}
          />
        </div>
      </div>

      {/* Call Activity Details */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">📞 Call Activity</h2>
        <div className="space-y-3">
          <StatRow label="Scheduled" value={metrics.calls.scheduled} />
          <StatRow label="Completed" value={metrics.calls.completed} />
          <StatRow
            label="Completion Rate"
            value={`${metrics.calls.scheduled > 0 ? ((metrics.calls.completed / metrics.calls.scheduled) * 100).toFixed(1) : 0}%`}
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">⚡ Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <QuickActionButton label="Schedule Call" icon="📅" />
          <QuickActionButton label="View Emails" icon="📬" />
          <QuickActionButton label="Generate Report" icon="📊" />
        </div>
      </div>
    </div>
  );
};

const PipelineView = ({ pipeline }: { pipeline: PipelineData }) => {
  const maxValue = Math.max(...PIPELINE_STAGES.map(stage => pipeline.pipeline[stage] || 0));

  return (
    <div className="space-y-6">
      {/* Pipeline Overview */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6">Sales Pipeline</h2>

        <div className="space-y-4">
          {PIPELINE_STAGES.map(stage => {
            const count = pipeline.pipeline[stage] || 0;
            const percentage = pipeline.total > 0 ? ((count / pipeline.total) * 100).toFixed(1) : 0;
            const barWidth = maxValue > 0 ? ((count / maxValue) * 100).toFixed(0) : 0;

            return (
              <div key={stage} className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="font-medium text-slate-700">{STAGE_LABELS[stage]}</label>
                  <span className="text-sm font-semibold text-slate-600">
                    {count} ({percentage}%)
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      stage === "closed_won"
                        ? "bg-success-500"
                        : stage === "closed_lost"
                          ? "bg-error-500"
                          : "bg-blue-500"
                    }`}
                    style={{ width: `${barWidth}%` }}
                  ></div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="mt-6 pt-6 border-t border-slate-200">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600">Total Prospects</p>
              <p className="text-2xl font-bold text-slate-900">{pipeline.total}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-success-600">{pipeline.conversionRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pipeline Funnel Visualization */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <PipelineFunnel
          stages={PIPELINE_STAGES.map(stage => {
            const tailwindColorMap: Record<string, string> = {
              "bg-gray-100": "#f3f4f6",
              "bg-blue-100": "#dbeafe",
              "bg-purple-100": "#f3e8ff",
              "bg-indigo-100": "#e0e7ff",
              "bg-cyan-100": "#cffafe",
              "bg-amber-100": "#fef3c7",
              "bg-green-100": "#dcfce7",
              "bg-red-100": "#fee2e2",
            };
            return {
              label: STAGE_LABELS[stage],
              count: pipeline.pipeline[stage] || 0,
              color: tailwindColorMap[STAGE_COLORS[stage]] || "#f3f4f6"
            };
          })}
        />
      </div>
    </div>
  );
};

const WeeklyReportView = () => {
  const [weeklyData, setWeeklyData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeeklyReport = async () => {
      try {
        const res = await fetch("/api/crm/reports/weekly");
        if (res.ok) {
          setWeeklyData(await res.json());
        }
      } catch (error) {
        console.error("Error fetching weekly report:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeeklyReport();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!weeklyData) {
    return <div className="text-center text-slate-500">Failed to load weekly report</div>;
  }

  return (
    <div className="space-y-6">
      {/* Email Summary */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">📧 Email Performance</h2>
        <div className="space-y-3">
          <StatRow label="Sent" value={weeklyData.emails.sent} />
          <StatRow label="Opened" value={`${weeklyData.emails.opened} (${weeklyData.emails.openRate}%)`} />
          <StatRow label="Replied" value={`${weeklyData.emails.replied} (${weeklyData.emails.replyRate}%)`} />
        </div>
      </div>

      {/* Weekly Email Performance Targets */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-6">🎯 Weekly Performance vs Targets</h2>
        <div className="space-y-6">
          {/* Open Rate */}
          <PerformanceMetric
            label="Open Rate"
            current={parseFloat(weeklyData.emails.openRate)}
            target={25}
            unit="%"
            description="Subject line & sender effectiveness"
            status={parseFloat(weeklyData.emails.openRate) >= 25 ? "on-target" : "below-target"}
          />

          {/* Click-to-Open Rate */}
          <PerformanceMetric
            label="Click-to-Open Rate"
            current={weeklyData.emails.sent > 0 && weeklyData.emails.opened > 0 ? ((weeklyData.emails.replied / weeklyData.emails.opened) * 100).toFixed(1) : 0}
            target={6}
            unit="%"
            description="Email content relevance (replies / opens)"
            status={(weeklyData.emails.sent > 0 && weeklyData.emails.opened > 0 ? ((weeklyData.emails.replied / weeklyData.emails.opened) * 100) : 0) >= 6 ? "on-target" : "below-target"}
          />

          {/* Response Rate */}
          <PerformanceMetric
            label="Response Rate"
            current={weeklyData.emails.sent > 0 ? ((weeklyData.emails.replied / weeklyData.emails.sent) * 100).toFixed(2) : 0}
            target={1}
            unit="%"
            description="Interest level & sales effectiveness"
            status={(weeklyData.emails.sent > 0 ? ((weeklyData.emails.replied / weeklyData.emails.sent) * 100) : 0) >= 1 ? "on-target" : "below-target"}
          />

          {/* Bounce Rate */}
          <PerformanceMetric
            label="Bounce Rate"
            current={weeklyData.emails.sent > 0 ? (((weeklyData.emails.sent - weeklyData.emails.opened) / weeklyData.emails.sent) * 100).toFixed(2) : 0}
            target={5}
            unit="%"
            description="List health (lower is better)"
            status={(weeklyData.emails.sent > 0 ? (((weeklyData.emails.sent - weeklyData.emails.opened) / weeklyData.emails.sent) * 100) : 0) <= 5 ? "on-target" : "above-target"}
            isInverse={true}
          />
        </div>
      </div>

      {/* Call Summary */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">📞 Call Activity</h2>
        <div className="space-y-3">
          <StatRow label="Scheduled" value={weeklyData.calls.scheduled} />
          <StatRow label="Completed" value={weeklyData.calls.completed} />
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <h2 className="text-xl font-bold text-slate-900 mb-4">💰 Revenue</h2>
        <div className="space-y-3">
          <StatRow label="New Customers" value={weeklyData.customers.new} />
          <StatRow label="Weekly Revenue" value={`$${weeklyData.customers.revenue.toFixed(2)}`} />
        </div>
      </div>

      {/* Recent Status Updates */}
      {weeklyData.recentStatusUpdates && weeklyData.recentStatusUpdates.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">🔄 Recent Updates</h2>
          <div className="space-y-2">
            {weeklyData.recentStatusUpdates.slice(0, 5).map((update: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                <span className="text-slate-700">{update.name}</span>
                <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                  {STAGE_LABELS[update.salesStatus] || update.salesStatus}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface Company {
  id: string;
  name: string;
}

interface Prospect {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  trade: string;
  primarySuburb: string | null;
  gridHealth: number;
  criticalGaps: number;
  highPriority: number;
  defendingAreas: number;
  salesStatus: string;
  emailsSentCount: number;
  emailsOpenedCount: number;
  emailsClickedCount: number;
  emailsRepliedCount: number;
  callsScheduledCount: number;
  callsCompletedCount: number;
  lastContactAt: string | null;
  createdAt: string;
  updatedAt: string;
  companyId: string | null;
  company: Company | null;
}

const LeadsView = () => {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTrade, setFilterTrade] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (searchTerm) params.append("search", searchTerm);
        if (filterTrade) params.append("trade", filterTrade);
        if (filterStatus) params.append("salesStatus", filterStatus);

        const res = await fetch(`/api/crm/leads?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProspects(data.prospects || []);
        } else {
          setError("Failed to fetch leads");
        }
      } catch (error) {
        console.error("Error fetching leads:", error);
        setError(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, [searchTerm, filterTrade, filterStatus]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
        <h3 className="font-bold mb-2">⚠️ Error Loading Leads</h3>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">🔍 Filter Leads</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Search by name, email, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <select
            value={filterTrade}
            onChange={(e) => setFilterTrade(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">All Trades</option>
            <option value="plumbing">Plumbing</option>
            <option value="electrical">Electrical</option>
            <option value="hvac">HVAC</option>
            <option value="landscaping">Landscaping</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">All Statuses</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="replied">Replied</option>
            <option value="scheduled">Scheduled</option>
            <option value="called">Called</option>
            <option value="proposal">Proposal</option>
            <option value="closed_won">Closed Won</option>
            <option value="closed_lost">Closed Lost</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Company</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Trade</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Grid Health</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Emails</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Calls</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Last Contact</th>
              </tr>
            </thead>
            <tbody>
              {!prospects || prospects.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                    No leads found
                  </td>
                </tr>
              ) : (
                prospects.map((prospect) => (
                  <tr key={prospect.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{prospect.name}</p>
                        <p className="text-xs text-gray-500">{prospect.email || "No email"}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700">
                        {prospect.company?.name || <span className="text-gray-400 italic">No company</span>}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700 capitalize">{prospect.trade}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                        prospect.salesStatus === "new" ? "bg-gray-100 text-gray-800" :
                        prospect.salesStatus === "contacted" ? "bg-blue-100 text-blue-800" :
                        prospect.salesStatus === "replied" ? "bg-purple-100 text-purple-800" :
                        prospect.salesStatus === "scheduled" ? "bg-indigo-100 text-indigo-800" :
                        prospect.salesStatus === "closed_won" ? "bg-green-100 text-green-800" :
                        prospect.salesStatus === "closed_lost" ? "bg-red-100 text-red-800" :
                        "bg-gray-100 text-gray-800"
                      }`}>
                        {STAGE_LABELS[prospect.salesStatus] || prospect.salesStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-brand transition-all"
                            style={{ width: `${prospect.gridHealth}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-700">{prospect.gridHealth}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <p className="text-gray-700">
                          {prospect.emailsSentCount} sent
                        </p>
                        <p className="text-xs text-gray-500">
                          {prospect.emailsOpenedCount} opened
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-700">
                        {prospect.callsScheduledCount} scheduled
                        {prospect.callsCompletedCount > 0 && (
                          <p className="text-xs text-gray-500">{prospect.callsCompletedCount} completed</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-700">
                        {prospect.lastContactAt
                          ? new Date(prospect.lastContactAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                            })
                          : "Never"}
                      </p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Total: <span className="font-semibold">{prospects.length} leads</span>
          </p>
        </div>
      </div>
    </div>
  );
};

const CompaniesView = () => {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterIndustry, setFilterIndustry] = useState("");
  const [industries, setIndustries] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    website: "",
    industry: "",
    employeeCount: "",
    revenue: "",
    address: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (searchTerm) params.append("search", searchTerm);
        if (filterIndustry) params.append("industry", filterIndustry);

        const [companiesRes, industriesRes] = await Promise.all([
          fetch(`/api/crm/companies?${params.toString()}`),
          fetch("/api/crm/companies/industries/list"),
        ]);

        if (companiesRes.ok) {
          const data = await companiesRes.json();
          setCompanies(data.companies);
        } else {
          setError("Failed to fetch companies");
        }

        if (industriesRes.ok) {
          const data = await industriesRes.json();
          setIndustries(data);
        }
      } catch (error) {
        console.error("Error fetching companies:", error);
        setError(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [searchTerm, filterIndustry]);

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        employeeCount: formData.employeeCount ? parseInt(formData.employeeCount) : null,
        revenue: formData.revenue ? parseFloat(formData.revenue) : null,
      };

      const res = await fetch("/api/crm/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setFormData({
          name: "",
          website: "",
          industry: "",
          employeeCount: "",
          revenue: "",
          address: "",
          phone: "",
          email: "",
        });
        setShowForm(false);
        // Refresh companies list
        window.location.reload();
      } else {
        setError("Failed to create company");
      }
    } catch (error) {
      console.error("Error creating company:", error);
      setError(`Error: ${error instanceof Error ? error.message : "Unknown error"}`);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
        <h3 className="font-bold mb-2">⚠️ Error Loading Companies</h3>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create Company Button */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Companies</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-brand text-white rounded-lg hover:bg-brand/90 text-sm font-medium"
        >
          {showForm ? "Cancel" : "+ New Company"}
        </button>
      </div>

      {/* Create Company Form */}
      {showForm && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Create New Company</h3>
          <form onSubmit={handleCreateCompany} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Company Name *"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                type="url"
                placeholder="Website"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                type="tel"
                placeholder="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <select
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              >
                <option value="">Select Industry</option>
                <option value="plumbing">Plumbing</option>
                <option value="electrical">Electrical</option>
                <option value="hvac">HVAC</option>
                <option value="landscaping">Landscaping</option>
              </select>
              <input
                type="text"
                placeholder="Address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                type="number"
                placeholder="Employee Count"
                value={formData.employeeCount}
                onChange={(e) => setFormData({ ...formData, employeeCount: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
              <input
                type="number"
                placeholder="Annual Revenue ($)"
                value={formData.revenue}
                onChange={(e) => setFormData({ ...formData, revenue: e.target.value })}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </div>
            <button
              type="submit"
              className="w-full px-6 py-2 bg-brand text-white rounded-lg hover:bg-brand/90 font-medium"
            >
              Create Company
            </button>
          </form>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-4">🔍 Filter Companies</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            type="text"
            placeholder="Search by company name or website..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          />
          <select
            value={filterIndustry}
            onChange={(e) => setFilterIndustry(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand"
          >
            <option value="">All Industries</option>
            {industries.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Companies Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Industry</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Prospects</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Contact</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Website</th>
              </tr>
            </thead>
            <tbody>
              {companies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    No companies found
                  </td>
                </tr>
              ) : (
                companies.map((company) => (
                  <tr key={company.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{company.name}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-700 capitalize">{company.industry || "N/A"}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-brand">{company.prospectCount} prospects</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">
                        {company.email && <p>{company.email}</p>}
                        {company.phone && <p className="text-xs text-gray-500">{company.phone}</p>}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {company.website ? (
                        <a
                          href={company.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-brand hover:underline"
                        >
                          Visit
                        </a>
                      ) : (
                        <span className="text-xs text-gray-400">N/A</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Total: <span className="font-semibold">{companies.length} companies</span>
          </p>
        </div>
      </div>
    </div>
  );
};

// Reusable Components

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: string;
  color: string;
}

const MetricCard = ({ title, value, subtitle, icon, color }: MetricCardProps) => (
  <div className={`border rounded-lg p-6 ${color}`}>
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm font-medium text-gray-700 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-600 mt-1">{subtitle}</p>
      </div>
      <span className="text-2xl">{icon}</span>
    </div>
  </div>
);

interface StatRowProps {
  label: string;
  value: string | number;
}

const StatRow = ({ label, value }: StatRowProps) => (
  <div className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
    <span className="text-gray-700">{label}</span>
    <span className="font-semibold text-gray-900">{value}</span>
  </div>
);

interface QuickActionButtonProps {
  label: string;
  icon: string;
}

const QuickActionButton = ({ label, icon }: QuickActionButtonProps) => (
  <button className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg font-medium text-gray-700 transition">
    <span>{icon}</span>
    {label}
  </button>
);

interface PerformanceMetricProps {
  label: string;
  current: string | number;
  target: number;
  unit: string;
  description: string;
  status: "on-target" | "below-target" | "above-target";
  isInverse?: boolean;
}

const PerformanceMetric = ({
  label,
  current,
  target,
  unit,
  description,
  status,
  isInverse = false,
}: PerformanceMetricProps) => {
  const currentNum = typeof current === "string" ? parseFloat(current) : current;
  const percentage = isInverse
    ? ((target - Math.min(currentNum, target)) / target) * 100
    : (currentNum / target) * 100;

  let statusColor = "text-gray-600";
  let progressColor = "bg-gray-400";
  let statusIcon = "ℹ️";

  if (status === "on-target") {
    statusColor = "text-green-600";
    progressColor = "bg-green-500";
    statusIcon = "✅";
  } else if (status === "below-target" && !isInverse) {
    statusColor = "text-red-600";
    progressColor = "bg-red-500";
    statusIcon = "⚠️";
  } else if (status === "above-target" && isInverse) {
    statusColor = "text-red-600";
    progressColor = "bg-red-500";
    statusIcon = "⚠️";
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900">{label}</p>
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        </div>
        <span className="text-lg">{statusIcon}</span>
      </div>

      <div className="flex items-baseline justify-between mb-3">
        <div>
          <p className={`text-2xl font-bold ${statusColor}`}>
            {current}{unit}
          </p>
        </div>
        <p className="text-sm text-gray-600">
          Target: {target}{unit}
        </p>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${progressColor}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        ></div>
      </div>
    </div>
  );
};
