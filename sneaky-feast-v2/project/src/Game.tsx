import {useEffect,useRef,useState} from 'react'
import {useGameRuntime,useGameReady,useAssets} from '@seedleap/loopit-runtime'
import {mount} from './play'
export function Game(){
 const {paused}=useGameRuntime(), {isReady}=useAssets()
 const ref=useRef<HTMLDivElement>(null), handle=useRef<ReturnType<typeof mount>>()
 const [ready,setReady]=useState(false)
 useGameReady({ready})
 useEffect(()=>{
  if(!isReady||!ref.current)return
  const instance=mount(ref.current);handle.current=instance;setReady(true)
  return ()=>instance.stop()
 },[isReady])
 useEffect(()=>{handle.current?.pause(paused)},[paused,ready])
 return <div ref={ref} style={{width:'100%',height:'100%'}}/>
}
