import type { BusinessSearchResult } from "../api/useBusinessSearch";

interface GMBHealthScoreProps {
  business: BusinessSearchResult | null;
  isLoading?: boolean;
}

export const GMBHealthScore = ({ business, isLoading }: GMBHealthScoreProps) => {
  if (!business) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="card p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">GMB Health Score</h3>
        <div className="animate-pulse space-y-3">
          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
          <div className="h-4 bg-slate-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  // Calculate health score based on available metrics
  const scoreFactors: { label: string; value: number; max: number; icon: string }[] = [];

  // Rating factor (0-5)
  if (business.rating !== undefined && business.rating > 0) {
    scoreFactors.push({
      label: "Rating",
      value: business.rating,
      max: 5,
      icon: "⭐",
    });
  }

  // Review count factor (scale: 0-100 reviews)
  if (business.reviewCount !== undefined) {
    const reviewScore = Math.min(business.reviewCount, 100);
    scoreFactors.push({
      label: "Reviews",
      value: reviewScore,
      max: 100,
      icon: "💬",
    });
  }

  // Photo count factor (scale: 0-20 photos)
  if (business.photoCount !== undefined) {
    const photoScore = Math.min(business.photoCount, 20);
    scoreFactors.push({
      label: "Photos",
      value: photoScore,
      max: 20,
      icon: "📸",
    });
  }

  // Calculate overall score (0-100)
  const overallScore =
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

  return (
    <div className={`card p-6 space-y-5 border ${getScoreBgColor(overallScore)}`}>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-slate-900">GMB Optimization Score</h3>
        <p className="text-xs text-slate-500">{business.name}</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-shrink-0">
          <div
            className={`text-4xl font-bold ${getScoreColor(overallScore)}`}
          >
            {overallScore}
          </div>
          <div className="text-xs text-slate-500 text-center">out of 100</div>
        </div>

        <div className="flex-1 space-y-2">
          <div className="w-full bg-slate-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                overallScore >= 80 ? "bg-success-600" : overallScore >= 60 ? "bg-warning-600" : "bg-error-600"
              }`}
              style={{ width: `${overallScore}%` }}
            ></div>
          </div>

          {overallScore >= 80 && (
            <p className="text-xs text-success-700 font-medium">Great GMB optimization</p>
          )}
          {overallScore >= 60 && overallScore < 80 && (
            <p className="text-xs text-warning-700 font-medium">Good - room to improve</p>
          )}
          {overallScore < 60 && (
            <p className="text-xs text-error-700 font-medium">Needs improvement</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-2 pt-3 border-t border-slate-200">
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

      <div className="space-y-2 pt-2 border-t border-slate-200">
        <h4 className="text-xs font-semibold text-slate-900">What needs fixing:</h4>
        <ul className="space-y-1 text-xs text-slate-500">
          {(!business.rating || business.rating === 0) && (
            <li className="text-red-600 font-medium">⚠️ No rating data - customers can't see your quality</li>
          )}
          {business.rating && business.rating < 4 && (
            <li>• Low rating - encourage happy customers to leave reviews</li>
          )}
          {(!business.reviewCount || business.reviewCount === 0) && (
            <li className="text-red-600 font-medium">⚠️ No reviews - critical for trust and visibility</li>
          )}
          {business.reviewCount && business.reviewCount < 10 && (
            <li>• Build your review base (you have {business.reviewCount}, aim for 10+)</li>
          )}
          {(!business.photoCount || business.photoCount === 0) && (
            <li className="text-red-600 font-medium">⚠️ No photos - increases clicks and inquiries by up to 35%</li>
          )}
          {business.photoCount && business.photoCount < 10 && (
            <li>• Add more photos (you have {business.photoCount}, aim for 10+ high-quality images)</li>
          )}
          {!business.businessType && (
            <li className="text-red-600 font-medium">⚠️ Business type not set - helps Google categorize you correctly</li>
          )}
          {business.currentlyOpen === undefined && (
            <li className="text-red-600 font-medium">⚠️ Hours not configured - customers can't find your operating times</li>
          )}
          {business.rating && business.photoCount && business.photoCount >= 10 && business.reviewCount && business.reviewCount >= 10 && business.businessType && business.currentlyOpen !== undefined && (
            <li className="text-green-600 font-medium">✓ Profile is well-optimized! Keep it fresh with regular updates</li>
          )}
        </ul>
      </div>
    </div>
  );
};
