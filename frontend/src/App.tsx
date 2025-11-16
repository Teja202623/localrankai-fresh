import { useState, useEffect } from 'react'
import { ProspectList } from './components/ProspectList'
import { ProspectDetail } from './components/ProspectDetail'
import { type Prospect } from './hooks/useProspects'
import './App.css'

interface HealthStatus {
  status: string;
  timestamp: string;
  service: string;
}

function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [healthLoading, setHealthLoading] = useState(true)
  const [healthError, setHealthError] = useState<string | null>(null)
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null)

  useEffect(() => {
    fetch('http://localhost:3001/health')
      .then(res => res.json())
      .then(data => {
        setHealth(data)
        setHealthLoading(false)
      })
      .catch(err => {
        setHealthError(err.message)
        setHealthLoading(false)
      })
  }, [])

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 LocalRankAI</h1>
        <p>CRM & SEO Management Platform</p>
      </header>

      <main className="App-main">
        <div className="status-section">
          <div className="status-card">
            <h2>Backend Status</h2>
            {healthLoading && <p>Checking backend...</p>}
            {healthError && <p className="error">Error: {healthError}</p>}
            {health && (
              <div className="health-info">
                <p>Status: <span className="success">✓ {health.status}</span></p>
                <p>Service: {health.service}</p>
                <p>Timestamp: {new Date(health.timestamp).toLocaleString()}</p>
              </div>
            )}
          </div>
        </div>

        <div className="content-section">
          <div className="prospects-panel">
            <ProspectList onSelectProspect={setSelectedProspect} />
          </div>

          {selectedProspect && (
            <div className="detail-panel">
              <ProspectDetail
                prospectId={selectedProspect.id}
                onClose={() => setSelectedProspect(null)}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default App
