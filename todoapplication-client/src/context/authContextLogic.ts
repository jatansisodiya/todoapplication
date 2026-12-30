import { createContext, useContext, useMemo, useState } from 'react';
import type { User } from '../interfaces/User';

const SESSION_KEY = 'todo_auth_user';

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  login: (userData: User) => void;
  logout: () => void;
}

function readStoredUser(): User | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuthProviderState(): AuthContextValue {
  const [user, setUser] = useState<User | null>(readStoredUser);

  return useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login: (userData: User) => {
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(userData));
        setUser(userData);
      },
      logout: () => {
        window.sessionStorage.removeItem(SESSION_KEY);
        setUser(null);
      },
    }),
    [user]
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
