'use client'

import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import PerceptionVisualization from './PerceptionVisualization'
import PlanningVisualization from './PlanningVisualization'
import SimulationVisualization from './SimulationVisualization'

interface Scene3DProps {
  platformType: string
  activeTab: 'perception' | 'planning' | 'simulation'
}

function CameraController({ platformType }: { platformType: string }) {
  const { camera } = useThree()
  
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      if (platformType === 'hale') {
        camera.position.set(0, 5000, 10000)
        camera.far = 50000
      } else if (platformType === 'ga') {
        camera.position.set(0, 500, 1000)
        camera.far = 5000
      } else {
        camera.position.set(0, 50, 100)
        camera.far = 1000
      }
      camera.updateProjectionMatrix()
    }
  }, [platformType, camera])
  
  return null
}

function OrbitControls() {
  const { camera, gl } = useThree()
  const controlsRef = useRef<any>(null)
  
  useEffect(() => {
    import('three/examples/jsm/controls/OrbitControls.js').then((module) => {
      const OrbitControls = module.OrbitControls
      controlsRef.current = new OrbitControls(camera, gl.domElement)
      controlsRef.current.enableDamping = true
      controlsRef.current.dampingFactor = 0.05
      controlsRef.current.minDistance = 10
      controlsRef.current.maxDistance = 20000
      controlsRef.current.enablePan = true
      controlsRef.current.enableZoom = true
      controlsRef.current.enableRotate = true
    })
    
    return () => {
      if (controlsRef.current) {
        controlsRef.current.dispose()
      }
    }
  }, [camera, gl])
  
  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.update()
    }
  })
  
  return null
}

export default function Scene3D({ platformType, activeTab }: Scene3DProps) {
  const cameraPosition = platformType === 'hale' ? [0, 5000, 10000] : platformType === 'ga' ? [0, 500, 1000] : [0, 50, 100]
  const cameraFar = platformType === 'hale' ? 50000 : platformType === 'ga' ? 5000 : 1000
  
  return (
    <div className="relative w-full h-full">
      <Canvas 
        className="w-full h-full"
        camera={{ fov: 50, near: 0.1, far: cameraFar, position: cameraPosition }}
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <CameraController platformType={platformType} />
          <OrbitControls />
          
          {/* Enhanced Lighting */}
          <ambientLight intensity={0.6} />
          <directionalLight position={[10, 10, 5]} intensity={1.2} castShadow />
          <directionalLight position={[-10, 5, -5]} intensity={0.5} />
          <pointLight position={[0, 10, 0]} intensity={0.3} />
          
          {/* Enhanced Grid */}
          <gridHelper 
            args={[
              platformType === 'hale' ? 1000 : platformType === 'ga' ? 500 : 100, 
              platformType === 'hale' ? 100 : platformType === 'ga' ? 50 : 20, 
              '#4b5563', 
              '#6b7280'
            ]} 
          />
          
          {/* Axes Helper */}
          <axesHelper args={[platformType === 'hale' ? 1000 : platformType === 'ga' ? 500 : 100]} />
          
          {/* Content based on active tab */}
          {activeTab === 'perception' && (
            <PerceptionVisualization platformType={platformType} />
          )}
          {activeTab === 'planning' && (
            <PlanningVisualization platformType={platformType} />
          )}
          {activeTab === 'simulation' && (
            <SimulationVisualization platformType={platformType} />
          )}
        </Suspense>
      </Canvas>
      
      {/* Enhanced Controls Overlay */}
      <div className="absolute bottom-6 left-6 glass rounded-2xl p-4 shadow-2xl border border-white/10">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <h4 className="text-sm font-bold text-white">3D Controls</h4>
        </div>
        <div className="space-y-2 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <div className="w-6 h-6 bg-slate-700/50 rounded flex items-center justify-center text-[10px]">L</div>
            <span>Left Click + Drag: Rotate</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <div className="w-6 h-6 bg-slate-700/50 rounded flex items-center justify-center text-[10px]">R</div>
            <span>Right Click + Drag: Pan</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <div className="w-6 h-6 bg-slate-700/50 rounded flex items-center justify-center text-[10px]">⚡</div>
            <span>Scroll: Zoom In/Out</span>
          </div>
        </div>
      </div>
      
      {/* Status Badge */}
      <div className="absolute top-6 right-6 glass rounded-xl px-4 py-2 shadow-xl border border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-xs font-bold text-white">Live 3D View</span>
        </div>
      </div>
    </div>
  )
}
