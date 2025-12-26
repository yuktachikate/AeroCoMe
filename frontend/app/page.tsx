'use client'

import { useState, useEffect } from 'react'
import MainDashboard from '@/components/MainDashboard'
import { PerformanceProvider } from '@/contexts/PerformanceContext'

export default function Home() {
  return (
    <PerformanceProvider>
      <MainDashboard />
    </PerformanceProvider>
  )
}

