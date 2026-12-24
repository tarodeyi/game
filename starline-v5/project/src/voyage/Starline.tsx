import { useEffect, useRef } from 'react'
import { mountVoyage, type VoyageSession } from './engine.js'

export interface StarlineProps {
  paused?: boolean
  onReady?: () => void
}

/** Render inside a sized container. All play input is handled by the touch bar. */
export function Starline({ paused = false, onReady }: StarlineProps) {
  const host = useRef<HTMLDivElement>(null)
  const game = useRef<VoyageSession | null>(null)
  const ready = useRef(onReady)
  ready.current = onReady
  useEffect(() => {
    if (!host.current) return
    const session = mountVoyage(host.current)
    game.current = session
    ready.current?.()
    return () => {
      session.destroy()
      game.current = null
    }
  }, [])
  useEffect(() => {
    game.current?.setPaused(paused)
  }, [paused])
  return (
    <div
      ref={host}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        touchAction: 'none',
      }}
    />
  )
}
export default Starline
