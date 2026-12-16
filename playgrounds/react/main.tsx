import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.js'
import '../../src/style.css'
import '../playground.css'

createRoot(document.getElementById('app')!).render(
  <StrictMode><App /></StrictMode>,
)
