import { useState } from 'react'
import { FileLoader } from './components/FileLoader'
import { PlanView } from './components/PlanView'
import { VolumeByIntensityChart } from './components/VolumeByIntensityChart'
import { WeeklyVolumeChart } from './components/WeeklyVolumeChart'
import { loadPlan } from './plan/load'
import type { Plan } from './plan/model'

interface Loaded {
  plan: Plan
  fileName: string
}

function App() {
  const [loaded, setLoaded] = useState<Loaded>()
  const [error, setError] = useState<string>()

  function handleLoad(icsText: string, fileName: string) {
    try {
      setLoaded({ plan: loadPlan(icsText), fileName })
      setError(undefined)
    } catch (e) {
      setError(`Could not read ${fileName}: ${e instanceof Error ? e.message : String(e)}`)
    }
  }

  return (
    <main>
      <header className="app-header">
        <h1>Training Plan Visualizer</h1>
        {loaded && (
          <div className="app-file">
            <span className="muted">{loaded.fileName}</span>
            <button type="button" className="button secondary" onClick={() => setLoaded(undefined)}>
              Load another file
            </button>
          </div>
        )}
      </header>
      {error && <p className="error">{error}</p>}
      {loaded ? (
        <>
          <WeeklyVolumeChart plan={loaded.plan} />
          <VolumeByIntensityChart plan={loaded.plan} />
          <PlanView plan={loaded.plan} />
        </>
      ) : (
        <FileLoader onLoad={handleLoad} />
      )}
    </main>
  )
}

export default App
