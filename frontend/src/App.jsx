import { Navigate, Route, Routes } from 'react-router-dom'
import RequireAuth from './components/RequireAuth.jsx'
import CalendarPage from './pages/CalendarPage.jsx'
import HomePage from './pages/HomePage.jsx'
import ImportPage from './pages/ImportPage.jsx'
import InvitationsPage from './pages/InvitationsPage.jsx'
import SignInPage from './pages/SignInPage.jsx'
import SignUpPage from './pages/SignUpPage.jsx'

/**
 * App Component
 * Configures the router and defines all public and protected application routes.
 */
export default function App() {
  return (
    <Routes>
      {/* 1. Public Routes */}
      <Route path="/" element={<HomePage />} />
      
      {/* Catch-all wildcard routes for Clerk authentication sub-paths (e.g., /sign-in/factor-one) */}
      <Route path="/sign-in/*" element={<SignInPage />} />
      <Route path="/sign-up/*" element={<SignUpPage />} />

      {/* 2. Protected Routes (Wrapped in RequireAuth Guard) */}
      <Route
        path="/calendar"
        element={
          <RequireAuth>
            <CalendarPage />
          </RequireAuth>
        }
      />
      <Route
        path="/import"
        element={
          <RequireAuth>
            <ImportPage />
          </RequireAuth>
        }
      />
      <Route
        path="/invitations"
        element={
          <RequireAuth>
            <InvitationsPage />
          </RequireAuth>
        }
      />

      {/* 3. Fallback Route: Redirects any unmatched URL back to the home page */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
