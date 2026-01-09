// frontend/src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../services/api';
import { LoginResponse } from '../types/auth';

interface AuthContextType {
  user: {
    id: number | null;
    username: string | null;
    role: 'admin' | 'user' | null;
  } | null;
  token: string | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ id: number; username: string; role: 'admin' | 'user' } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load auth state from localStorage on mount
  useEffect(() => {
    const loadAuthState = async () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        
        if (storedToken && storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            // Validate stored user data structure
            if (userData && userData.id && userData.username && userData.role) {
              setToken(storedToken);
              setUser(userData);
            } else {
              // Invalid data structure, clear it
              localStorage.removeItem('token');
              localStorage.removeItem('user');
            }
          } catch (parseError) {
            // Invalid JSON, clear it
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Error loading auth state:', error);
        // Clear potentially corrupted data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthState();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      // Input validation
      if (!username || !username.trim()) {
        throw new Error('Username is required');
      }
      if (!password || password.length < 1) {
        throw new Error('Password is required');
      }

      const response = await api.post<LoginResponse>('/auth/login', {
        username: username.trim(),
        password,
      });

      const { access_token, user_id, username: responseUsername, role } = response.data;

      // Validate response data
      if (!access_token || !user_id || !responseUsername || !role) {
        throw new Error('Invalid response from server');
      }

      // Store token and user info
      localStorage.setItem('token', access_token);
      localStorage.setItem('user', JSON.stringify({ id: user_id, username: responseUsername, role }));

      setToken(access_token);
      setUser({ id: user_id, username: responseUsername, role });
    } catch (error: any) {
      // Provide better error messages
      if (error.response) {
        // Server responded with error
        const errorMessage = error.response.data?.detail || error.response.data?.message || 'Login failed';
        throw new Error(errorMessage);
      } else if (error.request) {
        // Request made but no response
        throw new Error('Network error. Please check your connection.');
      } else if (error.message) {
        // Error in request setup or validation
        throw error;
      } else {
        throw new Error('An unexpected error occurred during login');
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        isAuthenticated: !!token && !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};