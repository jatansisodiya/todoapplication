import type { ReactNode } from 'react';
import { AuthContext, useAuthProviderState } from './authContextLogic';

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const auth = useAuthProviderState();

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}

