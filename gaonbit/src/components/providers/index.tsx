'use client'

import { TRPCProvider } from './trpc-provider'
import { SessionProvider } from './session-provider'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <TRPCProvider>{children}</TRPCProvider>
    </SessionProvider>
  )
}
