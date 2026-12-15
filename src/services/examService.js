import { http } from './http'

export const examService = {
  list: (params, opts) => http.get('/api/v1/exams', params, opts),
  summary: (params, opts) => http.get('/api/v1/exams/summary', params, opts),
  topStudents: (params, opts) => http.get('/api/v1/exams/top-students', params, opts),
  saveResult: (payload) => http.post('/api/v1/results', payload),
  updateResult: (id, payload) => http.patch(`/api/v1/results/${id}`, payload),
}
