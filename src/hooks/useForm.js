import { useCallback, useState } from 'react'
import { ApiError } from '@/services/http'

/**
 * Minimal form state: values, field errors from the API, and a submit wrapper.
 *   const form = useForm(initial)
 *   <Input {...form.field('first_name')} />
 *   form.submit(async (values) => service.create(values))
 */
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const setValue = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e))
  }, [])

  const field = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: (e) => setValue(name, e.target.type === 'checkbox' ? e.target.checked : e.target.value),
  })

  const submit = async (fn) => {
    setSubmitting(true)
    setFormError(null)
    setErrors({})
    try {
      return await fn(values)
    } catch (err) {
      if (err instanceof ApiError) {
        const fe = err.fieldErrors
        setErrors(fe)
        setFormError(Object.keys(fe).length ? 'Please correct the highlighted fields.' : err.message)
      } else {
        setFormError('Unexpected error. Please try again.')
      }
      return undefined
    } finally {
      setSubmitting(false)
    }
  }

  return { values, setValues, setValue, field, errors, setErrors, formError, submitting, submit, reset: () => setValues(initial) }
}

/** Drop empty strings; optionally keep only fields that changed from `original`. */
export function cleanPayload(values, original) {
  const out = {}
  for (const [k, v] of Object.entries(values)) {
    const value = typeof v === 'string' ? v.trim() : v
    if (original) {
      if ((original[k] ?? '') !== (value ?? '')) out[k] = value === '' ? null : value
    } else if (value !== '' && value !== null && value !== undefined) {
      out[k] = value
    }
  }
  return out
}
