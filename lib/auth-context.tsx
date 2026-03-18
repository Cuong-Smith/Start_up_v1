'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  plan: 'free' | 'pro' | 'enterprise';
  uploadsRemaining: number;
  provider?: 'google' | 'github' | 'email';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithOAuth: (email: string, provider: 'google' | 'github') => Promise<void>;
  signup: (email: string, name: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Simple validation
const validateEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validatePassword = (password: string) => {
  return password.length >= 6;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = () => setError(null);

  const login = async (email: string, password: string) => {
  setIsLoading(true);
  setError(null);

  if (!email || !password) {
    setError('Email and password are required');
    setIsLoading(false);
    return;
  }

  if (!validateEmail(email)) {
    setError('Please enter a valid email address');
    setIsLoading(false);
    return;
  }

  if (!validatePassword(password)) {
    setError('Password must be at least 6 characters');
    setIsLoading(false);
    return;
  }

  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
      credentials: 'include',
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data?.message || 'Login failed. Please try again.');
      return;
    }

    setUser({
      id: data.user.id,
      email: data.user.email,
      name: data.user.name,
      plan: data.user.plan,
      uploadsRemaining: data.user.uploadsRemaining,
      provider: data.user.provider ?? 'email',
    });
  } catch (err) {
    setError('Login failed. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

  const loginWithOAuth = async (email: string, provider: 'google' | 'github') => {
    setIsLoading(true);
    setError(null);

    if (!email) {
      setError('Please enter your email');
      setIsLoading(false);
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUser({
        id: `user_${Date.now()}`,
        email,
        name: email.split('@')[0],
        plan: 'free',
        uploadsRemaining: 2,
        provider,
      });
    } catch (err) {
      setError(`Login with ${provider} failed. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (email: string, name: string, password: string) => {
    setIsLoading(true);
    setError(null);

    // Validation
    if (!email || !name || !password) {
      setError('All fields are required');
      setIsLoading(false);
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      setIsLoading(false);
      return;
    }

    if (name.length < 2) {
      setError('Name must be at least 2 characters');
      setIsLoading(false);
      return;
    }

    if (!validatePassword(password)) {
      setError('Password must be at least 6 characters');
      setIsLoading(false);
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setUser({
        id: `user_${Date.now()}`,
        email,
        name,
        plan: 'free',
        uploadsRemaining: 2,
        provider: 'email',
      });
    } catch (err) {
      setError('Sign up failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, error, login, loginWithOAuth, signup, logout, clearError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
