/**
 * Mock authentication context for POC.
 * In production, this would connect to a real auth service (OAuth, JWT, etc).
 */

import { type ReactNode, createContext, useContext, useState } from 'react';
import type { User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (role: User['role']) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Mock users for POC demonstration
 */
const mockUsers: Record<string, User> = {
  viewer: {
    id: '1',
    name: 'Alice Viewer',
    email: 'alice@insurance.com',
    role: 'viewer',
  },
  editor: {
    id: '2',
    name: 'Bob Editor',
    email: 'bob@insurance.com',
    role: 'editor',
  },
  admin: {
    id: '3',
    name: 'Charlie Admin',
    email: 'charlie@insurance.com',
    role: 'admin',
  },
};

export interface AuthProviderProps {
  children: ReactNode;
}

/**
 * AuthProvider wraps the app and manages authentication state
 */
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (role: User['role']) => {
    setIsLoading(true);
    // Simulate auth delay
    await new Promise(resolve => setTimeout(resolve, 500));
    const mockUser = mockUsers[role];
    if (mockUser) {
      setUser(mockUser);
    }
    setIsLoading(false);
  };

  const logout = () => {
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook: Get current auth state and login/logout functions
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
