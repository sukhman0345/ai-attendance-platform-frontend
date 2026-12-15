import { CalendarDays } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { ClassSelect } from '@/components/common/Selects'
import { EmptyState, QueryState, TableSkeleton } from '@/components/common/States'
import { TimetableGrid } from '@/components/timetable/TimetableGrid'
import { Card, CardContent } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classService } from '@/services/classService'
import { teacherService } from '@/services/teacherService'
import { fullName } from '@/lib/utils'

export default function TimetablePage() {
  const session = useSession()
  const [q, setQ] = useQueryParams({
    view: session.role === 'teacher' ? 'teacher' : 'class',
    class_id: 'C10A',
    teacher_id: session.role === 'teacher' ? session.userId : '',
  })
  const teachers = useApi((signal) => teacherService.list({ limit: 200 }, { signal }), [])
  const id = q.view === 'class' ? q.class_id : q.teacher_id
  const query = useApi(
    (signal) => (q.view === 'class' ? classService.timetable(id, null, { signal }) : teacherService.timetable(id, null, { signal })),
    [q.view, id],
    { enabled: Boolean(id) },
  )

  return (
    <>
      <PageHeader title="Timetable" description="Weekly schedule · 8 periods a day, Monday to Friday" />
      <Card>
        <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center">
          <div className="inline-flex rounded-md bg-muted p-0.5" role="tablist" aria-label="View">
            {[
              ['class', 'By class'],
              ['teacher', 'By teacher'],
            ].map(([v, l]) => (
              <button
                key={v}
                role="tab"
                aria-selected={q.view === v}
                onClick={() => setQ({ view: v })}
                className={`rounded px-3 py-1.5 text-[13px] font-medium ${q.view === v ? 'bg-surface shadow-sm' : 'text-muted-foreground'}`}
              >
                {l}
              </button>
            ))}
          </div>
          {q.view === 'class' ? (
            <ClassSelect value={q.class_id} onChange={(v) => setQ({ class_id: v })} allLabel="Select a class" className="sm:w-52" aria-label="Class" />
          ) : (
            <Select value={q.teacher_id} onChange={(e) => setQ({ teacher_id: e.target.value })} className="sm:w-72" aria-label="Teacher">
              <option value="">Select a teacher</option>
              {teachers.data?.items.map((t) => (
                <option key={t.teacher_id} value={t.teacher_id}>
                  {fullName(t)} ({t.teacher_id})
                </option>
              ))}
            </Select>
          )}
        </div>
        <CardContent className="pt-5">
          {!id ? (
            <EmptyState icon={CalendarDays} title={`Choose a ${q.view}`} description="The weekly timetable will appear here." />
          ) : (
            <QueryState query={query} skeleton={<TableSkeleton rows={5} cols={6} />}>
              {(entries) => <TimetableGrid entries={entries} mode={q.view} />}
            </QueryState>
          )}
        </CardContent>
      </Card>
    </>
  )
}
