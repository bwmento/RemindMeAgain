import { UserButton } from '@clerk/react'
import { Link } from 'react-router-dom'
import { clerkKey, useSession } from '../auth.jsx'

/**
 * SiteHeader Component
 * Renders the top navigation header with branding, nav links, and auth controls.
 */
export default function SiteHeader() {
  // 1. Destructure the authentication status from the custom session hook
  const { signedIn } = useSession()

  return (
    <header className="nav">
      {/* Brand logo / wordmark linking to home */}
      <Link to="/" className="wordmark">
        <span className="mark">Q</span>
        Quadra Calendar
      </Link>

      {/* Primary navigation menu */}
      <nav className="nav-links" aria-label="Primary">
        <Link className="btn btn-ghost" to="/calendar">
          Calendar
        </Link>
        <Link className="btn btn-ghost" to="/import">
          Import
        </Link>

        {/* 
          Conditional Auth Section:
          - If signed in AND a valid Clerk key exists, show the UserButton profile menu.
          - Otherwise, if not signed in, show the Sign-in button.
        */}
        {signedIn ? (
          clerkKey ? <UserButton /> : null
        ) : (
          <Link className="btn btn-primary" to="/sign-in">
            Sign in
          </Link>
        )}
      </nav>
    </header>
  )
}
