import { useEffect, useRef } from 'react'
import { attach } from './play'
import './game.css'
export function Game() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => attach(ref.current!), [])
  return <div ref={ref} className="game" />
}
