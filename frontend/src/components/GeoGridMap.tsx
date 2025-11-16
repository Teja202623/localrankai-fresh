import { useState } from 'react'
import { useGeoGrids, type GeoGrid } from '../hooks/useGeoGrids'
import './GeoGridMap.css'

interface GeoGridMapProps {
  prospectId: string
}

export function GeoGridMap({ prospectId }: GeoGridMapProps) {
  const { grids, coverage, unhealthyGrids, loading, error, createGrid, deleteGrid } =
    useGeoGrids(prospectId)
  const [selectedGrid, setSelectedGrid] = useState<GeoGrid | null>(null)
  const [isCreatingGrid, setIsCreatingGrid] = useState(false)
  const [newGridForm, setNewGridForm] = useState({
    latitude: 0,
    longitude: 0,
    radius: 25,
    gridHealth: 50,
  })

  const handleCreateGrid = async () => {
    if (newGridForm.latitude === 0 && newGridForm.longitude === 0) {
      alert('Please enter valid coordinates')
      return
    }

    try {
      await createGrid({
        latitude: newGridForm.latitude,
        longitude: newGridForm.longitude,
        radius: newGridForm.radius,
        gridHealth: newGridForm.gridHealth,
        coverage: 0,
        competitorsCount: 0,
        marketShare: 0,
      })
      setNewGridForm({
        latitude: 0,
        longitude: 0,
        radius: 25,
        gridHealth: 50,
      })
      setIsCreatingGrid(false)
    } catch (err) {
      alert(`Failed to create grid: ${err instanceof Error ? err.message : 'Unknown error'}`)
    }
  }

  const handleDeleteGrid = async (gridId: string) => {
    if (confirm('Are you sure you want to delete this grid?')) {
      try {
        await deleteGrid(gridId)
        setSelectedGrid(null)
      } catch (err) {
        alert(`Failed to delete grid: ${err instanceof Error ? err.message : 'Unknown error'}`)
      }
    }
  }

  const getHealthColor = (health: number) => {
    if (health >= 80) return '#22c55e' // green
    if (health >= 60) return '#eab308' // yellow
    if (health >= 40) return '#f97316' // orange
    return '#ef4444' // red
  }

  const getHealthLabel = (health: number) => {
    if (health >= 80) return 'Excellent'
    if (health >= 60) return 'Good'
    if (health >= 40) return 'Fair'
    return 'Poor'
  }

  if (loading && grids.length === 0) {
    return <div className="geo-grid-loading">Loading geographic grids...</div>
  }

  return (
    <div className="geo-grid-container">
      {error && <div className="geo-grid-error">{error}</div>}

      {/* Coverage Summary */}
      {coverage && (
        <div className="coverage-summary">
          <div className="summary-header">
            <h3>Geographic Coverage Summary</h3>
            <button className="btn-new-grid" onClick={() => setIsCreatingGrid(!isCreatingGrid)}>
              {isCreatingGrid ? 'Cancel' : '+ New Grid'}
            </button>
          </div>

          <div className="summary-stats">
            <div className="stat-card">
              <div className="stat-label">Total Grids</div>
              <div className="stat-value">{coverage.totalGrids}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Average Health</div>
              <div
                className="stat-value"
                style={{ color: getHealthColor(coverage.avgHealth) }}
              >
                {coverage.avgHealth.toFixed(0)}%
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Coverage Area</div>
              <div className="stat-value">{coverage.totalCoverage.toFixed(0)} sq mi</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg Competitors</div>
              <div className="stat-value">{coverage.avgCompetitors.toFixed(0)}</div>
            </div>
            <div className="stat-card alert">
              <div className="stat-label">Unhealthy Grids</div>
              <div className="stat-value">{coverage.unhealthyGridCount}</div>
            </div>
            <div className="stat-card success">
              <div className="stat-label">Healthy Grids</div>
              <div className="stat-value">{coverage.healthyGridCount}</div>
            </div>
          </div>
        </div>
      )}

      {/* Create Grid Form */}
      {isCreatingGrid && (
        <div className="create-grid-form">
          <h4>Create New Geographic Grid</h4>
          <div className="form-row">
            <div className="form-group">
              <label>Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={newGridForm.latitude}
                onChange={(e) => setNewGridForm({ ...newGridForm, latitude: parseFloat(e.target.value) })}
                placeholder="e.g., 40.7128"
              />
            </div>
            <div className="form-group">
              <label>Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={newGridForm.longitude}
                onChange={(e) => setNewGridForm({ ...newGridForm, longitude: parseFloat(e.target.value) })}
                placeholder="e.g., -74.0060"
              />
            </div>
            <div className="form-group">
              <label>Radius (miles)</label>
              <input
                type="number"
                min="1"
                value={newGridForm.radius}
                onChange={(e) => setNewGridForm({ ...newGridForm, radius: parseInt(e.target.value) })}
              />
            </div>
            <div className="form-group">
              <label>Initial Health (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                value={newGridForm.gridHealth}
                onChange={(e) => setNewGridForm({ ...newGridForm, gridHealth: parseInt(e.target.value) })}
              />
            </div>
          </div>
          <button className="btn-create" onClick={handleCreateGrid}>
            Create Grid
          </button>
        </div>
      )}

      {/* Grids Map Visualization */}
      <div className="grids-map-section">
        <h3>Grid Locations & Health</h3>
        {grids.length === 0 ? (
          <p className="empty-state">No geographic grids created yet. Create one to get started!</p>
        ) : (
          <div className="grids-map-container">
            <div className="map-canvas">
              {/* SVG Map Visualization */}
              <svg width="100%" height="400" className="map-svg">
                <defs>
                  <linearGradient id="gridGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(102, 126, 234, 0.1)" />
                    <stop offset="100%" stopColor="rgba(118, 75, 162, 0.1)" />
                  </linearGradient>
                </defs>

                {/* Background */}
                <rect width="100%" height="100%" fill="url(#gridGradient)" />

                {/* Grid markers */}
                {grids.map((grid) => {
                  // Normalize coordinates to SVG space (0-100 range)
                  // This is a simplified visualization - in production you'd use a proper mapping library
                  const xPercent = ((grid.longitude + 180) / 360) * 100
                  const yPercent = ((90 - grid.latitude) / 180) * 100
                  const health = grid.gridHealth

                  return (
                    <g
                      key={grid.id}
                      onClick={() => setSelectedGrid(grid)}
                      className="grid-marker-group"
                      style={{ cursor: 'pointer' }}
                    >
                      {/* Circle for coverage area */}
                      <circle
                        cx={`${xPercent}%`}
                        cy={`${yPercent}%`}
                        r="4%"
                        fill="none"
                        stroke={getHealthColor(health)}
                        strokeWidth="1"
                        opacity="0.3"
                      />

                      {/* Center dot */}
                      <circle
                        cx={`${xPercent}%`}
                        cy={`${yPercent}%`}
                        r="1.5%"
                        fill={getHealthColor(health)}
                        className={`grid-dot ${selectedGrid?.id === grid.id ? 'selected' : ''}`}
                      />

                      {/* Label */}
                      <text
                        x={`${xPercent}%`}
                        y={`${Math.max(5, yPercent - 8)}%`}
                        textAnchor="middle"
                        className="grid-label"
                        fill={getHealthColor(health)}
                        fontSize="12"
                        fontWeight="600"
                      >
                        {health.toFixed(0)}%
                      </text>
                    </g>
                  )
                })}
              </svg>

              {/* Map Legend */}
              <div className="map-legend">
                <div className="legend-title">Health Status</div>
                <div className="legend-items">
                  <div className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: '#22c55e' }}></div>
                    <span>Excellent (80-100)</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: '#eab308' }}></div>
                    <span>Good (60-80)</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: '#f97316' }}></div>
                    <span>Fair (40-60)</span>
                  </div>
                  <div className="legend-item">
                    <div className="legend-color" style={{ backgroundColor: '#ef4444' }}></div>
                    <span>Poor (&lt;40)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Grid List */}
      <div className="grids-list-section">
        <h3>All Grids</h3>
        {grids.length === 0 ? (
          <p className="empty-state">No grids available</p>
        ) : (
          <div className="grids-list">
            {grids.map((grid) => (
              <div
                key={grid.id}
                className={`grid-card ${selectedGrid?.id === grid.id ? 'selected' : ''}`}
                onClick={() => setSelectedGrid(grid)}
              >
                <div className="grid-card-header">
                  <div className="grid-location">
                    <span className="location-icon">📍</span>
                    <div className="coordinates">
                      <div className="coord-label">
                        {grid.latitude.toFixed(4)}, {grid.longitude.toFixed(4)}
                      </div>
                      <div className="coord-radius">{grid.radius || 25} mile radius</div>
                    </div>
                  </div>
                  <div
                    className="health-badge"
                    style={{ backgroundColor: getHealthColor(grid.gridHealth) }}
                  >
                    <div className="health-value">{grid.gridHealth.toFixed(0)}%</div>
                    <div className="health-label">{getHealthLabel(grid.gridHealth)}</div>
                  </div>
                </div>

                <div className="grid-card-body">
                  <div className="grid-stat">
                    <span className="stat-icon">🏢</span>
                    <span className="stat-text">{grid.competitorsCount || 0} competitors</span>
                  </div>
                  <div className="grid-stat">
                    <span className="stat-icon">📊</span>
                    <span className="stat-text">{(grid.marketShare || 0).toFixed(1)}% market share</span>
                  </div>
                  <div className="grid-stat">
                    <span className="stat-icon">🗓️</span>
                    <span className="stat-text">Updated: {new Date(grid.lastUpdated).toLocaleDateString()}</span>
                  </div>
                </div>

                {selectedGrid?.id === grid.id && (
                  <div className="grid-card-actions">
                    <button className="btn-view" onClick={() => alert('View grid details - feature coming soon')}>
                      View Details
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDeleteGrid(grid.id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Unhealthy Grids Alert */}
      {unhealthyGrids.length > 0 && (
        <div className="unhealthy-grids-section">
          <h3>⚠️ Grids Needing Attention</h3>
          <div className="unhealthy-list">
            {unhealthyGrids.map((grid) => (
              <div key={grid.id} className="unhealthy-item">
                <div className="unhealthy-info">
                  <div className="unhealthy-location">
                    {grid.latitude.toFixed(4)}, {grid.longitude.toFixed(4)}
                  </div>
                  <div className="unhealthy-health">Health: {grid.gridHealth.toFixed(0)}%</div>
                </div>
                <button
                  className="btn-investigate"
                  onClick={() => setSelectedGrid(grid)}
                >
                  Investigate
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
