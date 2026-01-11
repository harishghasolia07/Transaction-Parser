'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';

interface User {
  id: string;
  email: string;
  name?: string;
  organizationId?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      console.log('Fetching session...');
      const response = await api.get('/api/auth/get-session');
      console.log('Session response:', response.data);

      if (response.data?.session && response.data?.user) {
        console.log('User logged in:', response.data.user.email);
        setUser({
          id: response.data.user.id,
          email: response.data.user.email,
          name: response.data.user.name,
        });
        return true;
      }
      console.log('No session found');
      setUser(null);
      return false;
    } catch (error) {
      console.error('Failed to fetch session:', error);
      setUser(null);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Check for existing session on mount
    fetchUser();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post('/api/auth/sign-in/email', {
      email,
      password
    });

    if (response.data.user) {
      setUser(response.data.user);
      // Give the cookie time to be set
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  };

  const register = async (email: string, password: string, name: string) => {
    await api.post('/api/custom/auth/register', { email, password, name });
    // Auto-login after registration
    await login(email, password);
  };

  const logout = async () => {
    try {
      // Better Auth requires a JSON body for sign-out
      await api.post('/api/auth/sign-out', {});
    } catch (error) {
      console.error('Logout error:', error);
    }
    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
