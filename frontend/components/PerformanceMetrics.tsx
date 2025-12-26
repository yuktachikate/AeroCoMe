'use client'

import { Activity, Zap, Gauge, TrendingUp, Cpu, Battery, Wifi } from 'lucide-react'

interface PerformanceMetricsProps {
  metrics: {
    fps: number
    latency_ms: number
    tokens_processed: number
    speedup: number
    power_draw_w: number
    gpu_utilization: number
  } | null
}

export default function PerformanceMetrics({ metrics }: PerformanceMetricsProps) {
  if (!metrics) {
    return (
      <div className="glass rounded-3xl p-6 shadow-2xl border border-white/10">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-white">Edge Performance</h3>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-blue-500"></div>
            <div className="absolute inset-0 animate-spin rounded-full h-12 w-12 border-4 border-transparent border-r-cyan-500" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
        </div>
        <p className="text-center text-slate-400 text-sm mt-4">Loading metrics...</p>
      </div>
    )
  }

  const metricsData = [
    {
      label: 'FPS',
      value: metrics.fps.toFixed(1),
      icon: Activity,
      color: 'blue',
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-500/20 to-cyan-500/20'
    },
    {
      label: 'Latency',
      value: `${metrics.latency_ms.toFixed(1)} ms`,
      icon: Gauge,
      color: 'green',
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-500/20 to-emerald-500/20'
    },
    {
      label: 'Speedup',
      value: `${metrics.speedup.toFixed(2)}x`,
      icon: TrendingUp,
      color: 'yellow',
      gradient: 'from-yellow-500 to-orange-500',
      bgGradient: 'from-yellow-500/20 to-orange-500/20'
    },
    {
      label: 'Power',
      value: `${metrics.power_draw_w.toFixed(1)} W`,
      icon: Zap,
      color: 'purple',
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-500/20 to-pink-500/20'
    },
  ]

  return (
    <div className="glass rounded-3xl p-6 shadow-2xl border border-white/10">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">Edge Performance</h3>
          <p className="text-slate-400 text-xs">NVIDIA Thor / Jetson</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {metricsData.map((metric, idx) => {
          const Icon = metric.icon
          return (
            <div 
              key={idx}
              className={`p-4 bg-gradient-to-br ${metric.bgGradient} rounded-2xl border border-${metric.color}-500/20 backdrop-blur-sm card-hover`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 bg-gradient-to-br ${metric.gradient} rounded-xl shadow-lg`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs font-medium mb-0.5">{metric.label}</div>
                    <div className="text-2xl font-black text-white">{metric.value}</div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {/* GPU Utilization */}
        <div className="p-4 bg-gradient-to-br from-pink-500/20 to-purple-500/20 rounded-2xl border border-pink-500/20 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-pink-500 to-purple-500 rounded-xl shadow-lg">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-slate-400 text-xs font-medium mb-0.5">GPU Utilization</div>
                <div className="text-2xl font-black text-white">
                  {(metrics.gpu_utilization * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
          <div className="w-full bg-slate-900/60 rounded-full h-3 overflow-hidden border border-slate-700/50">
            <div
              className="bg-gradient-to-r from-pink-500 to-purple-500 h-3 rounded-full transition-all duration-500 shadow-lg shadow-pink-500/50"
              style={{ width: `${metrics.gpu_utilization * 100}%` }}
            />
          </div>
        </div>

        {/* Tokens Processed */}
        <div className="p-4 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-2xl border border-cyan-500/20 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl shadow-lg">
                <Battery className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-slate-400 text-xs font-medium mb-0.5">Tokens Processed</div>
                <div className="text-2xl font-black text-white">
                  {metrics.tokens_processed.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <Wifi className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
