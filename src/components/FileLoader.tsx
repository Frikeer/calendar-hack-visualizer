import { useState, type DragEvent } from 'react'
import examplePlan from '../../example/plan.ics?raw'
import './FileLoader.css'

interface Props {
  onLoad: (icsText: string, fileName: string) => void
  /** Called when the browser can't read the file, e.g. it was moved after being picked. */
  onError: (message: string) => void
}

export function FileLoader({ onLoad, onError }: Props) {
  const [dragging, setDragging] = useState(false)

  async function loadFile(file: File | undefined) {
    if (!file) return
    let text: string
    try {
      text = await file.text()
    } catch (e) {
      onError(`Could not read ${file.name}: ${e instanceof Error ? e.message : String(e)}`)
      return
    }
    onLoad(text, file.name)
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault()
    setDragging(false)
    void loadFile(e.dataTransfer.files[0])
  }

  return (
    <div
      className={`file-loader${dragging ? ' dragging' : ''}`}
      onDragOver={(e) => {
        e.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <p>
        Drop a Calendar Hack <code>.ics</code> file here, or
      </p>
      <div className="file-loader-actions">
        <label className="button">
          Choose file
          <input
            type="file"
            accept=".ics,text/calendar"
            onChange={(e) => {
              void loadFile(e.target.files?.[0])
              // Clear the choice so picking the same file again (e.g. after fixing it) still loads it.
              e.target.value = ''
            }}
            hidden
          />
        </label>
        <button type="button" className="button secondary" onClick={() => onLoad(examplePlan, 'plan.ics (example)')}>
          Load example
        </button>
      </div>
    </div>
  )
}
