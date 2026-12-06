import { UserButton } from '@clerk/react'
import { Link, NavLink } from 'react-router-dom'
import { clerkKey, useSession } from '../auth.jsx'

// Imports required for following code

export default function AppShell({ children, rail }) {
  const { user } = useSession()
  // Draws user information from the given session
  const email = user?.primaryEmailAddress?.emailAddress || ''
  // Saves email information of the user, or will default to empty string in case of fail
  const name = user?.fullName || user?.username || email || 'Signed in'
  // Saves user name, either as their email, fullname, or username, or defaults to "signed_in" in case of fail

  return (
    <div className={`app-shell ${rail ? '' : 'app-shell-wide'}`}>
      <aside className="side">
        <Link to="/" className="wordmark">
          <span className="mark">Q</span>
          Quadra Calendar
        </Link>
        <nav aria-label="App">
          <NavLink to="/calendar" className={({ isActive }) => (isActive ? 'active' : '')}>
            Calendar
          </NavLink>
          <NavLink to="/import" className={({ isActive }) => (isActive ? 'active' : '')}>
            Import events
          </NavLink>
          <NavLink to="/invitations" className={({ isActive }) => (isActive ? 'active' : '')}>
            Invitations
          </NavLink>
        </nav>
        <div className="side-user">
          <strong>{name}</strong>
          <span>{email}</span>
          {clerkKey && <UserButton />}
        </div>
      </aside>
      {children}
      {rail}
    </div>

    // The rest defines what elements to import to build the UI that users will see. 
    
  )
}
