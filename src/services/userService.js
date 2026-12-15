import { http } from './http'

/** Sign-in accounts. Admins only. */
export const userService = {
  list: (params, opts) => http.get('/api/v1/users', params, opts),
  create: (data) => http.post('/api/v1/users', data),
  update: (id, data) => http.patch(`/api/v1/users/${id}`, data),
  resetPassword: (id, new_password) => http.post(`/api/v1/users/${id}/reset-password`, { new_password }),
}
