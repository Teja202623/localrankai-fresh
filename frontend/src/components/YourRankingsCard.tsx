interface YourRankingsCardProps {
  targetName: string;
  keyword: string;
  gridHealth: number;
  bestRank: number | null;
  avgRank: number | null;
  appearances: number;
  totalCells: number;
  top3Count?: number;
  isLoading?: boolean;
}

export const YourRankingsCard = ({
  targetName,
  keyword,
  gridHealth,
  bestRank,
  avgRank,
  appearances,
  totalCells,
  top3Count = 0,
  isLoading = false,
}: YourRankingsCardProps) => {
  if (isLoading) {
    return (
      <div className="card p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Your Rankings</h3>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (!appearances) {
    return (
      <div className="card p-6 space-y-3 border border-amber-200 bg-amber-50">
        <h3 className="text-sm font-semibold text-slate-900">Your Rankings</h3>
        <p className="text-xs text-amber-700">
          Run a scan to see where <strong>{targetName}</strong> ranks for "<strong>{keyword}</strong>"
        </p>
      </div>
    );
  }

  const getBgColor = (health: number) => {
    if (health >= 60) return "bg-success-50 border-success-200";
    if (health >= 30) return "bg-warning-50 border-warning-200";
    return "bg-error-50 border-error-200";
  };

  const getTextColor = (health: number) => {
    if (health >= 60) return "text-success-700";
    if (health >= 30) return "text-warning-700";
    return "text-error-700";
  };

  const getBadgeColor = (health: number) => {
    if (health >= 60) return "bg-success-100 text-success-800 border-success-300";
    if (health >= 30) return "bg-warning-100 text-warning-800 border-warning-300";
    return "bg-error-100 text-error-800 border-error-300";
  };

  return (
    <div className={`card p-6 space-y-5 border ${getBgColor(gridHealth)}`}>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-900">Your Rankings for "{keyword}"</h3>
        <p className="text-xs text-slate-500">{targetName}</p>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {/* Grid Health */}
        <div className={`rounded-lg p-3 ${getBadgeColor(gridHealth)} border`}>
          <div className="text-xs text-opacity-75 font-medium">Grid Health</div>
          <div className="text-2xl font-bold mt-1">{gridHealth}%</div>
          <div className="text-xs mt-1">of cells top 3</div>
        </div>

        {/* Best Rank */}
        <div className="rounded-lg p-3 bg-blue-50 border border-blue-200">
          <div className="text-xs text-blue-700 font-medium">Best Rank</div>
          <div className="text-2xl font-bold mt-1 text-blue-800">{bestRank ?? "—"}</div>
          <div className="text-xs text-blue-600 mt-1">Position</div>
        </div>

        {/* Average Rank */}
        <div className="rounded-lg p-3 bg-indigo-50 border border-indigo-200">
          <div className="text-xs text-indigo-700 font-medium">Avg Rank</div>
          <div className="text-2xl font-bold mt-1 text-indigo-800">{avgRank ?? "—"}</div>
          <div className="text-xs text-indigo-600 mt-1">Across grid</div>
        </div>

        {/* Appearances */}
        <div className="rounded-lg p-3 bg-purple-50 border border-purple-200">
          <div className="text-xs text-purple-700 font-medium">Appears in</div>
          <div className="text-2xl font-bold mt-1 text-purple-800">{appearances}</div>
          <div className="text-xs text-purple-600 mt-1">of {totalCells} cells</div>
        </div>
      </div>

      <div className={`p-3 rounded-lg border-l-4 ${getTextColor(gridHealth)} text-xs`}>
        {gridHealth >= 60 && (
          <div>
            <strong>Strong visibility!</strong> Your business appears in top 3 results across {top3Count} map cells
            for "{keyword}". This is excellent local ranking.
          </div>
        )}
        {gridHealth >= 30 && gridHealth < 60 && (
          <div>
            <strong>Moderate visibility.</strong> You rank in top 3 for {top3Count} out of {totalCells} map cells.
            Consider optimizing GMB profile and getting more reviews to improve.
          </div>
        )}
        {gridHealth < 30 && (
          <div>
            <strong>Low visibility.</strong> You appear in only {top3Count} map cells in top 3. Improve your GMB
            profile, get reviews, and add photos to increase visibility.
          </div>
        )}
      </div>
    </div>
  );
};
