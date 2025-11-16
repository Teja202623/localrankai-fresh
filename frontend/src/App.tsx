import { useState, useEffect } from 'react'
import './App.css'

interface HealthStatus {
  status: string;
  timestamp: string;
  service: string;
}

function App() {
  const [health, setHealth] = useState<HealthStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('http://localhost:3001/health')
      .then(res => res.json())
      .then(data => {
        setHealth(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  return (
    <div className="App">
      <header className="App-header">
        <h1>LocalRankAI</h1>
        <p>Full-Stack Application</p>

        <div className="status-card">
          <h2>Backend Status</h2>
          {loading && <p>Checking backend...</p>}
          {error && <p className="error">Error: {error}</p>}
          {health && (
            <div className="health-info">
              <p>Status: <span className="success">{health.status}</span></p>
              <p>Service: {health.service}</p>
              <p>Timestamp: {new Date(health.timestamp).toLocaleString()}</p>
            </div>
          )}
        </div>
      </header>
    </div>
  )
}

export default App
