import { http } from './http'

export const feeService = {
  list: (params, opts) => http.get('/api/v1/fees', params, opts),
  pending: (params, opts) => http.get('/api/v1/fees/pending', params, opts),
  collection: (opts) => http.get('/api/v1/fees/collection', null, opts),
  recordPayment: (feeId, payload) => http.post(`/api/v1/fees/${feeId}/payments`, payload),
}
