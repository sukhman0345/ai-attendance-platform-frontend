import { useCallback, useEffect, useRef, useState } from 'react'
import { useDataVersion } from '@/context/DataVersionContext'

/**
 * Run an async loader and track { data, error, loading }.
 * Re-runs when `deps` change or when school data changes anywhere in the app.
 *   const { data, loading, error, reload } = useApi((signal) => service.get(id, { signal }), [id])
 */
export function useApi(loader, deps = [], { enabled = true, keepPrevious = true } = {}) {
  const { version } = useDataVersion()
  const [state, setState] = useState({ data: undefined, error: null, loading: enabled })
  const [nonce, setNonce] = useState(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    if (!enabled) {
      setState((s) => ({ ...s, loading: false }))
      return undefined
    }
    const controller = new AbortController()
    setState((s) => ({ data: keepPrevious ? s.data : undefined, error: null, loading: true }))
    loaderRef
      .current(controller.signal)
      .then((data) => !controller.signal.aborted && setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return
        setState((s) => ({ data: s.data, error, loading: false }))
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, version, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  return { ...state, reload }
}
