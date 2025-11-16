import { useState } from 'react'
import { useRankings } from '../hooks/useRankings'
import './RankingsDashboard.css'

interface RankingsDashboardProps {
  prospectId: string
  websiteUrl?: string
}

export function RankingsDashboard({ prospectId, websiteUrl }: RankingsDashboardProps) {
  const { keywords, metrics, snapshot, trend, opportunities, threats, loading, error, updateRankings } =
    useRankings(prospectId)
  const [activeTab, setActiveTab] = useState<'overview' | 'keywords' | 'opportunities' | 'threats'>('overview')
  const [isUpdating, setIsUpdating] = useState(false)

  const handleUpdateRankings = async () => {
    setIsUpdating(true)
    try {
      await updateRankings(websiteUrl)
      alert('Rankings updated successfully!')
    } catch (err) {
      alert(`Failed to update rankings: ${err instanceof Error ? err.message : 'Unknown error'}`)
    } finally {
      setIsUpdating(false)
    }
  }

  if (loading && keywords.length === 0) {
    return <div className="rankings-loading">Loading rankings data...</div>
  }

  return (
    <div className="rankings-dashboard">
      <div className="rankings-header">
        <div>
          <h2>Rankings & SEO</h2>
          <p>Track keyword rankings and SEO performance</p>
        </div>
        <button className="btn-update" onClick={handleUpdateRankings} disabled={isUpdating}>
          {isUpdating ? 'Updating...' : 'Update Rankings'}
        </button>
      </div>

      {error && <div className="rankings-error">{error}</div>}

      {/* Overview Cards */}
      {metrics && (
        <div className="rankings-metrics">
          <div className="metric-card">
            <div className="metric-label">Total Keywords</div>
            <div className="metric-value">{metrics.totalKeywords}</div>
          </div>
          <div className="metric-card highlight">
            <div className="metric-label">Top 10</div>
            <div className="metric-value">{metrics.top10}</div>
            <div className="metric-change">
              {trend?.days30.top10Change ? (
                <span className={trend.days30.top10Change > 0 ? 'positive' : 'negative'}>
                  {trend.days30.top10Change > 0 ? '+' : ''}
                  {trend.days30.top10Change} (30d)
                </span>
              ) : null}
            </div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Top 20</div>
            <div className="metric-value">{metrics.top20}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Top 50</div>
            <div className="metric-value">{metrics.top50}</div>
          </div>
          <div className="metric-card">
            <div className="metric-label">Avg Rank</div>
            <div className="metric-value">
              {metrics.avgRank ? metrics.avgRank.toFixed(1) : 'N/A'}
            </div>
          </div>
        </div>
      )}

      {/* Trend Summary */}
      {trend && (
        <div className="rankings-trend">
          <div className="trend-period">
            <h4>30-Day Trend</h4>
            <div className={`trend-indicator ${trend.days30.trend}`}>
              {trend.days30.trend === 'improving' && '📈 Improving'}
              {trend.days30.trend === 'declining' && '📉 Declining'}
              {trend.days30.trend === 'stable' && '➡️ Stable'}
              {trend.days30.trend === 'no_data' && '⚠️ No Data'}
            </div>
            {trend.days30.avgRankChange && (
              <p>Average rank change: {trend.days30.avgRankChange > 0 ? '+' : ''}{trend.days30.avgRankChange.toFixed(2)}</p>
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="rankings-tabs">
        <div className="tabs-header">
          <button
            className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button
            className={`tab-button ${activeTab === 'keywords' ? 'active' : ''}`}
            onClick={() => setActiveTab('keywords')}
          >
            Keywords ({keywords.length})
          </button>
          {opportunities.length > 0 && (
            <button
              className={`tab-button ${activeTab === 'opportunities' ? 'active' : ''}`}
              onClick={() => setActiveTab('opportunities')}
            >
              Opportunities ({opportunities.length})
            </button>
          )}
          {threats.length > 0 && (
            <button
              className={`tab-button ${activeTab === 'threats' ? 'active' : ''}`}
              onClick={() => setActiveTab('threats')}
            >
              Threats ({threats.length})
            </button>
          )}
        </div>

        <div className="tabs-content">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="tab-pane">
              {snapshot && (
                <div className="snapshot-info">
                  <h4>Latest Snapshot</h4>
                  <p>Captured: {new Date(snapshot.date).toLocaleDateString()}</p>
                  <div className="snapshot-details">
                    <div>Top 10: {snapshot.top10Count}</div>
                    <div>Top 20: {snapshot.top20Count}</div>
                    <div>Top 50: {snapshot.top50Count}</div>
                    <div>Top 100: {snapshot.top100Count}</div>
                  </div>
                </div>
              )}
              {trend && (
                <div className="trend-details">
                  <h4>Trend Comparison</h4>
                  <div className="trend-comparison">
                    <div className="trend-box">
                      <span>7 Days</span>
                      <span className={`trend-badge ${trend.days7.trend}`}>{trend.days7.trend}</span>
                    </div>
                    <div className="trend-box">
                      <span>30 Days</span>
                      <span className={`trend-badge ${trend.days30.trend}`}>{trend.days30.trend}</span>
                    </div>
                    <div className="trend-box">
                      <span>90 Days</span>
                      <span className={`trend-badge ${trend.days90.trend}`}>{trend.days90.trend}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Keywords Tab */}
          {activeTab === 'keywords' && (
            <div className="tab-pane">
              {keywords.length === 0 ? (
                <p className="empty-state">No keywords tracked yet</p>
              ) : (
                <div className="keywords-table">
                  <div className="table-header">
                    <div className="col-keyword">Keyword</div>
                    <div className="col-rank">Rank</div>
                    <div className="col-volume">Search Volume</div>
                    <div className="col-difficulty">Difficulty</div>
                  </div>
                  {keywords.map((keyword) => (
                    <div key={keyword.id} className="table-row">
                      <div className="col-keyword">{keyword.keyword}</div>
                      <div className="col-rank">
                        {keyword.currentRank ? (
                          <span className={`rank-badge rank-${Math.min(Math.floor(keyword.currentRank / 10) + 1, 10)}`}>
                            #{keyword.currentRank}
                          </span>
                        ) : (
                          <span className="rank-unranked">Unranked</span>
                        )}
                      </div>
                      <div className="col-volume">{keyword.searchVolume ? keyword.searchVolume.toLocaleString() : '—'}</div>
                      <div className="col-difficulty">
                        {keyword.difficulty ? (
                          <div className="difficulty-bar">
                            <div
                              className="difficulty-fill"
                              style={{
                                width: `${keyword.difficulty}%`,
                                backgroundColor: keyword.difficulty > 75 ? '#ef4444' : keyword.difficulty > 40 ? '#f97316' : '#22c55e',
                              }}
                            ></div>
                            <span>{keyword.difficulty.toFixed(0)}</span>
                          </div>
                        ) : (
                          '—'
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Opportunities Tab */}
          {activeTab === 'opportunities' && (
            <div className="tab-pane">
              {opportunities.length === 0 ? (
                <p className="empty-state">No ranking opportunities at this time</p>
              ) : (
                <div className="opportunities-list">
                  <p className="section-hint">Keywords within reach of top 10 ranking</p>
                  {opportunities.map((keyword) => (
                    <div key={keyword.id} className="opportunity-card">
                      <div className="opportunity-header">
                        <div className="opportunity-keyword">{keyword.keyword}</div>
                        <div className={`rank-badge rank-${Math.min(Math.floor((keyword.currentRank || 0) / 10) + 1, 10)}`}>
                          #{keyword.currentRank}
                        </div>
                      </div>
                      <div className="opportunity-metrics">
                        <span>Volume: {keyword.searchVolume?.toLocaleString() || '—'}</span>
                        <span>Difficulty: {keyword.difficulty?.toFixed(0) || '—'}%</span>
                      </div>
                      <div className="opportunity-progress">
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${100 - ((keyword.currentRank || 0) - 10) * 5}%` }}></div>
                        </div>
                        <span className="progress-text">Need ~{(keyword.currentRank || 0) - 10} positions to reach top 10</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Threats Tab */}
          {activeTab === 'threats' && (
            <div className="tab-pane">
              {threats.length === 0 ? (
                <p className="empty-state">No ranking threats detected</p>
              ) : (
                <div className="threats-list">
                  <p className="section-hint">Keywords dropping in rankings (7-day period)</p>
                  {threats.map((keyword) => (
                    <div key={keyword.id} className="threat-card">
                      <div className="threat-header">
                        <div className="threat-keyword">{keyword.keyword}</div>
                        <div className="threat-indicator">⚠️ Dropping</div>
                      </div>
                      <div className="threat-metrics">
                        <span>Current Rank: #{keyword.currentRank || '—'}</span>
                        <span>Volume: {keyword.searchVolume?.toLocaleString() || '—'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
