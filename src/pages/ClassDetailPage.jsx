import { CalendarCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState, QueryState, TableSkeleton } from '@/components/common/States'
import { TimetableGrid } from '@/components/timetable/TimetableGrid'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, Skeleton } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useApi } from '@/hooks/useApi'
import { fullName } from '@/lib/utils'
import { classService } from '@/services/classService'

export default function ClassDetailPage() {
  const { id } = useParams()
  const query = useApi((signal) => classService.get(id, { signal }), [id])
  const students = useApi((signal) => classService.students(id, { signal }), [id])
  const timetable = useApi((signal) => classService.timetable(id, null, { signal }), [id])
  const c = query.data

  if (query.error && !c) return <Card><ErrorState error={query.error} onRetry={query.reload} /></Card>
  if (!c) return <Skeleton className="h-96" />

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: 'Classes', to: '/classes' }, { label: c.name }]}
        title={c.name}
        description={`${c.stream} · Room ${c.room_no} · ${c.student_count} of ${c.capacity} seats filled`}
        actions={
          <Button variant="outline" asChild>
            <Link to={`/attendance?class_id=${c.class_id}`}>
              <CalendarCheck /> Attendance
            </Link>
          </Button>
        }
      />

      <Tabs defaultValue="subjects">
        <TabsList>
          <TabsTrigger value="subjects">Subjects & teachers</TabsTrigger>
          <TabsTrigger value="students">Students ({c.student_count})</TabsTrigger>
          <TabsTrigger value="timetable">Timetable</TabsTrigger>
        </TabsList>

        <TabsContent value="subjects">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Subject assignments</CardTitle>
                <CardDescription>
                  Class teacher:{' '}
                  {c.class_teacher_id ? (
                    <Link to={`/teachers/${c.class_teacher_id}`} className="font-medium text-foreground hover:text-primary">
                      {c.class_teacher_name}
                    </Link>
                  ) : (
                    'not assigned'
                  )}
                </CardDescription>
              </div>
            </CardHeader>
            <Table>
              <THead>
                <TR>
                  <TH>Subject</TH>
                  <TH>Teacher</TH>
                  <TH className="text-right">Periods / week</TH>
                </TR>
              </THead>
              <TBody>
                {c.subjects.map((s) => (
                  <TR key={s.class_subject_id}>
                    <TD className="font-medium">{s.subject_name}</TD>
                    <TD>
                      <Link to={`/teachers/${s.teacher_id}`} className="hover:text-primary">
                        {s.teacher_name}
                      </Link>
                      {s.teacher_id === c.class_teacher_id && <Badge tone="primary" className="ml-2">Class teacher</Badge>}
                    </TD>
                    <TD className="text-right tabular-nums">{s.periods_per_week}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <Card>
            <QueryState query={students} skeleton={<TableSkeleton rows={10} />} isEmpty={(d) => !d.length} empty={{ title: 'No students in this class' }}>
              {(rows) => (
                <Table>
                  <THead>
                    <TR>
                      <TH className="w-20">Roll</TH>
                      <TH>Student</TH>
                      <TH className="max-sm:hidden">Gender</TH>
                      <TH className="max-md:hidden">Phone</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {rows.map((s) => (
                      <TR key={s.student_id} className="hover:bg-muted/50">
                        <TD className="tabular-nums text-muted-foreground">{s.roll_no}</TD>
                        <TD>
                          <Link to={`/students/${s.student_id}`} className="flex items-center gap-2.5 font-medium hover:text-primary">
                            <Avatar name={fullName(s)} className="size-7 text-[11px]" />
                            {fullName(s)}
                          </Link>
                        </TD>
                        <TD className="text-muted-foreground max-sm:hidden">{s.gender}</TD>
                        <TD className="text-muted-foreground max-md:hidden">{s.phone ?? '—'}</TD>
                      </TR>
                    ))}
                  </TBody>
                </Table>
              )}
            </QueryState>
          </Card>
        </TabsContent>

        <TabsContent value="timetable">
          <Card>
            <CardContent className="pt-5">
              <QueryState query={timetable} skeleton={<TableSkeleton rows={5} cols={6} />}>
                {(entries) => <TimetableGrid entries={entries} mode="class" />}
              </QueryState>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  )
}
