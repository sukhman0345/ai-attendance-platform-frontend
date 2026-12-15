import { http } from './http'

export const reportService = {
  lowAttendance: (params, opts) => http.get('/api/v1/analytics/low-attendance', params, opts),
  declining: (params, opts) => http.get('/api/v1/analytics/declining-attendance', params, opts),
  frequentAbsentees: (params, opts) => http.get('/api/v1/analytics/frequent-absentees', params, opts),
  atRisk: (params, opts) => http.get('/api/v1/analytics/at-risk', params, opts),
  classAttendance: (params, opts) => http.get('/api/v1/analytics/class-attendance', params, opts),
}
