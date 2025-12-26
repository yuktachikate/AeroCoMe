'use client'

import { Package, Plane, Radio } from 'lucide-react'

interface PlatformSelectorProps {
  selectedPlatform: string
  onPlatformChange: (platform: string) => void
}

export default function PlatformSelector({ selectedPlatform, onPlatformChange }: PlatformSelectorProps) {
  const platforms = [
    { 
      id: 'drone', 
      name: 'Drone', 
      icon: Package, 
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-500/20 to-cyan-500/20',
      shadow: 'shadow-blue-500/50'
    },
    { 
      id: 'ga', 
      name: 'GA Aircraft', 
      icon: Plane, 
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-500/20 to-pink-500/20',
      shadow: 'shadow-purple-500/50'
    },
    { 
      id: 'hale', 
      name: 'HALE UAV', 
      icon: Radio, 
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-500/20 to-emerald-500/20',
      shadow: 'shadow-green-500/50'
    }
  ]

  return (
    <div className="flex gap-3">
      {platforms.map((platform) => {
        const Icon = platform.icon
        const isSelected = selectedPlatform === platform.id
        return (
          <button
            key={platform.id}
            onClick={() => onPlatformChange(platform.id)}
            className={`group relative flex flex-col items-center gap-2 px-5 py-3 rounded-2xl font-semibold transition-all duration-300 overflow-hidden min-w-[100px] ${
              isSelected
                ? `bg-gradient-to-br ${platform.gradient} text-white shadow-xl ${platform.shadow} scale-105`
                : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 border border-slate-700/50 hover:border-slate-600'
            }`}
          >
            {isSelected && (
              <div className="absolute inset-0 bg-white/10 shimmer"></div>
            )}
            <div className={`relative z-10 p-2.5 rounded-xl transition-all ${
              isSelected 
                ? 'bg-white/20 scale-110' 
                : 'bg-slate-700/50 group-hover:bg-slate-600/50 group-hover:scale-105'
            }`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className={`relative z-10 text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
              {platform.name}
            </span>
            {isSelected && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30 rounded-b-2xl"></div>
            )}
          </button>
        )
      })}
    </div>
  )
}
