'use client'

import { useRef, useState, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface SimulationVisualizationProps {
  platformType: string
}

export default function SimulationVisualization({ platformType }: SimulationVisualizationProps) {
  const [trajectory, setTrajectory] = useState<number[][]>([])
  const [isPlaying, setIsPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const aircraftRef = useRef<THREE.Group>(null)
  const progressRef = useRef(0)

  useEffect(() => {
    // Generate trajectory based on platform
    let sampleTrajectory: number[][]
    
    if (platformType === 'hale') {
      sampleTrajectory = [
        [0, 0, 5000, 0],
        [2000, 2000, 6000, 100],
        [4000, 4000, 7000, 200],
        [6000, 6000, 8000, 300],
        [8000, 8000, 9000, 400],
        [10000, 10000, 10000, 500]
      ]
    } else if (platformType === 'ga') {
      sampleTrajectory = [
        [0, 0, 500, 0],
        [500, 500, 600, 20],
        [1000, 1000, 700, 40],
        [1500, 1500, 800, 60],
        [2000, 2000, 900, 80],
        [2500, 2500, 1000, 100]
      ]
    } else {
      sampleTrajectory = [
        [0, 0, 50, 0],
        [200, 200, 60, 10],
        [400, 400, 70, 20],
        [600, 600, 80, 30],
        [800, 800, 90, 40],
        [1000, 1000, 100, 50]
      ]
    }
    
    setTrajectory(sampleTrajectory)
  }, [platformType])

  // Animate aircraft along trajectory
  useFrame((state, delta) => {
    if (aircraftRef.current && trajectory.length > 0 && isPlaying) {
      progressRef.current += delta * speed * 0.1
      const totalTime = 10 / speed
      const progress = (progressRef.current % totalTime) / totalTime
      
      const idx = Math.floor(progress * (trajectory.length - 1))
      const nextIdx = Math.min(idx + 1, trajectory.length - 1)
      const t = (progress * (trajectory.length - 1)) % 1

      const current = trajectory[idx]
      const next = trajectory[nextIdx]

      if (current && next) {
        const x = current[0] + (next[0] - current[0]) * t
        const y = current[2] + (next[2] - current[2]) * t
        const z = current[1] + (next[1] - current[1]) * t

        aircraftRef.current.position.set(x, y, z)

        // Smooth orientation
        const direction = new THREE.Vector3(
          next[0] - current[0],
          next[2] - current[2],
          next[1] - current[1]
        ).normalize()
        
        if (direction.length() > 0) {
          const target = aircraftRef.current.position.clone().add(direction)
          aircraftRef.current.lookAt(target)
        }
      }
    }
  })

  const lineGeometry = useMemo(() => {
    if (trajectory.length === 0) return null
    const points = trajectory.map(wp => new THREE.Vector3(wp[0], wp[2], wp[1]))
    const geom = new THREE.BufferGeometry().setFromPoints(points)
    return geom
  }, [trajectory])

  if (trajectory.length === 0 || !lineGeometry) return null

  const scale = platformType === 'hale' ? 5 : platformType === 'ga' ? 2 : 1

  return (
    <group>
      {/* Trajectory Path with gradient */}
      <line geometry={lineGeometry}>
        <lineBasicMaterial color="#a855f7" linewidth={3} />
      </line>
      
      {/* Trajectory tube for better visibility */}
      <mesh>
        <tubeGeometry args={[
          new THREE.CatmullRomCurve3(
            trajectory.map(wp => new THREE.Vector3(wp[0], wp[2], wp[1]))
          ),
          100,
          2,
          8,
          false
        ]} />
        <meshStandardMaterial 
          color="#a855f7" 
          transparent 
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Enhanced Aircraft Model */}
      <group ref={aircraftRef} scale={scale}>
        {/* Fuselage */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[20, 6, 40]} />
          <meshStandardMaterial 
            color="#3b82f6" 
            metalness={0.9} 
            roughness={0.1}
            emissive="#1e40af"
            emissiveIntensity={0.2}
          />
        </mesh>
        
        {/* Main Wings */}
        <mesh position={[0, 0, 0]} rotation={[0, 0, 0]}>
          <boxGeometry args={[60, 2, 10]} />
          <meshStandardMaterial 
            color="#1e40af" 
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
        
        {/* Tail */}
        <mesh position={[0, 5, -15]}>
          <boxGeometry args={[2, 15, 8]} />
          <meshStandardMaterial color="#1e3a8a" />
        </mesh>
        
        {/* Propeller/Engine glow */}
        <mesh position={[0, 0, 20]}>
          <cylinderGeometry args={[3, 3, 2, 16]} />
          <meshStandardMaterial 
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={0.5}
          />
        </mesh>
        
        {/* Navigation lights */}
        <mesh position={[30, 0, 0]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial 
            color="#ef4444"
            emissive="#dc2626"
            emissiveIntensity={1}
          />
        </mesh>
        <mesh position={[-30, 0, 0]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshStandardMaterial 
            color="#22c55e"
            emissive="#16a34a"
            emissiveIntensity={1}
          />
        </mesh>
      </group>

      {/* Enhanced Waypoint Markers */}
      {trajectory.map((wp, idx) => (
        <group key={idx}>
          <mesh position={[wp[0], wp[2], wp[1]]}>
            <sphereGeometry args={[5, 16, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? '#22c55e' : idx === trajectory.length - 1 ? '#ef4444' : '#a855f7'}
              emissive={idx === 0 ? '#16a34a' : idx === trajectory.length - 1 ? '#dc2626' : '#9333ea'}
              emissiveIntensity={0.5}
              transparent
              opacity={0.8}
            />
          </mesh>
          {/* Waypoint label ring */}
          <mesh position={[wp[0], wp[2] + 10, wp[1]]}>
            <torusGeometry args={[8, 1, 8, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? '#22c55e' : idx === trajectory.length - 1 ? '#ef4444' : '#a855f7'}
              transparent
              opacity={0.6}
            />
          </mesh>
        </group>
      ))}
      
      {/* Ground plane for reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -10, 0]}>
        <planeGeometry args={[2000, 2000]} />
        <meshStandardMaterial 
          color="#1f2937" 
          transparent 
          opacity={0.3}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
