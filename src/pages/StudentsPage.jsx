import { Plus, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { SearchInput } from '@/components/common/SearchInput'
import { ClassSelect, GradeSelect } from '@/components/common/Selects'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { StudentFormDialog } from '@/components/students/StudentFormDialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Avatar } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, formatDate, formatNumber, fullName } from '@/lib/utils'
import { studentService } from '@/services/studentService'

const LIMIT = 25

export default function StudentsPage() {
  const { isAdmin } = useSession()
  const navigate = useNavigate()
  const [adding, setAdding] = useState(false)
  const [q, setQ] = useQueryParams({ search: '', grade: '', class_id: '', status: 'active', sort: 'class', offset: 0 })
  const [search, setSearch] = useState(q.search)
  const debounced = useDebouncedValue(search, 300)

  useEffect(() => {
    if (debounced !== q.search) setQ({ search: debounced, offset: 0 })
  }, [debounced, q.search, setQ])

  const query = useApi(
    (signal) =>
      studentService.list(
        { search: q.search, grade: q.grade, class_id: q.class_id, status: q.status, sort: q.sort, limit: LIMIT, offset: q.offset },
        { signal },
      ),
    [q.search, q.grade, q.class_id, q.status, q.sort, q.offset],
  )

  return (
    <>
      <PageHeader
        title="Students"
        description={query.data ? `${formatNumber(query.data.total)} ${q.status} students` : 'Student records'}
        actions={
          isAdmin && (
            <Button onClick={() => setAdding(true)}>
              <Plus /> Admit student
            </Button>
          )
        }
      />

      <Card>
        <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center">
          <SearchInput value={search} onChange={setSearch} placeholder="Name, student ID or admission no." className="sm:w-72" aria-label="Search students" />
          <GradeSelect value={q.grade} onChange={(v) => setQ({ grade: v, class_id: '', offset: 0 })} className="sm:w-36" aria-label="Grade" />
          <ClassSelect value={q.class_id} grade={q.grade} onChange={(v) => setQ({ class_id: v, offset: 0 })} className="sm:w-44" aria-label="Class" />
          <Select value={q.status} onChange={(e) => setQ({ status: e.target.value, offset: 0 })} className="sm:w-32" aria-label="Status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
          <Select value={q.sort} onChange={(e) => setQ({ sort: e.target.value, offset: 0 })} className="sm:ml-auto sm:w-48" aria-label="Sort by">
            <option value="class">Sort: class & roll no.</option>
            <option value="name">Sort: name</option>
            <option value="recent">Sort: newest admissions</option>
          </Select>
        </div>

        <QueryState
          query={query}
          skeleton={<TableSkeleton rows={10} cols={5} />}
          isEmpty={(d) => !d.items.length}
          empty={{ icon: Users, title: 'No students found', description: 'Try a different name or clear the filters.' }}
        >
          {(page) => (
            <>
              <Table>
                <THead>
                  <TR>
                    <TH>Student</TH>
                    <TH>Class</TH>
                    <TH className="max-md:hidden">Roll no.</TH>
                    <TH className="max-lg:hidden">Gender</TH>
                    <TH className="max-md:hidden">Admitted</TH>
                    <TH>Status</TH>
                  </TR>
                </THead>
                <TBody>
                  {page.items.map((s) => (
                    <TR key={s.student_id} className="cursor-pointer hover:bg-muted/50" onClick={() => navigate(`/students/${s.student_id}`)}>
                      <TD>
                        <Link to={`/students/${s.student_id}`} className="flex items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
                          <Avatar name={fullName(s)} />
                          <span className="min-w-0">
                            <span className="block truncate font-medium hover:text-primary">{fullName(s)}</span>
                            <span className="block text-xs text-muted-foreground">
                              {s.student_id} · {s.admission_no}
                            </span>
                          </span>
                        </Link>
                      </TD>
                      <TD className="whitespace-nowrap">{classLabel(s.class_id, true)}</TD>
                      <TD className="tabular-nums max-md:hidden">{s.roll_no}</TD>
                      <TD className="text-muted-foreground max-lg:hidden">{s.gender}</TD>
                      <TD className="text-muted-foreground tabular-nums max-md:hidden">{formatDate(s.admission_date)}</TD>
                      <TD>
                        <StatusBadge status={s.status} />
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

      <StudentFormDialog open={adding} onOpenChange={setAdding} onSaved={(s) => navigate(`/students/${s.student_id}`)} />
    </>
  )
}
