import { http } from './http'

export const studentService = {
  list: (params, opts) => http.get('/api/v1/students', params, opts),
  get: (id, opts) => http.get(`/api/v1/students/${id}`, null, opts),
  create: (data) => http.post('/api/v1/students', data),
  update: (id, data) => http.patch(`/api/v1/students/${id}`, data),
  deactivate: (id) => http.delete(`/api/v1/students/${id}`),
  attendance: (id, params, opts) => http.get(`/api/v1/students/${id}/attendance`, params, opts),
  fees: (id, opts) => http.get(`/api/v1/students/${id}/fees`, null, opts),
  results: (id, params, opts) => http.get(`/api/v1/students/${id}/results`, params, opts),
}

export const parentService = {
  get: (id, opts) => http.get(`/api/v1/parents/${id}`, null, opts),
  update: (id, data) => http.patch(`/api/v1/parents/${id}`, data),
}
