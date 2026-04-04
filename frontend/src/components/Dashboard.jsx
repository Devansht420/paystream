import { useState, useEffect } from 'react'
import { getStats } from '../services/api'

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [fetchError, setFetchError] = useState(null)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getStats()
        setStats(res.data)
        setFetchError(null)
      } catch {
        setFetchError('Could not reach processor')
      }
    }
    fetchStats()
    const interval = setInterval(fetchStats, 5000)
    return () => clearInterval(interval)
  }, [])

  if (fetchError) return (
    <div style={styles.card}>
      <h2 style={styles.title}>Dashboard</h2>
      <p style={styles.empty}>⚠️ {fetchError} — retrying every 5s</p>
    </div>
  )

  if (!stats) return (
    <div style={styles.card}>
      <h2 style={styles.title}>Dashboard</h2>
      <p style={styles.empty}>Connecting to processor...</p>
    </div>
  )

  const items = [
    { label: 'Total Volume', value: `₹${Number(stats.total_volume).toLocaleString('en-IN')}`, color: '#89b4fa' },
    { label: 'Success', value: stats.success_count, color: '#a6e3a1' },
    { label: 'Failed', value: stats.failed_count, color: '#f38ba8' },
    { label: 'Flagged', value: stats.flagged_count, color: '#fab387' },
  ]

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Dashboard</h2>
      <div style={styles.grid}>
        {items.map((item) => (
          <div key={item.label} style={styles.stat}>
            <div style={{ ...styles.value, color: item.color }}>{item.value}</div>
            <div style={styles.label}>{item.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

const styles = {
  card: { background: '#1e1e2e', padding: '24px', borderRadius: '12px', marginBottom: '24px' },
  title: { color: '#cdd6f4', marginBottom: '16px', fontSize: '18px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' },
  stat: { background: '#181825', padding: '16px', borderRadius: '8px', textAlign: 'center' },
  value: { fontSize: '22px', fontWeight: 'bold' },
  label: { color: '#6c7086', fontSize: '12px', marginTop: '4px' },
  empty: { color: '#6c7086', fontSize: '14px' }
}