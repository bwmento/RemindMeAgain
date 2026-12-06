import { createContext, useContext } from 'react'
import { ClerkProvider, useAuth, useUser } from '@clerk/react'
import { useNavigate } from 'react-router-dom'

// Fetch the Clerk publishable key from environment variables
export const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || ''

// Create the session context with default unauthenticated/ready state values
const SessionContext = createContext({
  ready: true,
  signedIn: false,
  getToken: async () => null,
  user: null,
})

/**
 * Custom hook to consume the session context across components.
 * @returns {Object} The current session state { ready, signedIn, getToken, user }
 */
export function useSession() {
  return useContext(SessionContext)
}

/**
 * Bridges Clerk's auth and user hooks into the custom SessionContext provider.
 */
function ClerkBridge({ children }) {
  const { isLoaded, isSignedIn, getToken } = useAuth()
  const { user } = useUser()

  return (
    <SessionContext.Provider
      value={{
        ready: isLoaded,            // True once Clerk finishes loading session data
        signedIn: Boolean(isSignedIn), // Boolean indicator of active sign-in status
        getToken,                   // Function to retrieve the current JWT token
        user,                       // Current user profile object
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}

/**
 * Wraps the app with ClerkProvider, hooking into React Router's navigation.
 */
function ClerkWithRouter({ children }) {
  const navigate = useNavigate()

  return (
    <ClerkProvider
      publishableKey={clerkKey}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      afterSignOutUrl="/"
      // Map Clerk's internal routing to React Router's navigate function
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
    >
      <ClerkBridge>{children}</ClerkBridge>
    </ClerkProvider>
  )
}

/**
 * Root AuthProvider component. 
 * If no Clerk key is provided, it falls back to a mock unauthenticated session context.
 * Otherwise, it initializes the full Clerk authentication provider with router integration.
 */
export function AuthProvider({ children }) {
  if (!clerkKey) {
    return (
      <SessionContext.Provider 
        value={{ ready: true, signedIn: false, getToken: async () => null, user: null }}
      >
        {children}
      </SessionContext.Provider>
    )
  }

  return <ClerkWithRouter>{children}</ClerkWithRouter>
}
