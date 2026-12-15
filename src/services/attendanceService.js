import { http } from './http'

export const attendanceService = {
  classDay: (classId, date, opts) => http.get(`/api/v1/classes/${classId}/attendance`, { date }, opts),
  mark: (payload) => http.post('/api/v1/attendance/mark', payload),
  update: (id, payload) => http.patch(`/api/v1/attendance/${id}`, payload),
  trend: (params, opts) => http.get('/api/v1/analytics/attendance-trend', params, opts),
  classOverview: (params, opts) => http.get('/api/v1/analytics/class-attendance', params, opts),
}
