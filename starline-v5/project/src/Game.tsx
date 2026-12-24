import { useState } from 'react'
import { useGameRuntime, useAssets, useGameReady } from '@seedleap/loopit-runtime'
import { Starline } from './voyage'

export function Game() {
  const { width, height, paused } = useGameRuntime()
  const { isReady } = useAssets()
  const [mounted, setMounted] = useState(false)
  useGameReady({ ready: isReady && mounted })
  if (!isReady) return null
  return (
    <div style={{ width, height, overflow: 'hidden' }}>
      <Starline paused={paused} onReady={() => setMounted(true)} />
    </div>
  )
}
