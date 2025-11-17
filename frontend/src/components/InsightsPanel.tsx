import type { Insight } from "../api/useInsights";

interface InsightsPanelProps {
  insights: Insight[];
  isLoading?: boolean;
  onCTAClick?: (action: string, insightTitle: string) => void;
}

const getUrgencyColor = (urgency?: string) => {
  switch (urgency) {
    case 'critical':
      return 'bg-red-50 border-red-200 text-red-900';
    case 'high':
      return 'bg-orange-50 border-orange-200 text-orange-900';
    case 'medium':
      return 'bg-amber-50 border-amber-200 text-amber-900';
    default:
      return 'bg-blue-50 border-blue-200 text-blue-900';
  }
};

const getUrgencyBadgeColor = (urgency?: string) => {
  switch (urgency) {
    case 'critical':
      return 'bg-red-100 text-red-800 border-red-300';
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-300';
    case 'medium':
      return 'bg-amber-100 text-amber-800 border-amber-300';
    default:
      return 'bg-blue-100 text-blue-800 border-blue-300';
  }
};

const getUrgencyIcon = (urgency?: string) => {
  switch (urgency) {
    case 'critical':
      return '🚨';
    case 'high':
      return '⚠️';
    case 'medium':
      return '📌';
    default:
      return '💡';
  }
};

const getTriggerEmoji = (trigger?: string) => {
  switch (trigger) {
    case 'loss_aversion':
      return '💰';
    case 'scarcity':
      return '⏰';
    case 'social_proof':
      return '👥';
    case 'urgency':
      return '🔥';
    case 'fomo':
      return '⚡';
    default:
      return '';
  }
};

export const InsightsPanel = ({ insights, isLoading = false, onCTAClick }: InsightsPanelProps) => {
  if (isLoading) {
    return (
      <div className="card p-6 space-y-4">
        <h3 className="text-sm font-semibold text-brand-text">Key Insights</h3>
        <div className="animate-pulse space-y-3">
          <div className="h-32 bg-slate-200 rounded"></div>
          <div className="h-24 bg-slate-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!insights || insights.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-brand-text mb-3">Key Insights</h3>
        <div className="text-center py-8">
          <div className="text-3xl mb-2">💭</div>
          <p className="text-sm text-p-muted">Run a scan to generate personalized insights</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-brand-text">Key Insights</h3>
      {insights.map((insight) => (
        <div
          key={insight.id}
          className={`border rounded-lg p-5 space-y-4 ${getUrgencyColor(insight.urgency)}`}
        >
          {/* Header with title and urgency badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-start gap-2">
                <span className="text-lg mt-1">{getUrgencyIcon(insight.urgency)}</span>
                <h4 className="text-sm font-semibold leading-tight">{insight.title}</h4>
              </div>
            </div>
            {insight.urgency && (
              <span className={`px-2 py-1 rounded text-xs font-medium border whitespace-nowrap ${getUrgencyBadgeColor(insight.urgency)}`}>
                {insight.urgency.charAt(0).toUpperCase() + insight.urgency.slice(1)}
              </span>
            )}
          </div>

          {/* Main body text */}
          <p className="text-xs leading-relaxed opacity-90 whitespace-pre-wrap">{insight.body}</p>

          {/* Monetary impact (if available) */}
          {insight.monetaryImpact && (
            <div className="bg-white bg-opacity-50 rounded p-3 border-l-4 border-current">
              <div className="text-xs font-semibold mb-1">💰 Financial Impact</div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="opacity-70">Monthly</div>
                  <div className="font-bold">
                    ${insight.monetaryImpact.monthly.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="opacity-70">Annually</div>
                  <div className="font-bold">
                    ${insight.monetaryImpact.annual.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Evidence/references */}
          {insight.evidenceRefs && insight.evidenceRefs.length > 0 && (
            <div className="text-xs opacity-75 space-y-1 border-t border-current border-opacity-20 pt-3">
              <div className="font-medium opacity-90">📋 Evidence</div>
              <ul className="space-y-1">
                {insight.evidenceRefs.map((ref, idx) => (
                  <li key={idx} className="flex items-center gap-2">
                    <span className="text-opacity-50">•</span>
                    {ref}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Psychological trigger indicator (subtle) */}
          {insight.psychologicalTrigger && (
            <div className="text-xs opacity-60 flex items-center gap-1">
              <span>{getTriggerEmoji(insight.psychologicalTrigger)}</span>
              <span className="capitalize">{insight.psychologicalTrigger.replace('_', ' ')}</span>
            </div>
          )}

          {/* CTA Button */}
          {insight.primaryCTA && (
            <div className="pt-2">
              <button
                onClick={() => onCTAClick?.(insight.primaryCTA?.action || '', insight.title)}
                className={`w-full text-xs font-semibold py-2 px-3 rounded transition-all ${
                  insight.urgency === 'critical'
                    ? 'bg-red-600 hover:bg-red-700 text-white'
                    : insight.urgency === 'high'
                    ? 'bg-orange-600 hover:bg-orange-700 text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {insight.primaryCTA.text}
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
