import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
// @ts-ignore TypeScript may not have a declaration for CSS side-effect imports.
import './app.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
