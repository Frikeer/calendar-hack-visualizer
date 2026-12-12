import type { ReactNode } from 'react'
import type { Week } from '../plan/model'

/** First tooltip line: `Week 3 · Feb 8 · Endurance`. */
export function TooltipHeader({ week, when }: { week: Week; when: string }) {
  return (
    <div className="muted">
      {week.label} · {when}
      {week.phase && ` · ${week.phase}`}
    </div>
  )
}

interface RowProps {
  value: ReactNode
  label: string
  /** The legend key's class, e.g. `key-distance`, or its colour, so the row matches the chart legend. */
  keyClass?: string
  keyColor?: string
  /** A summary line below a divider, without a key (e.g. a total, or a value not drawn in the chart). */
  total?: boolean
}

/** One tooltip line: the legend key, the value in bold, then what it is. */
export function TooltipRow({ value, label, keyClass, keyColor, total }: RowProps) {
  return (
    <div className={total ? 'tooltip-total' : 'tooltip-row'}>
      {!total && <span className={keyClass ? `key ${keyClass}` : 'key'} style={keyColor ? { background: keyColor } : undefined} />}
      <strong>{value}</strong> <span className="muted">{label}</span>
    </div>
  )
}
