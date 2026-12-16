import { http } from './http'

export const feeService = {
  list: (params, opts) => http.get('/api/v1/fees', params, opts),
  pending: (params, opts) => http.get('/api/v1/fees/pending', params, opts),
  collection: (opts) => http.get('/api/v1/fees/collection', null, opts),
  payments: (params, opts) => http.get('/api/v1/fees/payments', params, opts),
  paymentMethods: (opts) => http.get('/api/v1/fees/payment-methods', null, opts),
  structure: (params, opts) => http.get('/api/v1/fees/structure', params, opts),
  setStructure: (payload) => http.put('/api/v1/fees/structure', payload),
  quote: (params, opts) => http.get('/api/v1/fees/quote', params, opts),
  recordPayment: (feeId, payload) => http.post(`/api/v1/fees/${feeId}/payments`, payload),
  recordStudentPayment: (studentId, payload) => http.post(`/api/v1/fees/students/${studentId}/payments`, payload),
  setPlan: (studentId, plan) => http.put(`/api/v1/fees/students/${studentId}/plan`, { plan }),
}
