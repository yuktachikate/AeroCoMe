'use client'

import { useState } from 'react'
import Scene3D from './Scene3D'
import PerceptionPanel from './PerceptionPanel'
import PlanningPanel from './PlanningPanel'
import SimulationPanel from './SimulationPanel'
import PerformanceMetrics from './PerformanceMetrics'
import PlatformSelector from './PlatformSelector'
import { usePerformance } from '@/contexts/PerformanceContext'
import { Sparkles, Zap, Shield, Rocket, TrendingUp, Activity } from 'lucide-react'

export default function MainDashboard() {
  const [selectedPlatform, setSelectedPlatform] = useState('drone')
  const [activeTab, setActiveTab] = useState<'perception' | 'planning' | 'simulation'>('perception')
  const { metrics } = usePerformance()

  const tabs = [
    { id: 'perception' as const, label: 'Perception', icon: Sparkles, color: 'from-blue-500 to-cyan-500', desc: '3D Scene Understanding' },
    { id: 'planning' as const, label: 'Planning', icon: Zap, color: 'from-purple-500 to-pink-500', desc: 'Risk-Aware Routes' },
    { id: 'simulation' as const, label: 'Simulation', icon: Shield, color: 'from-green-500 to-emerald-500', desc: '6-DOF Dynamics' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Header */}
      <header className="relative z-50 glass border-b border-white/10 sticky top-0 backdrop-blur-xl">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-500/50 animate-float">
                  <Rocket className="w-8 h-8 text-white" />
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-slate-950 animate-pulse"></div>
              </div>
              <div>
                <h1 className="text-4xl font-black text-white mb-1 tracking-tight">
                  Aero<span className="gradient-text">CoMe</span>
                </h1>
                <p className="text-slate-400 text-sm font-medium">
                  Uncertainty-Aware ViT Acceleration for Risk-Aware 4D Perception & Planning
                </p>
              </div>
            </div>
            <PlatformSelector
              selectedPlatform={selectedPlatform}
              onPlatformChange={setSelectedPlatform}
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-6 py-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Tab Navigation */}
            <div className="glass rounded-3xl p-6 shadow-2xl border border-white/10 card-hover">
              <div className="flex flex-col gap-3 mb-6">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`group relative flex items-center gap-4 px-5 py-4 rounded-2xl font-semibold transition-all duration-300 overflow-hidden ${
                        isActive
                          ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-${tab.color.split('-')[1]}-500/50 scale-105`
                          : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 hover:scale-102'
                      }`}
                    >
                      {isActive && (
                        <div className="absolute inset-0 bg-white/10 shimmer"></div>
                      )}
                      <div className={`relative z-10 p-2 rounded-xl ${isActive ? 'bg-white/20' : 'bg-slate-700/50 group-hover:bg-slate-600/50'}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="relative z-10 flex-1 text-left">
                        <div className="font-bold text-base">{tab.label}</div>
                        <div className={`text-xs ${isActive ? 'text-white/80' : 'text-slate-400'}`}>{tab.desc}</div>
                      </div>
                      {isActive && (
                        <div className="relative z-10">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>

              {/* Tab Content */}
              <div className="min-h-[500px]">
                {activeTab === 'perception' && (
                  <PerceptionPanel platformType={selectedPlatform} />
                )}
                {activeTab === 'planning' && (
                  <PlanningPanel platformType={selectedPlatform} />
                )}
                {activeTab === 'simulation' && (
                  <SimulationPanel platformType={selectedPlatform} />
                )}
              </div>
            </div>

            {/* Performance Metrics */}
            <PerformanceMetrics metrics={metrics} />
          </div>

          {/* Right Panel - 3D Visualization */}
          <div className="lg:col-span-2">
            <div className="glass rounded-3xl p-6 shadow-2xl border border-white/10 h-[calc(100vh-10rem)] overflow-hidden card-hover">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                  <h3 className="text-lg font-bold text-white">3D Visualization</h3>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 rounded-lg">
                  <Activity className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-slate-300 font-medium">Live</span>
                </div>
              </div>
              <div className="h-[calc(100%-3rem)] w-full rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50">
                <Scene3D platformType={selectedPlatform} activeTab={activeTab} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
