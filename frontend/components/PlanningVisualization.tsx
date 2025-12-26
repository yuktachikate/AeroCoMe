'use client'

import { useState, useEffect, useMemo } from 'react'
import * as THREE from 'three'

interface PlanningVisualizationProps {
  platformType: string
}

export default function PlanningVisualization({ platformType }: PlanningVisualizationProps) {
  const [waypoints, setWaypoints] = useState<number[][]>([])

  useEffect(() => {
    // Generate sample waypoints for visualization
    const sampleWaypoints = [
      [0, 0, 50, 0],
      [200, 200, 60, 10],
      [400, 400, 70, 20],
      [600, 600, 80, 30],
      [800, 800, 90, 40],
      [1000, 1000, 100, 50]
    ]
    setWaypoints(sampleWaypoints)
  }, [platformType])

  const lineGeometry = useMemo(() => {
    if (waypoints.length === 0) return null
    const points = waypoints.map(wp => new THREE.Vector3(wp[0], wp[2], wp[1]))
    const geom = new THREE.BufferGeometry().setFromPoints(points)
    return geom
  }, [waypoints])

  if (waypoints.length === 0 || !lineGeometry) return null

  return (
    <group>
      {/* Flight Path Line with tube */}
      <mesh>
        <tubeGeometry args={[
          new THREE.CatmullRomCurve3(
            waypoints.map(wp => new THREE.Vector3(wp[0], wp[2], wp[1]))
          ),
          100,
          3,
          16,
          false
        ]} />
        <meshStandardMaterial 
          color="#0ea5e9" 
          transparent 
          opacity={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      <line geometry={lineGeometry}>
        <lineBasicMaterial color="#0ea5e9" linewidth={2} />
      </line>

      {/* Enhanced Waypoints */}
      {waypoints.map((wp, idx) => (
        <group key={idx}>
          {/* Waypoint Marker */}
          <mesh position={[wp[0], wp[2], wp[1]]}>
            <sphereGeometry args={[8, 16, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? '#22c55e' : idx === waypoints.length - 1 ? '#ef4444' : '#0ea5e9'}
              emissive={idx === 0 ? '#16a34a' : idx === waypoints.length - 1 ? '#dc2626' : '#0284c7'}
              emissiveIntensity={0.6}
            />
          </mesh>

          {/* Waypoint Label Ring */}
          <mesh position={[wp[0], wp[2] + 15, wp[1]]}>
            <torusGeometry args={[12, 1.5, 8, 16]} />
            <meshStandardMaterial
              color={idx === 0 ? '#22c55e' : idx === waypoints.length - 1 ? '#ef4444' : '#0ea5e9'}
              transparent
              opacity={0.7}
            />
          </mesh>
          
          {/* Waypoint Number */}
          <mesh position={[wp[0], wp[2] + 25, wp[1]]}>
            <boxGeometry args={[8, 4, 1]} />
            <meshStandardMaterial color="white" />
          </mesh>
        </group>
      ))}

      {/* Start/Goal Labels */}
      <mesh position={[waypoints[0][0], waypoints[0][2] + 30, waypoints[0][1]]}>
        <boxGeometry args={[20, 8, 2]} />
        <meshStandardMaterial color="#22c55e" />
      </mesh>
      <mesh position={[
        waypoints[waypoints.length - 1][0],
        waypoints[waypoints.length - 1][2] + 30,
        waypoints[waypoints.length - 1][1]
      ]}>
        <boxGeometry args={[20, 8, 2]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  )
}
