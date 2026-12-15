// Literal colours (SVG presentation attributes do not reliably resolve CSS variables).
export const CHART = {
  primary: '#17614f',
  primarySoft: '#8fb7a8',
  amber: '#d9922e',
  neutral: '#c9ccc6',
  danger: '#b3261e',
  grid: '#ecece7',
  axis: '#646b67',
}

export const axisProps = {
  tick: { fill: CHART.axis, fontSize: 12 },
  tickLine: false,
  axisLine: false,
}
