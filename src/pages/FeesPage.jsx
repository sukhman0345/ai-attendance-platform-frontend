import { CircleAlert, IndianRupee, Receipt, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FeeCollectionChart, Legend } from '@/components/charts/Charts'
import { CHART } from '@/components/charts/theme'
import { PageHeader } from '@/components/common/PageHeader'
import { Pagination } from '@/components/common/Pagination'
import { ClassSelect, GradeSelect } from '@/components/common/Selects'
import { StatCard } from '@/components/common/StatCard'
import { QueryState, TableSkeleton } from '@/components/common/States'
import { FeeStatusBadge } from '@/components/common/StatusBadge'
import { ChartSkeleton } from '@/components/dashboard/DashboardCards'
import { FeeStructureTable } from '@/components/fees/FeeStructureTable'
import { PaymentDialog } from '@/components/fees/PaymentDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select } from '@/components/ui/input'
import { Progress } from '@/components/ui/misc'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useSession } from '@/context/SessionContext'
import { useApi } from '@/hooks/useApi'
import { useQueryParams } from '@/hooks/useQueryParams'
import { classLabel, formatDate, formatINR, formatNumber, formatPct, toISODate } from '@/lib/utils'
import { feeService } from '@/services/feeService'

const LIMIT = 25

export default function FeesPage() {
  const [q, setQ] = useQueryParams({ tab: 'overdue', grade: '', class_id: '', status: '', term: '', offset: 0 })
  const collection = useApi((signal) => feeService.collection({ signal }), [])
  const c = collection.data

  return (
    <>
      <PageHeader title="Fees & Payments" description={c ? `Academic year ${c.academic_year}` : 'Fee records'} />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total billed" icon={Receipt} tone="neutral" loading={!c} value={c && formatINR(c.total_due)} hint="Tuition and transport" to="/fees?tab=all" />
        <StatCard label="Collected" icon={Wallet} loading={!c} value={c && formatINR(c.collected)} hint={c && `${formatPct(c.collection_pct)} of billed`} to="/fees?tab=history" />
        <StatCard label="Outstanding" icon={IndianRupee} tone="info" loading={!c} value={c && formatINR(c.outstanding)} hint="Includes instalments not yet due" to="/fees?tab=all&status=unpaid" />
        <StatCard label="Overdue" icon={CircleAlert} tone="danger" loading={!c} value={c && formatINR(c.overdue)} hint="Past the due date" to="/fees?tab=overdue" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 lg:order-2">
          <Tabs value={q.tab} onValueChange={(tab) => setQ({ tab, offset: 0 })}>
            <div className="px-5 pt-3">
              <TabsList>
                <TabsTrigger value="overdue">Overdue</TabsTrigger>
                <TabsTrigger value="all">All instalments</TabsTrigger>
                <TabsTrigger value="history">Payment history</TabsTrigger>
                <TabsTrigger value="structure">Fee structure</TabsTrigger>
              </TabsList>
            </div>
            <div className="flex flex-wrap gap-2 px-5 pt-3">
              <GradeSelect value={q.grade} onChange={(v) => setQ({ grade: v, class_id: '', offset: 0 })} className="w-36" aria-label="Grade" />
              {q.tab !== 'structure' && <ClassSelect value={q.class_id} grade={q.grade} onChange={(v) => setQ({ class_id: v, offset: 0 })} className="w-40" aria-label="Class" />}
              {q.tab === 'all' && (
                <>
                  <Select value={q.status} onChange={(e) => setQ({ status: e.target.value, offset: 0 })} className="w-32" aria-label="Status">
                    <option value="">Any status</option>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="partial">Partial</option>
                    <option value="pending">Pending</option>
                  </Select>
                  <Select value={q.term} onChange={(e) => setQ({ term: e.target.value, offset: 0 })} className="w-28" aria-label="Term">
                    <option value="">All terms</option>
                    {['Q1', 'Q2', 'Q3', 'Q4'].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </Select>
                </>
              )}
            </div>
            <TabsContent value="overdue" className="pt-3">
              <OverdueTable q={q} setQ={setQ} />
            </TabsContent>
            <TabsContent value="all" className="pt-3">
              <InstalmentTable q={q} setQ={setQ} />
            </TabsContent>
            <TabsContent value="history" className="pt-3">
              <HistoryTable q={q} setQ={setQ} />
            </TabsContent>
            <TabsContent value="structure" className="pt-3">
              <FeeStructureTable grade={q.grade} />
            </TabsContent>
          </Tabs>
        </Card>

        <Card className="lg:order-1">
          <CardHeader>
            <div>
              <CardTitle>Collection by term</CardTitle>
              <CardDescription>Collected against billed amount</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            {c ? (
              <>
                <FeeCollectionChart terms={c.terms} height={200} />
                <div className="mt-2">
                  <Legend items={[{ label: 'Collected', color: CHART.primary }, { label: 'Outstanding', color: CHART.neutral }]} />
                </div>
                <ul className="mt-4 space-y-3 border-t pt-4">
                  {c.terms.map((t) => (
                    <li key={t.term}>
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="font-medium">
                          {t.term} <span className="font-normal text-muted-foreground">· due {formatDate(t.due_date)}</span>
                        </span>
                        <span className="tabular-nums">{formatPct(t.collection_pct)}</span>
                      </div>
                      <Progress value={t.collection_pct} tone={t.overdue > 0 ? 'warning' : 'primary'} className="mt-1.5" />
                      {t.overdue > 0 && <p className="mt-1 text-xs text-danger">{formatINR(t.overdue)} overdue</p>}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <ChartSkeleton height={380} />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}

function OverdueTable({ q, setQ }) {
  const query = useApi(
    (signal) => feeService.pending({ grade: q.grade, class_id: q.class_id, limit: LIMIT, offset: q.offset }, { signal }),
    [q.grade, q.class_id, q.offset],
  )
  return (
    <QueryState query={query} skeleton={<TableSkeleton rows={8} />} isEmpty={(d) => !d.items.length} empty={{ icon: Wallet, title: 'No overdue fees', description: 'Every due instalment in this selection is paid.' }}>
      {(page) => (
        <>
          <p className="px-5 pb-2 text-[13px] text-muted-foreground">{formatNumber(page.total)} students owe overdue fees, largest first.</p>
          <Table>
            <THead>
              <TR>
                <TH>Student</TH>
                <TH className="max-md:hidden">Parent</TH>
                <TH>Overdue</TH>
                <TH className="text-right">Amount</TH>
              </TR>
            </THead>
            <TBody>
              {page.items.map((i) => (
                <TR key={i.student_id} className="hover:bg-muted/50">
                  <TD>
                    <Link to={`/students/${i.student_id}`} className="font-medium hover:text-primary">
                      {i.student_name}
                    </Link>
                    <span className="block text-xs text-muted-foreground">{classLabel(i.class_id, true)}</span>
                  </TD>
                  <TD className="max-md:hidden">
                    {i.parent_name}
                    <a href={`tel:${i.parent_phone}`} className="block text-xs text-muted-foreground hover:text-primary">
                      {i.parent_phone}
                    </a>
                  </TD>
                  <TD>
                    <div className="flex flex-wrap gap-1">
                      {i.overdue_terms.map((t) => (
                        <Badge key={t} tone="danger">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </TD>
                  <TD className="text-right font-medium text-danger tabular-nums">{formatINR(i.overdue_amount)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <Pagination total={page.total} limit={LIMIT} offset={q.offset} onChange={(offset) => setQ({ offset })} />
        </>
      )}
    </QueryState>
  )
}

function InstalmentTable({ q, setQ }) {
  const { isAdmin } = useSession()
  const [paying, setPaying] = useState(null)
  const today = toISODate(new Date())
  const query = useApi(
    (signal) => feeService.list({ grade: q.grade, class_id: q.class_id, status: q.status, term: q.term, limit: LIMIT, offset: q.offset }, { signal }),
    [q.grade, q.class_id, q.status, q.term, q.offset],
  )
  return (
    <QueryState query={query} skeleton={<TableSkeleton rows={8} />} isEmpty={(d) => !d.items.length} empty={{ title: 'No instalments match' }}>
      {(page) => (
        <>
          <Table>
            <THead>
              <TR>
                <TH>Student</TH>
                <TH>Instalment</TH>
                <TH className="max-md:hidden">Due</TH>
                <TH className="text-right">Paid / due</TH>
                <TH>Status</TH>
                {isAdmin && <TH />}
              </TR>
            </THead>
            <TBody>
              {page.items.map((f) => (
                <TR key={f.fee_id}>
                  <TD>
                    <Link to={`/students/${f.student_id}`} className="font-medium hover:text-primary">
                      {f.student_name}
                    </Link>
                    <span className="block text-xs text-muted-foreground">{classLabel(f.class_id, true)}</span>
                  </TD>
                  <TD>
                    {f.term} · {f.fee_type}
                  </TD>
                  <TD className="tabular-nums max-md:hidden">{formatDate(f.due_date)}</TD>
                  <TD className="text-right tabular-nums">
                    {formatINR(f.amount_paid)} <span className="text-muted-foreground">/ {formatINR(f.amount_due)}</span>
                  </TD>
                  <TD>
                    <FeeStatusBadge fee={f} today={today} />
                  </TD>
                  {isAdmin && (
                    <TD className="text-right">
                      {f.status !== 'paid' && (
                        <Button size="sm" variant="outline" onClick={() => setPaying(f)}>
                          Record
                        </Button>
                      )}
                    </TD>
                  )}
                </TR>
              ))}
            </TBody>
          </Table>
          <Pagination total={page.total} limit={LIMIT} offset={q.offset} onChange={(offset) => setQ({ offset })} />
          <PaymentDialog target={paying} studentName={paying?.student_name} open={Boolean(paying)} onOpenChange={(o) => !o && setPaying(null)} />
        </>
      )}
    </QueryState>
  )
}

function HistoryTable({ q, setQ }) {
  const query = useApi(
    (signal) => feeService.payments({ grade: q.grade, class_id: q.class_id, limit: LIMIT, offset: q.offset }, { signal }),
    [q.grade, q.class_id, q.offset],
  )
  return (
    <QueryState query={query} skeleton={<TableSkeleton rows={8} />} isEmpty={(d) => !d.items.length} empty={{ icon: Receipt, title: 'No payments yet' }}>
      {(page) => (
        <>
          <Table>
            <THead>
              <TR>
                <TH>Paid on</TH>
                <TH>Student</TH>
                <TH className="max-md:hidden">Instalment</TH>
                <TH className="text-right">Amount</TH>
                <TH className="max-lg:hidden">Method</TH>
                <TH className="max-lg:hidden">Receipt</TH>
              </TR>
            </THead>
            <TBody>
              {page.items.map((f) => (
                <TR key={f.payment_id}>
                  <TD className="tabular-nums">{formatDate(f.paid_date)}</TD>
                  <TD>
                    <Link to={`/students/${f.student_id}`} className="font-medium hover:text-primary">
                      {f.student_name}
                    </Link>
                  </TD>
                  <TD className="max-md:hidden">
                    {f.term} · {f.fee_type}
                  </TD>
                  <TD className="text-right tabular-nums">{formatINR(f.amount)}</TD>
                  <TD className="max-lg:hidden">{f.payment_mode}</TD>
                  <TD className="text-muted-foreground max-lg:hidden">{f.receipt_no}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
          <Pagination total={page.total} limit={LIMIT} offset={q.offset} onChange={(offset) => setQ({ offset })} />
        </>
      )}
    </QueryState>
  )
}
