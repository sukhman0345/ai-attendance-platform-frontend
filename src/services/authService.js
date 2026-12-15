import { http } from './http'

export const authService = {
  login: (username, password) => http.post('/api/v1/auth/login', { username, password }, { auth: false }),
  me: (opts) => http.get('/api/v1/auth/me', null, opts),
  changePassword: (current_password, new_password) =>
    http.post('/api/v1/auth/change-password', { current_password, new_password }),
}
