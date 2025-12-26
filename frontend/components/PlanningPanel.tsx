'use client'

import { useState } from 'react'
import axios from 'axios'
import { Navigation, MapPin, AlertTriangle, CheckCircle2, Loader2, Route, Target, Clock, Battery } from 'lucide-react'

interface PlanningPanelProps {
  platformType: string
}

export default function PlanningPanel({ platformType }: PlanningPanelProps) {
  const [planning, setPlanning] = useState(false)
  const [plan, setPlan] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  
  const [start, setStart] = useState({ x: 0, y: 0, z: 50, t: 0 })
  const [goal, setGoal] = useState({ x: 1000, y: 1000, z: 100, t: 60 })

  const handlePlan = async () => {
    setPlanning(true)
    setError(null)
    setPlan(null)

    try {
      const response = await axios.post('http://localhost:8000/api/planning/generate', {
        start: [start.x, start.y, start.z, start.t],
        goal: [goal.x, goal.y, goal.z, goal.t],
        platform_type: platformType,
        constraints: {
          min_altitude: platformType === 'drone' ? 10 : platformType === 'ga' ? 500 : 1000,
          max_altitude: platformType === 'drone' ? 120 : platformType === 'ga' ? 3000 : 20000,
          no_fly_zones: []
        }
      })

      setPlan(response.data)
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to generate plan')
    } finally {
      setPlanning(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
          <Navigation className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white">4D Risk-Aware Planning</h2>
          <p className="text-slate-400 text-xs mt-0.5">
            Generate optimal flight paths with uncertainty awareness
          </p>
        </div>
      </div>
      
      {/* Start Point */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-white flex items-center gap-2">
          <MapPin className="w-4 h-4 text-green-400" />
          Start Point
        </label>
        <div className="grid grid-cols-4 gap-3">
          {['x', 'y', 'z', 't'].map((coord, idx) => (
            <div key={coord}>
              <label className="text-xs text-slate-400 mb-1.5 block font-medium uppercase tracking-wide">
                {coord}
              </label>
              <input
                type="number"
                value={start[coord as keyof typeof start]}
                onChange={(e) => setStart({ ...start, [coord]: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-700/50 text-white rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                placeholder="0"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Goal Point */}
      <div className="space-y-3">
        <label className="block text-sm font-bold text-white flex items-center gap-2">
          <Target className="w-4 h-4 text-red-400" />
          Goal Point
        </label>
        <div className="grid grid-cols-4 gap-3">
          {['x', 'y', 'z', 't'].map((coord) => (
            <div key={coord}>
              <label className="text-xs text-slate-400 mb-1.5 block font-medium uppercase tracking-wide">
                {coord}
              </label>
              <input
                type="number"
                value={goal[coord as keyof typeof goal]}
                onChange={(e) => setGoal({ ...goal, [coord]: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2.5 bg-slate-900/60 border border-slate-700/50 text-white rounded-xl text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                placeholder="0"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Generate Plan Button */}
      <button
        onClick={handlePlan}
        disabled={planning}
        className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 hover:from-green-700 hover:via-emerald-700 hover:to-teal-700 disabled:from-slate-600 disabled:to-slate-700 text-white rounded-2xl font-bold text-base transition-all shadow-xl shadow-green-500/30 disabled:shadow-none disabled:cursor-not-allowed transform hover:scale-105 active:scale-95"
      >
        {planning ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Generating Plan...</span>
          </>
        ) : (
          <>
            <Navigation className="w-5 h-5" />
            <span>Generate Flight Plan</span>
          </>
        )}
      </button>

      {/* Plan Results */}
      {plan && (
        <div className="space-y-4 p-6 bg-gradient-to-br from-green-500/20 via-emerald-500/20 to-teal-500/20 rounded-2xl border border-green-500/30 shadow-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-500/20 rounded-xl">
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Plan Generated</h3>
              <p className="text-green-300/70 text-xs">Risk-aware trajectory optimized</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Route className="w-4 h-4 text-blue-400" />
                <div className="text-slate-400 text-xs font-medium">Waypoints</div>
              </div>
              <div className="text-3xl font-black text-white">{plan.num_waypoints}</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className={`w-4 h-4 ${
                  plan.risk_score < 0.3 ? 'text-green-400' :
                  plan.risk_score < 0.7 ? 'text-yellow-400' : 'text-red-400'
                }`} />
                <div className="text-slate-400 text-xs font-medium">Risk Score</div>
              </div>
              <div className={`text-3xl font-black ${
                plan.risk_score < 0.3 ? 'text-green-400' :
                plan.risk_score < 0.7 ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {plan.risk_score.toFixed(3)}
              </div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Battery className="w-4 h-4 text-purple-400" />
                <div className="text-slate-400 text-xs font-medium">Energy Cost</div>
              </div>
              <div className="text-3xl font-black text-white">{plan.energy_cost.toFixed(2)}</div>
            </div>
            <div className="bg-slate-900/60 rounded-xl p-4 border border-slate-700/50 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <div className="text-slate-400 text-xs font-medium">Time Cost</div>
              </div>
              <div className="text-3xl font-black text-white">{plan.time_cost.toFixed(1)}s</div>
            </div>
          </div>

          {/* Feasibility Status */}
          <div className="pt-4 border-t border-slate-700/50 space-y-2">
            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
              plan.energy_feasible 
                ? 'bg-green-500/10 border-green-500/30' 
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              {plan.energy_feasible ? (
                <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
              )}
              <span className={`text-sm font-bold ${
                plan.energy_feasible ? 'text-green-400' : 'text-red-400'
              }`}>
                Energy {plan.energy_feasible ? 'Feasible' : 'Not Feasible'}
              </span>
            </div>
            <div className={`flex items-center gap-3 p-4 rounded-xl border ${
              plan.dynamics_feasible 
                ? 'bg-green-500/10 border-green-500/30' 
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              {plan.dynamics_feasible ? (
                <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
              )}
              <span className={`text-sm font-bold ${
                plan.dynamics_feasible ? 'text-green-400' : 'text-red-400'
              }`}>
                Dynamics {plan.dynamics_feasible ? 'Feasible' : 'Not Feasible'}
              </span>
            </div>
          </div>

          {/* Warnings */}
          {plan.warnings && plan.warnings.length > 0 && (
            <div className="pt-4 border-t border-slate-700/50">
              <div className="flex items-center gap-2 mb-3 p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-400 text-sm font-bold">Warnings</span>
              </div>
              <ul className="space-y-2">
                {plan.warnings.map((warning: string, idx: number) => (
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
            <AlertTriangle className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <p className="text-red-400 font-bold mb-1">Planning Error</p>
            <p className="text-red-300/80 text-sm">{error}</p>
          </div>
        </div>
      )}
    </div>
  )
}
