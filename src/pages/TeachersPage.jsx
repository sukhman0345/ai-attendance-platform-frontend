import { Plus, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { SearchInput } from '@/components/common/SearchInput'
import { SubjectSelect } from '@/components/common/Selects'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { TeacherFormDialog } from '@/components/teachers/TeacherFormDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Avatar } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useQueryParams } from '@/hooks/useQueryParams'
import { useSubjects } from '@/hooks/useReferenceData'
import { formatDate, fullName } from '@/lib/utils'
import { teacherService } from '@/services/teacherService'

const LIMIT = 25

export default function TeachersPage() {
  const { isAdmin } = useSession()
  const navigate = useNavigate()
  const subjects = Object.fromEntries(useSubjects().map((s) => [s.subject_id, s.name]))
  const [adding, setAdding] = useState(false)
  const [q, setQ] = useQueryParams({ search: '', subject_id: '', status: 'active', offset: 0 })
  const [search, setSearch] = useState(q.search)
  const debounced = useDebouncedValue(search, 300)
  useEffect(() => {
    if (debounced !== q.search) setQ({ search: debounced, offset: 0 })
  }, [debounced, q.search, setQ])

  const query = useApi(
    (signal) => teacherService.list({ search: q.search, subject_id: q.subject_id, status: q.status, limit: LIMIT, offset: q.offset }, { signal }),
    [q.search, q.subject_id, q.status, q.offset],
  )

  return (
    <>
      <PageHeader
        title="Teachers"
        description={query.data ? `${query.data.total} ${q.status} teaching staff` : 'Teaching staff'}
        actions={
          isAdmin && (
            <Button onClick={() => setAdding(true)}>
              <Plus /> Add teacher
            </Button>
          )
        }
      />
      <Card>
        <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Name, ID or email" className="sm:w-72" aria-label="Search teachers" />
          <SubjectSelect value={q.subject_id} onChange={(v) => setQ({ subject_id: v, offset: 0 })} className="sm:w-48" aria-label="Subject" />
          <Select value={q.status} onChange={(e) => setQ({ status: e.target.value, offset: 0 })} className="sm:w-32" aria-label="Status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
        <QueryState
          query={query}
          skeleton={<TableSkeleton rows={10} cols={5} />}
          isEmpty={(d) => !d.items.length}
          empty={{ icon: UserRound, title: 'No teachers found', description: 'Try another name or subject.' }}
        >
          {(page) => (
            <>
              <Table>
                <THead>
                  <TR>
                    <TH>Teacher</TH>
                    <TH>Subject</TH>
                    <TH className="max-md:hidden">Designation</TH>
                    <TH className="text-right max-lg:hidden">Periods / week</TH>
                    <TH className="max-lg:hidden">Joined</TH>
                    <TH>Status</TH>
                  </TR>
                </THead>
                <TBody>
                  {page.items.map((t) => (
                    <TR key={t.teacher_id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/teachers/${t.teacher_id}`)}>
                      <TD>
                        <Link to={`/teachers/${t.teacher_id}`} onClick={(e) => e.stopPropagation()} className="flex items-center gap-2.5">
                          <Avatar name={fullName(t)} />
                          <span className="min-w-0">
                            <span className="block truncate font-medium hover:text-primary">{fullName(t)}</span>
                            <span className="block truncate text-xs text-muted-foreground">
                              {t.teacher_id} · {t.email}
                            </span>
                          </span>
                        </Link>
                      </TD>
                      <TD>{subjects[t.subject_id] ?? t.subject_id}</TD>
                      <TD className="max-md:hidden">
                        <Badge tone="outline">{t.designation}</Badge>
                        <span className="ml-2 text-muted-foreground">{t.qualification}</span>
                      </TD>
                      <TD className="text-right tabular-nums max-lg:hidden">{t.weekly_periods}</TD>
                      <TD className="text-muted-foreground tabular-nums max-lg:hidden">{formatDate(t.date_of_joining)}</TD>
                      <TD>
                        <StatusBadge status={t.status} />
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
              <Pagination total={page.total} limit={LIMIT} offset={q.offset} onChange={(offset) => setQ({ offset })} />
            </>
          )}
        </QueryState>
      </Card>
      <TeacherFormDialog open={adding} onOpenChange={setAdding} onSaved={(t) => navigate(`/teachers/${t.teacher_id}`)} />
    </>
  )
}
