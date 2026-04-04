import axios from 'axios'

const gateway = axios.create({ baseURL: import.meta.env.VITE_GATEWAY_URL || 'http://localhost:8000/api/v1' })
const processor = axios.create({ baseURL: import.meta.env.VITE_PROCESSOR_URL || 'http://localhost:8080/api/v1' })

export const initiatePayment = (payload) => {
  const { idempotency_key, ...body } = payload
  return gateway.post('/payments', body, {
    headers: { 'Idempotency-Key': idempotency_key }
  })
}

export const getPaymentStatus = (id) => gateway.get(`/payments/${id}`)
export const getStats = () => processor.get('/stats')