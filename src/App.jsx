import React from 'react'
import WaitlistForm from './components/WaitlistForm'

export default function App(){
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>✨ DitchYourResume</h1>
        <p>Show, don't tell — record your amazing story instead 🎬</p>
      </header>

      <main className="app-main">
        <WaitlistForm />
      </main>

      <footer className="app-footer" style={{marginTop: '40px', textAlign: 'center', fontSize: '13px', color: 'var(--text-tertiary)'}}>
        Made with 💖 | © 2026 DitchYourResume
      </footer>
    </div>
  )
}
