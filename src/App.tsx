import { useState } from 'react'
import { ChartSwitcher } from './components/ChartSwitcher'
import { FileLoader } from './components/FileLoader'
import { PaceSettings } from './components/PaceSettings'
import { PlanView } from './components/PlanView'
import { VolumeByIntensityChart } from './components/VolumeByIntensityChart'
import { WeeklyVolumeChart } from './components/WeeklyVolumeChart'
import { loadPlan } from './plan/load'
import type { Paces } from './plan/duration'
import type { LoadWeights } from './plan/trainingLoad'
import type { Plan } from './plan/model'
import {
  loadChartView,
  loadLoadWeights,
  loadPaces,
  saveChartView,
  saveLoadWeights,
  savePaces,
  type ChartView,
} from './settings'

interface Loaded {
  plan: Plan
  fileName: string
}

function App() {
  const [loaded, setLoaded] = useState<Loaded>()
  const [error, setError] = useState<string>()
  const [paces, setPaces] = useState<Paces>(loadPaces)
  const [weights, setWeights] = useState<LoadWeights>(loadLoadWeights)
  const [chartView, setChartView] = useState<ChartView>(loadChartView)

  function handleChartViewChange(next: ChartView) {
    setChartView(next)
    saveChartView(next)
  }

  function handlePacesChange(next: Paces) {
    setPaces(next)
    savePaces(next)
  }

  function handleWeightsChange(next: LoadWeights) {
    setWeights(next)
    saveLoadWeights(next)
  }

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
          <ChartSwitcher view={chartView} onChange={handleChartViewChange}>
            {chartView === 'load' ? (
              <WeeklyVolumeChart plan={loaded.plan} paces={paces} weights={weights} />
            ) : (
              <VolumeByIntensityChart plan={loaded.plan} />
            )}
          </ChartSwitcher>
          <PaceSettings
            paces={paces}
            weights={weights}
            onPacesChange={handlePacesChange}
            onWeightsChange={handleWeightsChange}
          />
          <PlanView plan={loaded.plan} paces={paces} />
        </>
      ) : (
        <FileLoader onLoad={handleLoad} onError={setError} />
      )}
    </main>
  )
}

export default App
