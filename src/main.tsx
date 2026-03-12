import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AuthProvider } from '@/contexts/AuthContext'
import './index.css'
import App from './App.tsx'

// Entry point:
// 1) mount React app into #root
// 2) wrap app with AuthProvider so all pages can read auth state
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
)
