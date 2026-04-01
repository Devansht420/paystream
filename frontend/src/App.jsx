import { useState } from 'react'
import PaymentForm from './components/PaymentForm'
import PaymentStatus from './components/PaymentStatus'
import Dashboard from './components/Dashboard'

export default function App() {
  const [payments, setPayments] = useState([])

  const handlePaymentInitiated = (payment) => {
    setPayments((prev) => [payment, ...prev])
  }

  return (
    <div style={styles.root}>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.logo}>⚡ PayStream</h1>
          <p style={styles.sub}>Distributed Payment Processing System</p>
        </div>
        <Dashboard />
        <PaymentForm onPaymentInitiated={handlePaymentInitiated} />
        <PaymentStatus payments={payments} />
      </div>
    </div>
  )
}

const styles = {
  root: { minHeight: '100vh', background: '#11111b', padding: '32px 16px', fontFamily: 'system-ui, sans-serif' },
  container: { maxWidth: '720px', margin: '0 auto' },
  header: { marginBottom: '32px' },
  logo: { color: '#89b4fa', fontSize: '28px', margin: 0 },
  sub: { color: '#6c7086', fontSize: '14px', marginTop: '4px' }
}
