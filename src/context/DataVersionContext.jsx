import { createContext, useCallback, useContext, useMemo, useState } from 'react'

/**
 * A counter bumped after any change to school data (forms, payments, or an
 * action confirmed in the chatbot). useApi re-fetches when it changes, so
 * every visible page reflects the change immediately.
 */
const DataVersionContext = createContext({ version: 0, bump: () => {} })

export function DataVersionProvider({ children }) {
  const [version, setVersion] = useState(0)
  const bump = useCallback(() => setVersion((v) => v + 1), [])
  const value = useMemo(() => ({ version, bump }), [version, bump])
  return <DataVersionContext.Provider value={value}>{children}</DataVersionContext.Provider>
}

export const useDataVersion = () => useContext(DataVersionContext)
