import { http } from './http'

export const classService = {
  list: (params, opts) => http.get('/api/v1/classes', params, opts),
  get: (id, opts) => http.get(`/api/v1/classes/${id}`, null, opts),
  update: (id, data) => http.patch(`/api/v1/classes/${id}`, data),
  students: (id, opts) => http.get(`/api/v1/classes/${id}/students`, null, opts),
  timetable: (id, params, opts) => http.get(`/api/v1/classes/${id}/timetable`, params, opts),
  teachers: (params, opts) => http.get('/api/v1/classes/teachers', params, opts),
  subjects: (opts) => http.get('/api/v1/subjects', null, opts),
}
