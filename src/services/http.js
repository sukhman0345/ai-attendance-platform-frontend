/**
 * HTTP client for the FastAPI backend. Every service file goes through here.
 * Sends the signed-in user's access token; a 401 signs the user out (SessionContext).
 */
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')

let authToken = null
let unauthorizedHandler = null

export function setAuthToken(token) {
  authToken = token
}

/** Called with the server's message when a signed-in request is rejected (expired or revoked session). */
export function onUnauthorized(handler) {
  unauthorizedHandler = handler
}

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }

  /** { 'phone': 'msg', 'parent.email': 'msg' } from FastAPI / service validation errors. */
  get fieldErrors() {
    const out = {}
    const list = Array.isArray(this.details) ? this.details : []
    for (const e of list) {
      if (e.loc) {
        const loc = e.loc.filter((p) => p !== 'body' && p !== 'query')
        out[loc.join('.')] = e.msg?.replace(/^Value error, /, '')
      } else if (e.field) {
        out[e.field] = e.error
      }
    }
    return out
  }
}

function buildUrl(path, params) {
  const url = new URL(`${API_BASE_URL}${path}`)
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v)
  })
  return url
}

export async function request(path, { method = 'GET', params, body, signal, auth = true } = {}) {
  const token = auth ? authToken : null
  let res
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError(0, 'network', 'Cannot reach the server. Make sure the backend is running.')
  }
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) {
    // Only for the token in use: a late reply for a previous session must not sign out the next one.
    if (res.status === 401 && token && token === authToken) unauthorizedHandler?.(data?.error?.message)
    if (data?.error) throw new ApiError(res.status, data.error.code, data.error.message, data.error.details)
    if (Array.isArray(data?.detail)) {
      throw new ApiError(res.status, 'validation_failed', 'Some fields need attention.', data.detail)
    }
    throw new ApiError(res.status, 'http_error', data?.detail || res.statusText || 'Request failed')
  }
  return data
}

export const http = {
  get: (path, params, opts) => request(path, { params, ...opts }),
  post: (path, body, opts) => request(path, { method: 'POST', body, ...opts }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path, params) => request(path, { method: 'DELETE', params }),
}
