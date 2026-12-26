import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Auto-recover cleanly if a new deployment replaced a lazy-loaded JS/CSS chunk
window.addEventListener('vite:preloadError', (event) => {
  const lastReload = Number(sessionStorage.getItem('ce_chunk_reload_at') || '0')
  if (Date.now() - lastReload > 10000) {
    sessionStorage.setItem('ce_chunk_reload_at', String(Date.now()))
    event.preventDefault()
    window.location.reload()
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
