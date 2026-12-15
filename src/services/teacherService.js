import { http } from './http'

export const teacherService = {
  list: (params, opts) => http.get('/api/v1/teachers', params, opts),
  get: (id, opts) => http.get(`/api/v1/teachers/${id}`, null, opts),
  create: (data) => http.post('/api/v1/teachers', data),
  update: (id, data) => http.patch(`/api/v1/teachers/${id}`, data),
  timetable: (id, params, opts) => http.get(`/api/v1/teachers/${id}/timetable`, params, opts),
}
