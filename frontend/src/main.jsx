import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { AuthProvider } from './auth.jsx'
import './index.css'

// 1. Locate the root mounting element in index.html and initialize React's root renderer
createRoot(document.getElementById('root')).render(
  // 2. StrictMode activates additional checks and warnings for child components in development
  <StrictMode>
    {/* 3. BrowserRouter enables client-side routing across the application */}
    <BrowserRouter>
      {/* 4. AuthProvider injects authentication context (Clerk session state) down to all routes */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
