import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from './hooks/useAuth'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)

if (document.documentElement.classList.contains('arriving')) {
  const panel = document.getElementById('arrival')
  const reveal = () => {
    document.documentElement.classList.remove('arriving')
    panel.remove()
  }
  const minimum = new Promise((done) => setTimeout(done, Math.max(0, 820 - performance.now())))
  const font = document.fonts.load('500 96px "DM Sans Variable"').catch(() => {})
  Promise.all([minimum, Promise.race([font, new Promise((done) => setTimeout(done, 1100))])]).then(
    () => {
      document.documentElement.classList.add('revealing')
      const exit = panel.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], {
        duration: 620,
        easing: 'cubic-bezier(.77,0,.18,1)',
        fill: 'forwards',
      })
      exit.finished.then(reveal, reveal)
    },
  )
} else document.getElementById('arrival')?.remove()
