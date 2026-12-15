import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/** Filters stored in the URL so they survive reloads, links and the back button. */
export function useQueryParams(defaults = {}) {
  const [params, setParams] = useSearchParams()
  const values = useMemo(() => {
    const out = { ...defaults }
    for (const [k, v] of params.entries()) out[k] = typeof defaults[k] === 'number' ? Number(v) : v
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])
  const update = useCallback(
    (patch) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [k, v] of Object.entries(patch)) {
            if (v === null || v === undefined || v === '' || v === defaults[k]) next.delete(k)
            else next.set(k, String(v))
          }
          return next
        },
        { replace: true },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setParams],
  )
  return [values, update]
}
