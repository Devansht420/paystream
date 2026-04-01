import axios from 'axios'

const gateway = axios.create({ baseURL: 'http://localhost:8000/api/v1' })
const processor = axios.create({ baseURL: 'http://localhost:8080/api/v1' })

export const initiatePayment = (payload) => gateway.post('/payments', payload)
export const getPaymentStatus = (id) => gateway.get(`/payments/${id}`)
export const getStats = () => processor.get('/stats')
