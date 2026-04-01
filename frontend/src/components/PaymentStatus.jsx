import { useState, useEffect } from 'react'
import { getPaymentStatus } from '../services/api'

const statusColors = {
  PROCESSING: '#f9e2af',
  SUCCESS: '#a6e3a1',
  FAILED: '#f38ba8',
  FLAGGED: '#fab387'
}

export default function PaymentStatus({ payments }) {
  const [statuses, setStatuses] = useState({})

  useEffect(() => {
    const poll = async () => {
      const updates = {}
      for (const p of payments) {
        try {
          const res = await getPaymentStatus(p.payment_id)
          updates[p.payment_id] = res.data
        } catch {
          updates[p.payment_id] = p
        }
      }
      setStatuses(updates)
    }

    poll()
    const interval = setInterval(poll, 3000)
    return () => clearInterval(interval)
  }, [payments])

  if (payments.length === 0) return null

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Live Payment Status</h2>
      <div style={styles.list}>
        {payments.map((p) => {
          const data = statuses[p.payment_id] || p
          return (
            <div key={p.payment_id} style={styles.item}>
              <div style={styles.row}>
                <span style={styles.id}>{p.payment_id.slice(0, 8)}...</span>
                <span style={{ ...styles.badge, color: statusColors[data.status] || '#cdd6f4' }}>{data.status}</span>
              </div>
              <div style={styles.meta}>
                {data.sender_id} → {data.receiver_id} &nbsp;|&nbsp; ₹{data.amount} {data.currency}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  card: { background: '#1e1e2e', padding: '24px', borderRadius: '12px', marginBottom: '24px' },
  title: { color: '#cdd6f4', marginBottom: '16px', fontSize: '18px' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  item: { background: '#181825', padding: '12px 16px', borderRadius: '8px' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  id: { color: '#89b4fa', fontFamily: 'monospace', fontSize: '13px' },
  badge: { fontWeight: 'bold', fontSize: '13px' },
  meta: { color: '#6c7086', fontSize: '12px', marginTop: '4px' }
}
