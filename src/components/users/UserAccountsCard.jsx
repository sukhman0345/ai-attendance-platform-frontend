import { KeyRound, Pencil, Plus, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SearchInput } from '@/components/common/SearchInput'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Avatar } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Tooltip } from '@/components/ui/tooltip'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { formatDateTime } from '@/lib/utils'
import { userService } from '@/services/userService'
import { ResetPasswordDialog } from './ResetPasswordDialog'
import { UserFormDialog } from './UserFormDialog'

/** Admin list of sign-in accounts: add, edit, deactivate, reset passwords. */
export function UserAccountsCard() {
  const session = useSession()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const q = useDebouncedValue(search, 300)
  const query = useApi((signal) => userService.list({ q, role }, { signal }), [q, role])
  const all = useApi((signal) => userService.list({}, { signal }), [])
  const [editing, setEditing] = useState(null) // null = closed, {} = new, user = edit
  const [resetting, setResetting] = useState(null)

  const takenTeacherIds = useMemo(() => new Set((all.data ?? []).map((u) => u.teacher_id).filter(Boolean)), [all.data])
  const saved = () => {
    query.reload()
    all.reload()
  }

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>User accounts</CardTitle>
          <CardDescription>Who can sign in. Teachers see and change only what their role allows.</CardDescription>
        </div>
        <Button size="sm" onClick={() => setEditing({})}>
          <Plus /> Add account
        </Button>
      </CardHeader>
      <div className="flex flex-col gap-2 border-y p-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} placeholder="Name, username or teacher ID" className="sm:w-72" aria-label="Search accounts" />
        <Select value={role} onChange={(e) => setRole(e.target.value)} className="sm:w-40" aria-label="Role">
          <option value="">All roles</option>
          <option value="admin">Administrators</option>
          <option value="teacher">Teachers</option>
        </Select>
      </div>
      <QueryState
        query={query}
        skeleton={<TableSkeleton rows={6} cols={4} />}
        isEmpty={(d) => !d.length}
        empty={{ icon: UsersRound, title: 'No accounts found', description: 'Try another name.' }}
      >
        {(users) => (
          <div className="max-h-[480px] overflow-y-auto">
            <Table>
              <THead className="sticky top-0 z-10 bg-surface">
                <TR>
                  <TH>Account</TH>
                  <TH>Role</TH>
                  <TH className="max-md:hidden">Last sign-in</TH>
                  <TH>Status</TH>
                  <TH className="w-20">
                    <span className="sr-only">Actions</span>
                  </TH>
                </TR>
              </THead>
              <TBody>
                {users.map((u) => (
                  <TR key={u.user_id}>
                    <TD>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.full_name} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium">
                            {u.full_name}
                            {u.user_id === session.user?.user_id && <span className="ml-1.5 text-xs font-normal text-muted-foreground">(you)</span>}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {u.username}
                            {u.teacher_id && ` · ${u.teacher_id}`}
                          </span>
                        </span>
                      </div>
                    </TD>
                    <TD>
                      <Badge tone={u.role === 'admin' ? 'primary' : 'outline'} className="capitalize">
                        {u.role}
                      </Badge>
                    </TD>
                    <TD className="text-muted-foreground tabular-nums max-md:hidden">{u.last_login_at ? formatDateTime(u.last_login_at) : 'Never'}</TD>
                    <TD>
                      <StatusBadge status={u.status} />
                    </TD>
                    <TD>
                      <div className="flex justify-end gap-1">
                        <Tooltip content="Edit">
                          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${u.username}`} onClick={() => setEditing(u)}>
                            <Pencil />
                          </Button>
                        </Tooltip>
                        <Tooltip content="Reset password">
                          <Button variant="ghost" size="icon-sm" aria-label={`Reset password for ${u.username}`} onClick={() => setResetting(u)}>
                            <KeyRound />
                          </Button>
                        </Tooltip>
                      </div>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </div>
        )}
      </QueryState>
      <UserFormDialog
        open={editing !== null}
        onOpenChange={(o) => !o && setEditing(null)}
        user={editing?.user_id ? editing : null}
        takenTeacherIds={takenTeacherIds}
        onSaved={saved}
      />
      <ResetPasswordDialog user={resetting} onOpenChange={(o) => !o && setResetting(null)} />
    </Card>
  )
}
