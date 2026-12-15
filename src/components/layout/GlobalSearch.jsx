import { Search, UserRound, Users } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Popover, PopoverAnchor, PopoverContent } from '@/components/ui/popover'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { classLabel, cn, fullName } from '@/lib/utils'
import { studentService } from '@/services/studentService'
import { teacherService } from '@/services/teacherService'

export function GlobalSearch({ className }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const q = useDebouncedValue(query.trim(), 200)

  // "/" focuses the search from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    if (q.length < 2) {
      setResults([])
      return undefined
    }
    const controller = new AbortController()
    setLoading(true)
    Promise.all([
      studentService.list({ search: q, limit: 6, sort: 'name' }, { signal: controller.signal }),
      teacherService.list({ search: q, limit: 4 }, { signal: controller.signal }),
    ])
      .then(([s, t]) => {
        setResults([
          ...s.items.map((x) => ({ type: 'Student', id: x.student_id, title: fullName(x), meta: `${x.student_id} · ${classLabel(x.class_id, true)}`, to: `/students/${x.student_id}` })),
          ...t.items.map((x) => ({ type: 'Teacher', id: x.teacher_id, title: fullName(x), meta: `${x.teacher_id} · ${x.designation}`, to: `/teachers/${x.teacher_id}` })),
        ])
        setActive(0)
      })
      .catch(() => {})
      .finally(() => !controller.signal.aborted && setLoading(false))
    return () => controller.abort()
  }, [q])

  const go = (r) => {
    navigate(r.to)
    setQuery('')
    setOpen(false)
    inputRef.current?.blur()
  }

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter' && results[active]) {
      go(results[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
      inputRef.current?.blur()
    }
  }

  return (
    <Popover open={open && q.length >= 2} onOpenChange={setOpen}>
      <PopoverAnchor asChild>
        <div className={cn('relative', className)}>
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            ref={inputRef}
            type="search"
            role="combobox"
            aria-expanded={open && q.length >= 2}
            aria-controls="global-search-results"
            aria-label="Search students and teachers"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setOpen(true)
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Search students, teachers…"
            className="h-9 w-full rounded-md border border-transparent bg-muted pr-8 pl-8 text-sm outline-none placeholder:text-muted-foreground/80 focus:border-input focus:bg-surface [&::-webkit-search-cancel-button]:hidden"
          />
          <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border bg-surface px-1.5 text-[11px] text-muted-foreground sm:block">
            /
          </kbd>
        </div>
      </PopoverAnchor>
      <PopoverContent
        id="global-search-results"
        className="w-[var(--radix-popover-trigger-width)] min-w-72"
        onOpenAutoFocus={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.target === inputRef.current && e.preventDefault()}
      >
        {loading && !results.length ? (
          <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">Searching…</p>
        ) : results.length === 0 ? (
          <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">No students or teachers match “{q}”.</p>
        ) : (
          <ul role="listbox">
            {results.map((r, i) => {
              const Icon = r.type === 'Student' ? Users : UserRound
              return (
                <li key={r.type + r.id} role="option" aria-selected={i === active}>
                  <button
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(r)}
                    className={cn('flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left', i === active && 'bg-muted')}
                  >
                    <Icon className="size-4 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{r.meta}</span>
                    </span>
                    <span className="text-[11px] text-muted-foreground">{r.type}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
