import { useState } from 'react'
import { formatPace } from '../format'
import type { PacedIntensity, Paces } from '../plan/duration'
import { DEFAULT_PACES, parsePace } from '../paces'
import { INTENSITIES } from './intensities'
import './PaceSettings.css'

const PACED = Object.keys(DEFAULT_PACES) as PacedIntensity[]

interface Props {
  paces: Paces
  onChange: (paces: Paces) => void
}

/** Pace inputs (min:sec per km) used to estimate how long each workout takes. */
export function PaceSettings({ paces, onChange }: Props) {
  return (
    <section className="pace-settings">
      <div className="pace-settings-header">
        <span className="pace-settings-title">Your paces</span>
        <span className="muted">min/km, used to estimate training time</span>
        <button type="button" className="button secondary pace-reset" onClick={() => onChange({ ...DEFAULT_PACES })}>
          Reset
        </button>
      </div>
      <div className="pace-inputs">
        {PACED.map((intensity) => (
          <PaceInput
            key={`${intensity}-${paces[intensity]}`}
            intensity={intensity}
            value={paces[intensity]}
            onCommit={(seconds) => onChange({ ...paces, [intensity]: seconds })}
          />
        ))}
      </div>
    </section>
  )
}

function PaceInput({
  intensity,
  value,
  onCommit,
}: {
  intensity: PacedIntensity
  value: number
  onCommit: (seconds: number) => void
}) {
  // Local text so partial input like `5:` doesn't reset; valid paces are committed as you type.
  const [text, setText] = useState(formatPace(value))
  const invalid = parsePace(text) === undefined
  const { label, color } = INTENSITIES[intensity]

  return (
    <label className="pace-input">
      <span className="pace-label">
        <span className="swatch" style={{ background: color }} />
        {label}
      </span>
      <input
        type="text"
        inputMode="numeric"
        value={text}
        aria-invalid={invalid}
        aria-label={`${label} pace in minutes and seconds per km`}
        onChange={(e) => {
          setText(e.target.value)
          const seconds = parsePace(e.target.value)
          if (seconds !== undefined) onCommit(seconds)
        }}
        onBlur={() => setText(formatPace(value))}
      />
    </label>
  )
}
