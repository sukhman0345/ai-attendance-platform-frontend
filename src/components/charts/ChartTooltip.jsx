/** Shared tooltip for Recharts: label + coloured series rows. */
export function ChartTooltip({ active, payload, label, labelFormatter, valueFormatter = (v) => v }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border bg-surface px-3 py-2 text-xs shadow-panel">
      <p className="mb-1 font-medium">{labelFormatter ? labelFormatter(label, payload) : label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} className="flex items-center gap-2 text-muted-foreground">
          <span className="size-2 rounded-sm" style={{ background: p.color || p.fill }} />
          <span>{p.name}</span>
          <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">{valueFormatter(p.value, p)}</span>
        </p>
      ))}
    </div>
  )
}
