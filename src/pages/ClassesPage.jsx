import { School, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { GradeSelect } from '@/components/common/Selects'
import { clickableCard } from '@/components/common/StatCard'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Progress } from '@/components/ui/misc'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { cn } from '@/lib/utils'
import { classService } from '@/services/classService'

export default function ClassesPage() {
  const [q, setQ] = useQueryParams({ grade: '' })
  const query = useApi((signal) => classService.list({ grade: q.grade }, { signal }), [q.grade])

  return (
    <>
      <PageHeader
        title="Classes"
        description="Sections, class teachers and enrolment for 2026–27"
        actions={<GradeSelect value={q.grade} onChange={(v) => setQ({ grade: v })} className="w-40" aria-label="Grade" />}
      />
      <QueryState query={query} skeleton={<Card><TableSkeleton rows={8} /></Card>} isEmpty={(d) => !d.length} empty={{ icon: School, title: 'No classes' }}>
        {(classes) => {
          const grades = [...new Set(classes.map((c) => c.grade))]
          return (
            <div className="space-y-6">
              {grades.map((g) => (
                <section key={g} aria-labelledby={`grade-${g}`}>
                  <h2 id={`grade-${g}`} className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                    Grade {g}
                  </h2>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {classes
                      .filter((c) => c.grade === g)
                      .map((c) => (
                        <Link key={c.class_id} to={`/classes/${c.class_id}`} className={cn('rounded-xl border bg-surface p-4', clickableCard)}>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold">{c.name}</p>
                              <p className="mt-0.5 text-[13px] text-muted-foreground">{c.class_teacher_name ?? 'No class teacher'}</p>
                            </div>
                            <div className="flex gap-1.5">
                              {c.stream !== 'General' && <Badge tone="info">{c.stream}</Badge>}
                              <Badge tone="outline">Room {c.room_no}</Badge>
                            </div>
                          </div>
                          <div className="mt-4 flex items-center justify-between text-[13px]">
                            <span className="flex items-center gap-1.5 text-muted-foreground">
                              <Users className="size-3.5" /> Students
                            </span>
                            <span className="tabular-nums">
                              {c.student_count} / {c.capacity}
                            </span>
                          </div>
                          <Progress value={(c.student_count / c.capacity) * 100} className="mt-1.5" />
                        </Link>
                      ))}
                  </div>
                </section>
              ))}
            </div>
          )
        }}
      </QueryState>
    </>
  )
}
