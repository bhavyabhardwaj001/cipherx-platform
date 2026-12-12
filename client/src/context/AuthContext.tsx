import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { User, AuthContextType } from '../types/auth';
import { apiFetch } from '../utils/api';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const res = await apiFetch('/api/v1/auth/me', {
        headers: { Accept: 'application/json' },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.data?.user) {
          setUser(data.data.user);
          setError(null);
          return;
        }
      }
      setUser(null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const loginTeam = async (teamCode: string, pin: string): Promise<User> => {
    setError(null);
    const res = await apiFetch('/api/v1/auth/team/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ teamCode, pin }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      const message = data.error?.message || 'Failed to sign in. Please verify your credentials.';
      setError(message);
      throw new Error(message);
    }

    setUser(data.data.user);
    return data.data.user;
  };

  const loginStaff = async (identifier: string, password: string): Promise<User> => {
    setError(null);
    const res = await apiFetch('/api/v1/auth/staff/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ identifier, password }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      const message = data.error?.message || 'Failed to sign in. Please verify your credentials.';
      setError(message);
      throw new Error(message);
    }

    setUser(data.data.user);
    return data.data.user;
  };

  const logout = async (): Promise<void> => {
    try {
      await apiFetch('/api/v1/auth/logout', {
        method: 'POST',
        headers: { Accept: 'application/json' },
      });
    } finally {
      setUser(null);
      setError(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        loginTeam,
        loginStaff,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
