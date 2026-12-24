import { createRoot } from 'react-dom/client'
import { Starline } from '../src/voyage'
import React from 'react'

const node = document.getElementById('game')!
createRoot(node).render(<Starline />)

