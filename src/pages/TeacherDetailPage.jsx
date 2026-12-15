import { Mail, Pencil, Phone } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { InfoList } from '@/components/common/InfoList'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState, QueryState, TableSkeleton } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { TeacherFormDialog } from '@/components/teachers/TeacherFormDialog'
import { TimetableGrid } from '@/components/timetable/TimetableGrid'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, Skeleton } from '@/components/ui/misc'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { classLabel, formatDate, fullName } from '@/lib/utils'
import { teacherService } from '@/services/teacherService'

export default function TeacherDetailPage() {
  const { id } = useParams()
  const { isAdmin } = useSession()
  const [editing, setEditing] = useState(false)
  const query = useApi((signal) => teacherService.get(id, { signal }), [id])
  const timetable = useApi((signal) => teacherService.timetable(id, null, { signal }), [id])
  const d = query.data

  if (query.error && !d) return <Card><ErrorState error={query.error} onRetry={query.reload} /></Card>
  if (!d) return <Skeleton className="h-96" />

  const t = d.teacher
  const name = fullName(t)
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Teachers', to: '/teachers' }, { label: name }]}
        title={
          <span className="flex items-center gap-3">
            <Avatar name={name} className="size-10 text-sm" />
            <span className="min-w-0">
              <span className="block truncate">{name}</span>
              <span className="block text-[13px] font-normal text-muted-foreground">
                {t.teacher_id} · {d.subject_name} · {t.designation}
              </span>
            </span>
            <StatusBadge status={t.status} />
          </span>
        }
        actions={
          isAdmin && (
            <Button variant="outline" onClick={() => setEditing(true)}>
              <Pencil /> Edit
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <a href={`mailto:${t.email}`} className="flex items-center gap-2.5 hover:text-primary">
                <Mail className="size-4 text-muted-foreground" /> {t.email}
              </a>
              <a href={`tel:${t.phone}`} className="flex items-center gap-2.5 hover:text-primary">
                <Phone className="size-4 text-muted-foreground" /> {t.phone}
              </a>
            </div>
            <InfoList
              items={[
                { label: 'Qualification', value: t.qualification },
                { label: 'Joined', value: formatDate(t.date_of_joining) },
                { label: 'Weekly periods', value: `${t.weekly_periods} of 40` },
                { label: 'Class teacher of', value: d.class_teacher_of ? <Link className="text-primary hover:underline" to={`/classes/${d.class_teacher_of}`}>{classLabel(d.class_teacher_of, true)}</Link> : '—' },
              ]}
            />
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Classes taught</CardTitle>
              <CardDescription>{d.teaches.length} class assignments</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {d.teaches.map((a) => (
                <li key={a.class_id + a.subject_name}>
                  <Link to={`/classes/${a.class_id}`} className="flex items-center gap-2 rounded-lg border px-3 py-2 hover:bg-muted">
                    <span className="font-medium">{classLabel(a.class_id, true)}</span>
                    <Badge>{a.subject_name}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader>
          <div>
            <CardTitle>Weekly timetable</CardTitle>
            <CardDescription>Monday to Friday, 8 periods</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <QueryState query={timetable} skeleton={<TableSkeleton rows={5} cols={6} />}>
            {(entries) => <TimetableGrid entries={entries} mode="teacher" />}
          </QueryState>
        </CardContent>
      </Card>

      <TeacherFormDialog open={editing} onOpenChange={setEditing} teacher={t} />
    </>
  )
}
