import { Inbox, Lock } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { StatCard } from '@/components/common/StatCard'
import { EmptyState, QueryState, TableSkeleton } from '@/components/common/States'
import { CATEGORIES, STATUSES } from '@/components/feedback/labels'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { useSession } from '@/context/SessionContext'
import { useToast } from '@/context/ToastContext'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { formatDateTime } from '@/lib/utils'
import { feedbackService } from '@/services/feedbackService'

const LIMIT = 20

export default function FeedbackPage() {
  const { isAdmin } = useSession()
  const [q, setQ] = useQueryParams({ category: '', status: '', offset: 0 })
  const query = useApi(
    (signal) => feedbackService.list({ category: q.category, status: q.status, limit: LIMIT, offset: q.offset }, { signal }),
    [q.category, q.status, q.offset],
    { enabled: isAdmin },
  )
  const counts = query.data?.by_category

  if (!isAdmin) {
    return (
      <Card>
        <EmptyState icon={Lock} title="Administrators only" description="You can send feedback with the button at the bottom right." />
      </Card>
    )
  }
  return (
    <>
      <PageHeader title="Feedback" description="Bug reports, requests and opinions sent from inside the platform" />
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {CATEGORIES.map((c) => (
          <StatCard
            key={c.value}
            label={c.label}
            icon={c.icon}
            tone={c.tone}
            loading={!counts}
            value={counts?.[c.value] ?? 0}
            hint={q.category === c.value ? 'Showing only these' : 'All statuses'}
            to={`/feedback?category=${c.value}`}
            className={q.category === c.value ? 'border-primary-muted' : undefined}
          />
        ))}
      </div>
      <Card>
        <div className="flex flex-wrap gap-2 border-b p-3">
          <Select value={q.category} onChange={(e) => setQ({ category: e.target.value, offset: 0 })} className="w-44" aria-label="Category">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </Select>
          <Select value={q.status} onChange={(e) => setQ({ status: e.target.value, offset: 0 })} className="w-44" aria-label="Status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label} ({query.data?.by_status[s.value] ?? 0})
              </option>
            ))}
          </Select>
        </div>
        <QueryState
          query={query}
          skeleton={<TableSkeleton rows={5} />}
          isEmpty={(d) => !d.items.length}
          empty={{ icon: Inbox, title: 'No feedback here', description: 'New submissions appear on this page.' }}
        >
          {(page) => (
            <>
              <ul className="divide-y">
                {page.items.map((f) => (
                  <FeedbackItem key={f.feedback_id} item={f} onChanged={query.reload} />
                ))}
              </ul>
              <Pagination total={page.total} limit={LIMIT} offset={q.offset} onChange={(offset) => setQ({ offset })} />
            </>
          )}
        </QueryState>
      </Card>
    </>
  )
}

function FeedbackItem({ item: f, onChanged }) {
  const toast = useToast()
  const [saving, setSaving] = useState(false)
  const category = CATEGORIES.find((c) => c.value === f.category)

  const setStatus = async (status) => {
    setSaving(true)
    try {
      await feedbackService.setStatus(f.feedback_id, status)
      toast.success('Status updated', `${f.feedback_id} · ${STATUSES.find((s) => s.value === status).label}`)
      onChanged()
    } catch (err) {
      toast.error('Status not updated', err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2">
          <Badge tone={category.tone}>{category.label}</Badge>
          <span className="min-w-0 font-medium break-words">{f.title}</span>
        </p>
        <p className="mt-1.5 max-w-3xl break-words whitespace-pre-line text-muted-foreground">{f.description}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {f.feedback_id} · {f.submitter_name ?? f.submitted_by} ({f.submitter_role}) · {formatDateTime(f.created_at)}
          {f.page && ` · on ${f.page}`}
        </p>
      </div>
      <Select value={f.status} disabled={saving} onChange={(e) => setStatus(e.target.value)} className="w-full sm:w-40" aria-label={`Status of ${f.feedback_id}`}>
        {STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </Select>
    </li>
  )
}
