import { Navigate } from 'react-router-dom'
import { useSession } from '../auth.jsx'

/**
 * RequireAuth Component
 * Protects routes by verifying if the user is authenticated before rendering children.
 */
export default function RequireAuth({ children }) {
  // 1. Destructure session state from the auth context/hook
  const { ready, signedIn } = useSession()

  // 2. If the auth state is still loading/initializing, show a loading placeholder
  if (!ready) return <p className="page">Loading…</p>

  // 3. If the auth check is finished and the user is NOT signed in, 
  // redirect them to the sign-in page (replacing the history entry)
  if (!signedIn) return <Navigate to="/sign-in" replace />

  // 4. If the user is authenticated, render the protected child components normally
  return children
}
