import { useState } from 'react'
import { formatPace } from '../format'
import type { PacedIntensity, Paces } from '../plan/duration'
import type { LoadWeights } from '../plan/trainingLoad'
import { DEFAULT_LOAD_WEIGHTS, DEFAULT_PACES, parsePace, parseWeight } from '../settings'
import { INTENSITIES } from './intensities'
import './PaceSettings.css'

const PACED = Object.keys(DEFAULT_PACES) as PacedIntensity[]

interface Props {
  paces: Paces
  weights: LoadWeights
  onPacesChange: (paces: Paces) => void
  onWeightsChange: (weights: LoadWeights) => void
}

/** Pace (min:sec per km) and load weight per intensity, used to estimate training time and load. */
export function PaceSettings({ paces, weights, onPacesChange, onWeightsChange }: Props) {
  // Bumped on Reset so the inputs drop what was typed; keying on the value would remount them on every valid keystroke.
  const [resetCount, setResetCount] = useState(0)
  return (
    <section className="pace-settings">
      <div className="pace-settings-header">
        <span className="pace-settings-title">Your paces and load weights</span>
        <span className="muted">pace in min/km; load = minutes × weight</span>
        <button
          type="button"
          className="button secondary pace-reset"
          onClick={() => {
            onPacesChange({ ...DEFAULT_PACES })
            onWeightsChange({ ...DEFAULT_LOAD_WEIGHTS })
            setResetCount((n) => n + 1)
          }}
        >
          Reset
        </button>
      </div>
      <div className="pace-inputs">
        {PACED.map((intensity) => {
          const { label, color } = INTENSITIES[intensity]
          return (
            <div key={intensity} className="pace-input">
              <span className="pace-label">
                <span className="swatch" style={{ background: color }} />
                {label}
              </span>
              <SettingInput
                key={`pace-${resetCount}`}
                value={paces[intensity]}
                parse={parsePace}
                format={formatPace}
                inputMode="numeric"
                ariaLabel={`${label} pace in minutes and seconds per km`}
                onCommit={(seconds) => onPacesChange({ ...paces, [intensity]: seconds })}
              />
              <span className="weight-input">
                <span className="muted">×</span>
                <SettingInput
                  key={`weight-${resetCount}`}
                  value={weights[intensity]}
                  parse={parseWeight}
                  format={String}
                  inputMode="decimal"
                  ariaLabel={`${label} load weight`}
                  onCommit={(weight) => onWeightsChange({ ...weights, [intensity]: weight })}
                />
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

interface SettingInputProps {
  value: number
  parse: (text: string) => number | undefined
  format: (value: number) => string
  inputMode: 'numeric' | 'decimal'
  ariaLabel: string
  onCommit: (value: number) => void
}

function SettingInput({ value, parse, format, inputMode, ariaLabel, onCommit }: SettingInputProps) {
  // Local text so partial input like `5:` doesn't reset; valid values are committed as you type.
  const [text, setText] = useState(format(value))
  return (
    <input
      type="text"
      inputMode={inputMode}
      value={text}
      aria-invalid={parse(text) === undefined}
      aria-label={ariaLabel}
      onChange={(e) => {
        setText(e.target.value)
        const parsed = parse(e.target.value)
        if (parsed !== undefined) onCommit(parsed)
      }}
      onBlur={() => setText(format(value))}
    />
  )
}
