import { useState, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { initiatePayment } from '../services/api'

export default function PaymentForm({ onPaymentInitiated }) {
  const [form, setForm] = useState({ sender_id: '', receiver_id: '', amount: '', note: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const idempotencyKey = useRef(uuidv4())

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.sender_id || !form.receiver_id || !form.amount) {
      setError('Sender ID, Receiver ID and Amount are required.')
      return
    }
    if (parseFloat(form.amount) <= 0) {
      setError('Amount must be greater than 0.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await initiatePayment({ ...form, amount: parseFloat(form.amount), idempotency_key: idempotencyKey.current })
      onPaymentInitiated(res.data)
      setForm({ sender_id: '', receiver_id: '', amount: '', note: '' })
      idempotencyKey.current = uuidv4()
    } catch (err) {
      setError(err.response?.data?.detail || 'Payment failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>Initiate Payment</h2>
      <div style={styles.form}>
        <input style={styles.input} name="sender_id" placeholder="Sender ID" value={form.sender_id} onChange={handleChange} />
        <input style={styles.input} name="receiver_id" placeholder="Receiver ID" value={form.receiver_id} onChange={handleChange} />
        <input style={styles.input} name="amount" placeholder="Amount (INR)" type="number" value={form.amount} onChange={handleChange} />
        <input style={styles.input} name="note" placeholder="Note (optional)" value={form.note} onChange={handleChange} />
        {error && <p style={styles.error}>{error}</p>}
        <button style={styles.button} onClick={handleSubmit} disabled={loading}>
          {loading ? 'Processing...' : 'Send Payment'}
        </button>
      </div>
    </div>
  )
}

const styles = {
  card: { background: '#1e1e2e', padding: '24px', borderRadius: '12px', marginBottom: '24px' },
  title: { color: '#cdd6f4', marginBottom: '16px', fontSize: '18px' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  input: { padding: '10px 14px', borderRadius: '8px', border: '1px solid #313244', background: '#181825', color: '#cdd6f4', fontSize: '14px' },
  button: { padding: '12px', borderRadius: '8px', background: '#89b4fa', color: '#1e1e2e', fontWeight: 'bold', border: 'none', cursor: 'pointer', fontSize: '15px' },
  error: { color: '#f38ba8', fontSize: '13px', margin: 0 }
}