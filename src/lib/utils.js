import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('en-IN')
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const weekday = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/** Parse an ISO date (YYYY-MM-DD) as a local date, avoiding timezone shifts. */
export function parseDate(value) {
  if (!value) return null
  if (value instanceof Date) return value
  const [y, m, d] = String(value).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const formatINR = (v) => (v == null ? '—' : inr.format(v))
export const formatNumber = (v) => (v == null ? '—' : num.format(v))
export const formatPct = (v, digits = 1) => (v == null ? '—' : `${Number(v).toFixed(digits).replace(/\.0$/, '')}%`)
export const formatDate = (v) => (v ? dateFmt.format(parseDate(v)) : '—')
export const formatShortDate = (v) => (v ? shortDate.format(parseDate(v)) : '—')
export const formatLongDate = (v) => (v ? weekday.format(parseDate(v)) : '—')

export function formatDateTime(v) {
  if (!v) return '—'
  return new Date(v).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export function toISODate(d) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** C10A -> "10A"; with prefix -> "Class 10A". */
export function classLabel(classId, withPrefix = false) {
  if (!classId) return '—'
  const m = /^C0?(\d{1,2})([A-Z])$/.exec(classId)
  const label = m ? `${m[1]}${m[2]}` : classId
  return withPrefix ? `Class ${label}` : label
}

export function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')
}

export function fullName(person) {
  return person ? `${person.first_name} ${person.last_name}` : ''
}

/** Download rows (array of objects) as a CSV file. */
export function downloadCSV(filename, rows, columns) {
  const cols = columns ?? Object.keys(rows[0] ?? {}).map((key) => ({ key, label: key }))
  const esc = (v) => {
    const s = v == null ? '' : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const csv = [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(r[c.key])).join(','))]
  const url = URL.createObjectURL(new Blob([csv.join('\n')], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: filename })
  a.click()
  URL.revokeObjectURL(url)
}
