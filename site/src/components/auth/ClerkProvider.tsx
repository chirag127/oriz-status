import { ClerkProvider as ClerkReactProvider } from '@clerk/clerk-react'
import type { ReactNode } from 'react'

const publishableKey = import.meta.env.PUBLIC_CLERK_PUBLISHABLE_KEY

const appearance = {
  variables: {
    colorPrimary: '#171717',
    borderRadius: '0.625rem',
    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
  },
} as const

export default function ClerkProvider({ children }: { children: ReactNode }) {
  if (!publishableKey) {
    return <>{children}</>
  }
  return (
    <ClerkReactProvider publishableKey={publishableKey} appearance={appearance}>
      {children}
    </ClerkReactProvider>
  )
}
