import { http } from './http'

/** Parent emails. Sending goes through the backend's Email MCP integration. */
export const notificationService = {
  list: (params, opts) => http.get('/api/v1/notifications', params, opts),
  previewAttendanceWarning: (studentId, note, opts) =>
    http.post(`/api/v1/students/${studentId}/attendance-warning/preview`, { note: note || null }, opts),
  sendAttendanceWarning: (studentId, note) =>
    http.post(`/api/v1/students/${studentId}/attendance-warning`, { note: note || null }),

  // Daily review list: nothing is sent until the user approves.
  review: (params, opts) => http.get('/api/v1/attendance-warnings/review', params, opts),
  sendApproved: (studentIds, note) => http.post('/api/v1/attendance-warnings/send', { student_ids: studentIds, note: note || null }),
  skip: (studentId, reason, days) => http.post(`/api/v1/students/${studentId}/attendance-warning/skip`, { reason, days }),
  unskip: (studentId) => http.delete(`/api/v1/students/${studentId}/attendance-warning/skip`),
}
