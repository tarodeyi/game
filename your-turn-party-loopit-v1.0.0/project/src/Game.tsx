import { useEffect, useRef, useState } from 'react'
import { useGameRuntime, useAssets, useGameReady } from '@seedleap/loopit-runtime'
import { mount } from './party.js'

export function Game() {
  const { width, height, paused } = useGameRuntime()
  const { isReady } = useAssets()
  const root = useRef<HTMLDivElement>(null)
  const game = useRef<ReturnType<typeof mount>>()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!isReady || !root.current) return
    const instance = mount(root.current)
    game.current = instance
    setReady(true)
    return () => instance.dispose()
  }, [isReady])
  useEffect(() => { if (game.current) game.current.paused = paused }, [paused, isReady])
  useGameReady({ ready: ready && isReady })
  return <div ref={root} style={{ width, height, position:'relative', overflow:'hidden' }} />
}
