import React from 'react'
import WaitlistForm from './components/WaitlistForm'

export default function App(){
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>DitchYourResume</h1>
        <p className="muted">Show, don't tell — record your story instead</p>
      </header>

      <main className="app-main">
        <WaitlistForm />
      </main>

      <footer className="app-footer">© 2026 DitchYourResume • Professional Application Portal</footer>
    </div>
  )
}
