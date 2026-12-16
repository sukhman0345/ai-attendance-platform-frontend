import { http } from './http'

export const feedbackService = {
  submit: (payload) => http.post('/api/v1/feedback', payload),
  list: (params, opts) => http.get('/api/v1/feedback', params, opts),
  setStatus: (id, status) => http.patch(`/api/v1/feedback/${id}`, { status }),
}
