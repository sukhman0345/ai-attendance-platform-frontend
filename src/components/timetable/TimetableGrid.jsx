import { useState } from 'react'
import { cn } from '@/lib/utils'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8]

/**
 * Weekly timetable. `mode` = 'class' shows teacher names, 'teacher' shows class names.
 * Desktop: day × period grid. Mobile: one day at a time.
 */
export function TimetableGrid({ entries, mode = 'class' }) {
  const [day, setDay] = useState(() => DAYS[Math.min(4, Math.max(0, new Date().getDay() - 1))])
  const cell = new Map(entries.map((e) => [`${e.day_of_week}-${e.period_no}`, e]))
  const times = new Map(entries.map((e) => [e.period_no, `${e.start_time}–${e.end_time}`]))
  const sub = (e) => (mode === 'class' ? e.teacher_name : `Class ${e.class_id.replace(/^C0?/, '')}`)

  return (
    <>
      {/* Desktop / tablet grid */}
      <div className="hidden overflow-x-auto scrollbar-thin md:block">
        <table className="w-full min-w-[760px] border-separate border-spacing-1 text-[13px]">
          <thead>
            <tr>
              <th className="w-24" />
              {PERIODS.map((p) => (
                <th key={p} className={cn('px-1 pb-1 text-left text-xs font-medium text-muted-foreground', p === 5 && 'border-l border-dashed pl-2')}>
                  P{p}
                  <span className="block font-normal">{times.get(p) ?? ''}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DAYS.map((d) => (
              <tr key={d}>
                <th scope="row" className="pr-2 text-left align-top text-xs font-medium text-muted-foreground">
                  {d}
                </th>
                {PERIODS.map((p) => {
                  const e = cell.get(`${d}-${p}`)
                  return (
                    <td key={p} className={cn('h-16 align-top', p === 5 && 'border-l border-dashed pl-2')}>
                      {e ? (
                        <div className="h-full rounded-md border bg-surface px-2 py-1.5">
                          <p className="truncate font-medium">{e.subject_name}</p>
                          <p className="truncate text-xs text-muted-foreground">{sub(e)}</p>
                          <p className="truncate text-[11px] text-muted-foreground/80">{e.room_no}</p>
                        </div>
                      ) : (
                        <div className="h-full rounded-md border border-dashed bg-muted/40" aria-label="Free period" />
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-muted-foreground">Break 10:40–11:00 between periods 4 and 5.</p>
      </div>

      {/* Mobile: day picker + list */}
      <div className="md:hidden">
        <div className="mb-3 flex gap-1 overflow-x-auto scrollbar-thin" role="tablist">
          {DAYS.map((d) => (
            <button
              key={d}
              role="tab"
              aria-selected={d === day}
              onClick={() => setDay(d)}
              className={cn('rounded-md px-3 py-1.5 text-[13px] font-medium', d === day ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}
            >
              {d.slice(0, 3)}
            </button>
          ))}
        </div>
        <ol className="divide-y rounded-lg border">
          {PERIODS.map((p) => {
            const e = cell.get(`${day}-${p}`)
            return (
              <li key={p} className="flex items-center gap-3 px-3 py-2.5">
                <span className="w-16 shrink-0 text-xs text-muted-foreground">
                  P{p}
                  <span className="block">{times.get(p)?.split('–')[0]}</span>
                </span>
                {e ? (
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{e.subject_name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {sub(e)} · {e.room_no}
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">Free</span>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </>
  )
}
