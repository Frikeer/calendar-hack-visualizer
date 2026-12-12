import type { ReactNode } from 'react'
import './ChartSwitcher.css'

/** Which chart is shown at the top of the page. */
export type ChartView = 'load' | 'intensity' | 'fitness'

const VIEWS: { view: ChartView; label: string }[] = [
  { view: 'load', label: 'Load & distance' },
  { view: 'intensity', label: 'Volume by intensity' },
  { view: 'fitness', label: 'Fitness & form' },
]

interface Props {
  view: ChartView
  onChange: (view: ChartView) => void
  children: ReactNode
}

/** A toggle choosing which of the weekly charts is shown, above that chart. */
export function ChartSwitcher({ view, onChange, children }: Props) {
  return (
    <section className="chart-switcher">
      <div className="chart-toggle" role="group" aria-label="Chart">
        {VIEWS.map((option) => (
          <button
            key={option.view}
            type="button"
            aria-pressed={view === option.view}
            onClick={() => onChange(option.view)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {children}
    </section>
  )
}
