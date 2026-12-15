import { useEffect, useState } from 'react'
import { classService } from '@/services/classService'

/** Classes and subjects change rarely: fetch once per session and share. */
const cache = {}

function useCached(key, loader) {
  const [data, setData] = useState(cache[key]?.data)
  useEffect(() => {
    if (cache[key]?.data) return undefined
    let alive = true
    cache[key] ??= { promise: loader().then((d) => (cache[key].data = d)).catch(() => delete cache[key]) }
    cache[key].promise?.then(() => alive && setData(cache[key]?.data))
    return () => {
      alive = false
    }
  }, [key, loader])
  return data ?? []
}

const loadClasses = () => classService.list()
const loadSubjects = () => classService.subjects()

export const useClasses = () => useCached('classes', loadClasses)
export const useSubjects = () => useCached('subjects', loadSubjects)
