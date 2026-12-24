import { useEffect,useRef } from 'react'
import { useGameRuntime, useAssets, useGameReady } from '@seedleap/loopit-runtime'
import { mount } from './parade.mjs'
export function Game(){
 const {paused}=useGameRuntime()
 const {isReady}=useAssets()
 const ref=useRef<HTMLDivElement>(null)
 const run=useRef<any>(null)
 useGameReady({ready:isReady})
 useEffect(()=>{
   if(isReady && ref.current){run.current=mount(ref.current);return ()=>run.current?.destroy()}
 },[isReady])
 useEffect(()=>{if(paused)run.current?.pause()},[paused])
 return <div ref={ref} className="parade"/>
}

