import { useEffect, useState } from "react";

interface CallActivity {
  id: string;
  prospectId: string;
  scheduledAt: string;
  completedAt: string | null;
  duration: number | null;
  notes: string | null;
  objections: string | null;
  nextSteps: string | null;
  outcome: string | null;
  recordingUrl: string | null;
  status: string;
}

interface CallActivityLogProps {
  prospectId?: string;
  prospectName?: string;
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
  no_show: "bg-orange-50 text-orange-700 border-orange-200",
};

const OUTCOME_COLORS: Record<string, string> = {
  interested: "bg-emerald-50 text-emerald-700 border-emerald-200",
  not_interested: "bg-red-50 text-red-700 border-red-200",
  follow_up: "bg-blue-50 text-blue-700 border-blue-200",
  proposal_sent: "bg-purple-50 text-purple-700 border-purple-200",
  closed_won: "bg-green-50 text-green-700 border-green-200",
};

const STATUS_ICONS: Record<string, string> = {
  scheduled: "📅",
  completed: "✓",
  cancelled: "❌",
  no_show: "⏸",
};

const OUTCOME_ICONS: Record<string, string> = {
  interested: "👍",
  not_interested: "👎",
  follow_up: "🔄",
  proposal_sent: "📄",
  closed_won: "🎉",
};

export const CallActivityLog = ({ prospectId, prospectName }: CallActivityLogProps) => {
  const [calls, setCalls] = useState<CallActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchCalls = async () => {
      if (!prospectId) return;

      try {
        setLoading(true);
        const res = await fetch(`/api/crm/calls/${prospectId}`);
        if (res.ok) {
          setCalls(await res.json());
        }
      } catch (error) {
        console.error("Error fetching calls:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCalls();
  }, [prospectId]);

  const getStatusBadge = (status: string) => {
    return STATUS_COLORS[status] || STATUS_COLORS.scheduled;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return "-";
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  if (!prospectId) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <p className="text-gray-500">Select a prospect to view call activity</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-40">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand"></div>
      </div>
    );
  }

  if (calls.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
        <p className="text-gray-500">No calls scheduled or completed for this prospect yet</p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">
          📞 Call Activity
          {prospectName && <span className="font-normal text-gray-600"> - {prospectName}</span>}
        </h2>
        <p className="text-sm text-gray-600 mt-1">{calls.length} calls total</p>
      </div>

      <div className="space-y-3 divide-y divide-gray-200">
        {calls.map(call => (
          <CallRow
            key={call.id}
            call={call}
            isExpanded={expandedId === call.id}
            onToggleExpand={() => setExpandedId(expandedId === call.id ? null : call.id)}
            formatDate={formatDate}
            formatDuration={formatDuration}
            getStatusBadge={getStatusBadge}
          />
        ))}
      </div>

      {/* Summary Stats */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Scheduled</p>
            <p className="text-lg font-bold text-gray-900">{calls.filter(c => c.status === "scheduled").length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Completed</p>
            <p className="text-lg font-bold text-gray-900">{calls.filter(c => c.status === "completed").length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Interested</p>
            <p className="text-lg font-bold text-gray-900">{calls.filter(c => c.outcome === "interested").length}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Closed Won</p>
            <p className="text-lg font-bold text-gray-900">{calls.filter(c => c.outcome === "closed_won").length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface CallRowProps {
  call: CallActivity;
  isExpanded: boolean;
  onToggleExpand: () => void;
  formatDate: (date: string) => string;
  formatDuration: (seconds: number | null) => string;
  getStatusBadge: (status: string) => string;
}

const CallRow = ({
  call,
  isExpanded,
  onToggleExpand,
  formatDate,
  formatDuration,
  getStatusBadge,
}: CallRowProps) => {
  const isCompleted = call.status === "completed";

  return (
    <>
      <div
        className="p-6 hover:bg-gray-50 cursor-pointer transition"
        onClick={onToggleExpand}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full border ${getStatusBadge(call.status)}`}>
                <span>{STATUS_ICONS[call.status] || "•"}</span>
                {call.status}
              </span>
              {isCompleted && call.outcome && (
                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full border ${OUTCOME_COLORS[call.outcome] || ""}`}>
                  <span>{OUTCOME_ICONS[call.outcome] || "•"}</span>
                  {call.outcome}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Scheduled</p>
                <p className="font-medium text-gray-900">{formatDate(call.scheduledAt)}</p>
              </div>
              {isCompleted && call.completedAt && (
                <div>
                  <p className="text-gray-600">Completed</p>
                  <p className="font-medium text-gray-900">{formatDate(call.completedAt)}</p>
                </div>
              )}
              {call.duration && (
                <div>
                  <p className="text-gray-600">Duration</p>
                  <p className="font-medium text-gray-900">{formatDuration(call.duration)}</p>
                </div>
              )}
              {isCompleted && (
                <div>
                  <p className="text-gray-600">Objections</p>
                  <p className="font-medium text-gray-900">
                    {call.objections ? JSON.parse(call.objections).length : 0}
                  </p>
                </div>
              )}
            </div>
          </div>

          <button
            onClick={e => {
              e.stopPropagation();
              onToggleExpand();
            }}
            className="text-gray-400 hover:text-gray-600 text-xl transition flex-shrink-0"
          >
            {isExpanded ? "▼" : "▶"}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-6 bg-gray-50 border-t border-gray-200">
          <ExpandedCallDetails call={call} />
        </div>
      )}
    </>
  );
};

interface ExpandedCallDetailsProps {
  call: CallActivity;
}

const ExpandedCallDetails = ({ call }: ExpandedCallDetailsProps) => {
  const objectionsList = call.objections ? JSON.parse(call.objections) : [];

  return (
    <div className="space-y-6">
      {/* Call Notes */}
      {call.notes && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">📝 Call Notes</h3>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{call.notes}</p>
          </div>
        </div>
      )}

      {/* Objections */}
      {objectionsList.length > 0 && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">⚠️ Objections Raised</h3>
          <div className="space-y-2">
            {objectionsList.map((obj: string, idx: number) => (
              <div key={idx} className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-sm text-orange-800">{obj}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Next Steps */}
      {call.nextSteps && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">➡️ Next Steps</h3>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900 whitespace-pre-wrap">{call.nextSteps}</p>
          </div>
        </div>
      )}

      {/* Recording */}
      {call.recordingUrl && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-2">🎙️ Call Recording</h3>
          <a
            href={call.recordingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium"
          >
            Listen to Recording →
          </a>
        </div>
      )}

      {/* Call Timeline */}
      {call.status === "completed" && (
        <div>
          <h3 className="font-semibold text-gray-900 mb-4">📊 Call Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {call.completedAt && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Completed At</p>
                <p className="font-medium text-gray-900">
                  {new Date(call.completedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}
            {call.duration && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Duration</p>
                <p className="font-medium text-gray-900">
                  {Math.floor(call.duration / 60)}m {call.duration % 60}s
                </p>
              </div>
            )}
            {call.outcome && (
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <p className="text-xs text-gray-600 mb-1">Outcome</p>
                <p className="font-medium text-gray-900">{call.outcome}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
