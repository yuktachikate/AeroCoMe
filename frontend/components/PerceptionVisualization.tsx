'use client'

import { useEffect, useState, useMemo } from 'react'
import * as THREE from 'three'

interface PerceptionVisualizationProps {
  platformType: string
}

export default function PerceptionVisualization({ platformType }: PerceptionVisualizationProps) {
  const [uncertaintyData, setUncertaintyData] = useState<any>(null)

  useEffect(() => {
    // Simulate perception data
    const generateMockData = () => {
      const points: number[] = []
      const colors: number[] = []
      const uncertainties: number[] = []

      // Generate random point cloud
      const pointCount = platformType === 'hale' ? 2000 : platformType === 'ga' ? 1000 : 500
      
      for (let i = 0; i < pointCount; i++) {
        const x = (Math.random() - 0.5) * 200
        const y = (Math.random() - 0.5) * 200
        const z = Math.random() * 100

        points.push(x, y, z)

        // Color based on uncertainty (red = high, green = low)
        const uncertainty = Math.random()
        uncertainties.push(uncertainty)

        const color = new THREE.Color()
        color.setHSL(0.3 - uncertainty * 0.3, 1, 0.5)
        colors.push(color.r, color.g, color.b)
      }

      setUncertaintyData({ points, colors, uncertainties })
    }

    generateMockData()
  }, [platformType])

  const geometry = useMemo(() => {
    if (!uncertaintyData) return null
    const geom = new THREE.BufferGeometry()
    geom.setAttribute('position', new THREE.Float32BufferAttribute(uncertaintyData.points, 3))
    geom.setAttribute('color', new THREE.Float32BufferAttribute(uncertaintyData.colors, 3))
    return geom
  }, [uncertaintyData])

  if (!uncertaintyData || !geometry) return null

  return (
    <group>
      {/* Point Cloud */}
      <points geometry={geometry}>
        <pointsMaterial
          size={platformType === 'hale' ? 1 : platformType === 'ga' ? 1.5 : 2}
          vertexColors
          transparent
          opacity={0.9}
          sizeAttenuation={true}
        />
      </points>

      {/* High Uncertainty Regions (highlighted) */}
      {uncertaintyData.uncertainties.slice(0, 100).map((uncertainty: number, idx: number) => {
        if (uncertainty > 0.7) {
          const x = uncertaintyData.points[idx * 3]
          const y = uncertaintyData.points[idx * 3 + 1]
          const z = uncertaintyData.points[idx * 3 + 2]
          
          return (
            <group key={idx}>
              <mesh position={[x, y, z]}>
                <sphereGeometry args={[5, 8, 8]} />
                <meshStandardMaterial 
                  color="#ef4444" 
                  transparent 
                  opacity={0.4}
                  emissive="#dc2626"
                  emissiveIntensity={0.5}
                />
              </mesh>
              {/* Warning ring */}
              <mesh position={[x, y, z]}>
                <torusGeometry args={[8, 1, 8, 16]} />
                <meshStandardMaterial 
                  color="#ef4444"
                  transparent
                  opacity={0.6}
                />
              </mesh>
            </group>
          )
        }
        return null
      })}
      
      {/* Ground reference */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -50, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial 
          color="#374151" 
          transparent 
          opacity={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
