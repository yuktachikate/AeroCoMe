'use client'

import { useState } from 'react'
import axios from 'axios'
import { Play, Square, AlertCircle, CheckCircle2, Loader2, AlertTriangle, Rocket, Gauge, Zap, Shield } from 'lucide-react'

interface SimulationPanelProps {
  platformType: string
}

export default function SimulationPanel({ platformType }: SimulationPanelProps) {
  const [simulating, setSimulating] = useState(false)
  const [simulation, setSimulation] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  // Default trajectory for testing
  const defaultTrajectory = [
    [0, 0, 50, 0],
    [200, 200, 60, 10],
    [400, 400, 70, 20],
    [600, 600, 80, 30],
    [800, 800, 90, 40],
    [1000, 1000, 100, 50]
  ]

  const handleSimulate = async () => {
    setSimulating(true)
    setError(null)
    setSimulation(null)

    try {
      const response = await axios.post('http://localhost:8000/api/simulation/run', {
        trajectory: defaultTrajectory,
        platform_type: platformType,
        initial_state: {
          position: defaultTrajectory[0].slice(0, 3),
          velocity: [0, 0, 0],
          attitude: [0, 0, 0],
          angular_velocity: [0, 0, 0]
        }
      })

      setSimulation(response.data)
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to run simulation')
    } finally {
      setSimulating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
          <Shield className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">6-DOF Simulation</h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Full flight dynamics with energy & constraint validation
          </p>
        </div>
      </div>
      
      {/* Simulation Controls */}
      <div className="space-y-4">
        <button
          onClick={handleSimulate}
          disabled={simulating}
          className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-700 hover:via-pink-700 hover:to-rose-700 disabled:from-slate-600 disabled:to-slate-700 text-white rounded-2xl font-bold text-base transition-all shadow-xl shadow-purple-500/30 disabled:shadow-none disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
        >
          {simulating ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Running Simulation...</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              <span>Run 6-DOF Simulation</span>
            </>
          )}
        </button>
      </div>

      {/* Simulation Results */}
      {simulation && (
        <div className="space-y-4 p-6 bg-gradient-to-br from-purple-500/20 via-pink-500/20 to-rose-500/20 rounded-2xl border border-purple-500/30 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            {simulation.success ? (
              <div className="p-2 bg-green-500/20 rounded-xl">
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              </div>
            ) : (
              <div className="p-2 bg-red-500/20 rounded-xl">
                <AlertCircle className="w-6 h-6 text-red-400" />
              </div>
            )}
            <div>
              <h3 className="text-lg font-bold text-white">
                Simulation {simulation.success ? 'Successful' : 'Failed'}
              </h3>
              <p className={`text-xs mt-0.5 ${
                simulation.success ? 'text-green-300/70' : 'text-red-300/70'
              }`}>
                {simulation.success ? 'All checks passed' : 'Validation failed'}
              </p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-yellow-400" />
                <div className="text-slate-400 text-xs font-medium">Energy Consumed</div>
              </div>
              <div className="text-3xl font-black text-white">
                {(simulation.energy_consumed / 3600).toFixed(2)} Wh
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Rocket className="w-4 h-4 text-blue-400" />
                <div className="text-slate-400 text-xs font-medium">States Recorded</div>
              </div>
              <div className="text-3xl font-black text-white">
                {simulation.states?.length || 0}
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Gauge className={`w-4 h-4 ${
                  simulation.energy_feasible ? 'text-green-400' : 'text-red-400'
                }`} />
                <div className="text-slate-400 text-xs font-medium">Energy Feasible</div>
              </div>
              <div className={`text-3xl font-black ${
                simulation.energy_feasible ? 'text-green-400' : 'text-red-400'
              }`}>
                {simulation.energy_feasible ? 'Yes' : 'No'}
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Shield className={`w-4 h-4 ${
                  simulation.dynamics_feasible ? 'text-green-400' : 'text-red-400'
                }`} />
                <div className="text-slate-400 text-xs font-medium">Dynamics Feasible</div>
              </div>
              <div className={`text-3xl font-black ${
                simulation.dynamics_feasible ? 'text-green-400' : 'text-red-400'
              }`}>
                {simulation.dynamics_feasible ? 'Yes' : 'No'}
              </div>
            </div>
          </div>

          {/* Violations */}
          {simulation.violations && simulation.violations.length > 0 && (
            <div className="pt-4 border-t border-slate-700/50">
              <div className="flex items-center gap-2 mb-3 p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-400 text-sm font-bold">Violations</span>
              </div>
              <ul className="space-y-2">
                {simulation.violations.map((violation: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-red-300/90 bg-red-500/5 p-2 rounded-lg">
                    <span className="text-red-400 mt-0.5">•</span>
                    <span>{violation}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Warnings */}
          {simulation.warnings && simulation.warnings.length > 0 && (
            <div className="pt-4 border-t border-slate-700/50">
              <div className="flex items-center gap-2 mb-3 p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-400 text-sm font-bold">Warnings</span>
              </div>
              <ul className="space-y-2">
                {simulation.warnings.map((warning: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-yellow-300/90 bg-yellow-500/5 p-2 rounded-lg">
                    <span className="text-yellow-400 mt-0.5">•</span>
                    <span>{warning}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-4 p-5 bg-red-500/20 border border-red-500/30 rounded-2xl">
          <div className="p-2 bg-red-500/20 rounded-xl flex-shrink-0">
            <AlertCircle className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <p className="text-red-400 font-bold mb-1">Simulation Error</p>
            <p className="text-red-300/80 text-sm">{error}</p>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="p-5 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl">
        <div className="flex items-start gap-3">
          <div className="p-1.5 bg-purple-500/20 rounded-lg">
            <Shield className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-xs text-purple-200/90 leading-relaxed">
            Simulates <strong className="text-purple-100">6-DOF flight dynamics</strong> with energy and constraint validation.
            Checks for feasibility and safety violations in real-time.
          </p>
        </div>
      </div>
    </div>
  )
}
