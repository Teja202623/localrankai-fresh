import type { BusinessSearchResult } from "../api/useBusinessSearch";

interface BusinessProfileHeroProps {
  business: BusinessSearchResult | null;
  keyword: string;
  gridHealth: number;
  bestRank: number | null;
  avgRank: number | null;
  appearances: number;
  totalCells: number;
  isSearching?: boolean;
}

export const BusinessProfileHero = ({
  business,
  keyword,
  gridHealth,
  bestRank,
  avgRank,
  appearances,
  totalCells,
  isSearching = false,
}: BusinessProfileHeroProps) => {
  if (!business) {
    return null;
  }

  // Calculate GMB metrics
  const scoreFactors: { label: string; value: number; max: number; icon: string }[] = [];
  if (business.rating !== undefined && business.rating > 0) {
    scoreFactors.push({
      label: "Rating",
      value: business.rating,
      max: 5,
      icon: "⭐",
    });
  }
  if (business.reviewCount !== undefined) {
    const reviewScore = Math.min(business.reviewCount, 100);
    scoreFactors.push({
      label: "Reviews",
      value: reviewScore,
      max: 100,
      icon: "💬",
    });
  }
  if (business.photoCount !== undefined) {
    const photoScore = Math.min(business.photoCount, 20);
    scoreFactors.push({
      label: "Photos",
      value: photoScore,
      max: 20,
      icon: "📸",
    });
  }

  const gmbScore =
    scoreFactors.length > 0
      ? Math.round(
          (scoreFactors.reduce((sum, factor) => sum + (factor.value / factor.max) * 100, 0) /
            scoreFactors.length) as number
        )
      : 0;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success-700";
    if (score >= 60) return "text-warning-700";
    return "text-error-700";
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return "bg-success-50 border-success-200";
    if (score >= 60) return "bg-warning-50 border-warning-200";
    return "bg-error-50 border-error-200";
  };

  const getRankingBgColor = (health: number) => {
    if (health >= 60) return "bg-success-50 border-success-200";
    if (health >= 30) return "bg-warning-50 border-warning-200";
    return "bg-error-50 border-error-200";
  };

  return (
    <div className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className={`card m-0 rounded-none p-6 space-y-4 border-b border-slate-200 ${getScoreBgColor(gmbScore)}`}>
        {/* Header with business name */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{business.name}</h3>
            <p className="text-xs text-slate-500">
              {business.city && `${business.city}, `}
              {business.state}
            </p>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${getScoreColor(gmbScore)}`}>{gmbScore}</div>
            <div className="text-xs text-slate-500">GMB Score</div>
          </div>
        </div>

        {/* Quick GMB metrics - 5 columns */}
        <div className="grid grid-cols-5 gap-2 pt-2">
          {/* Rating */}
          <div className="text-center">
            {business.rating !== undefined && business.rating > 0 ? (
              <>
                <div className="text-lg mb-1">⭐</div>
                <div className="text-xs font-semibold text-slate-900">{business.rating.toFixed(1)}</div>
                <div className="text-xs text-slate-500">Rating</div>
              </>
            ) : (
              <>
                <div className="text-lg mb-1 opacity-30">⭐</div>
                <div className="text-xs font-semibold text-red-600">Missing</div>
                <div className="text-xs text-slate-500">Rating</div>
              </>
            )}
          </div>

          {/* Reviews */}
          <div className="text-center">
            {business.reviewCount !== undefined && business.reviewCount > 0 ? (
              <>
                <div className="text-lg mb-1">💬</div>
                <div className="text-xs font-semibold text-slate-900">{business.reviewCount}</div>
                <div className="text-xs text-slate-500">Reviews</div>
              </>
            ) : (
              <>
                <div className="text-lg mb-1 opacity-30">💬</div>
                <div className="text-xs font-semibold text-red-600">0</div>
                <div className="text-xs text-slate-500">Reviews</div>
              </>
            )}
          </div>

          {/* Photos */}
          <div className="text-center">
            {business.photoCount !== undefined && business.photoCount > 0 ? (
              <>
                <div className="text-lg mb-1">📸</div>
                <div className="text-xs font-semibold text-slate-900">{business.photoCount}</div>
                <div className="text-xs text-slate-500">Photos</div>
              </>
            ) : (
              <>
                <div className="text-lg mb-1 opacity-30">📸</div>
                <div className="text-xs font-semibold text-red-600">0</div>
                <div className="text-xs text-slate-500">Photos</div>
              </>
            )}
          </div>

          {/* Business Type */}
          <div className="text-center">
            {business.businessType ? (
              <>
                <div className="text-lg mb-1">🏪</div>
                <div className="text-xs font-semibold text-slate-900 capitalize line-clamp-2">
                  {business.businessType.replace(/_/g, " ")}
                </div>
                <div className="text-xs text-slate-500">Type</div>
              </>
            ) : (
              <>
                <div className="text-lg mb-1 opacity-30">🏪</div>
                <div className="text-xs font-semibold text-red-600">Missing</div>
                <div className="text-xs text-slate-500">Type</div>
              </>
            )}
          </div>

          {/* Opening Hours */}
          <div className="text-center">
            {business.currentlyOpen !== undefined ? (
              <>
                <div className="text-lg mb-1">{business.currentlyOpen ? "🟢" : "🔴"}</div>
                <div className="text-xs font-semibold text-slate-900">
                  {business.currentlyOpen ? "Open now" : "Closed"}
                </div>
                <div className="text-xs text-slate-500">Status</div>
              </>
            ) : (
              <>
                <div className="text-lg mb-1 opacity-30">🕐</div>
                <div className="text-xs font-semibold text-red-600">Missing</div>
                <div className="text-xs text-slate-500">Hours</div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Rankings section - only show when keyword is set */}
      {keyword && (
        <div className={`card m-0 rounded-none p-6 space-y-3 border-b border-slate-200 ${getRankingBgColor(gridHealth)}`}>
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900">Your Rankings for "{keyword}"</h4>
            {isSearching && <span className="text-xs text-slate-500">Scanning...</span>}
          </div>

          {appearances === 0 ? (
            <p className="text-xs text-slate-500">Run a scan to see your rankings</p>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {/* Grid Health */}
              <div className="rounded-lg p-3 bg-white border border-slate-200">
                <div className="text-xs text-slate-500 font-medium">Grid Health</div>
                <div className="text-2xl font-bold mt-1 text-slate-900">{gridHealth}%</div>
                <div className="text-xs text-slate-500 mt-1">of cells top 3</div>
              </div>

              {/* Best Rank */}
              <div className="rounded-lg p-3 bg-white border border-slate-200">
                <div className="text-xs text-slate-500 font-medium">Best Rank</div>
                <div className="text-2xl font-bold mt-1 text-slate-900">{bestRank ?? "—"}</div>
                <div className="text-xs text-slate-500 mt-1">Position</div>
              </div>

              {/* Average Rank */}
              <div className="rounded-lg p-3 bg-white border border-slate-200">
                <div className="text-xs text-slate-500 font-medium">Avg Rank</div>
                <div className="text-2xl font-bold mt-1 text-slate-900">{avgRank ?? "—"}</div>
                <div className="text-xs text-slate-500 mt-1">Across grid</div>
              </div>

              {/* Appears in */}
              <div className="rounded-lg p-3 bg-white border border-slate-200">
                <div className="text-xs text-slate-500 font-medium">Appears in</div>
                <div className="text-2xl font-bold mt-1 text-slate-900">{appearances}</div>
                <div className="text-xs text-slate-500 mt-1">of {totalCells} cells</div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
