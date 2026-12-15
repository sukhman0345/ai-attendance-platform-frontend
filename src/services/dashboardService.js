import { http } from './http'

export const dashboardService = {
  summary: (opts) => http.get('/api/v1/analytics/summary', null, opts),
  attendanceTrend: (days = 30, params = {}, opts) =>
    http.get('/api/v1/analytics/attendance-trend', { days, ...params }, opts),
  feeCollection: (opts) => http.get('/api/v1/fees/collection', null, opts),
  recentAdmissions: (limit = 6, opts) => http.get('/api/v1/students', { sort: 'recent', limit }, opts),
  upcomingExams: (opts) => http.get('/api/v1/exams', { status: 'scheduled' }, opts),
  /** Audit trail is admin-only; teachers simply get an empty list. */
  recentActivity: async (limit = 8, opts) => {
    try {
      return await http.get('/api/v1/audit-logs', { limit }, opts)
    } catch (err) {
      if (err.status === 403) return []
      throw err
    }
  },
}
