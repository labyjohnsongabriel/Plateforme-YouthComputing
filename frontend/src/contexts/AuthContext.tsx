// src/contexts/AuthContext.tsx
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authService } from '@/services/auth.service';
import type { User, AuthState } from '@/types/auth.types';
import toast from 'react-hot-toast';

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<User>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string, confirmPassword: string) => Promise<void>;
  updateUser: (user: User) => void;
  hasRole: (roles: string | string[]) => boolean;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = localStorage.getItem('accessToken');
        if (token) {
          const user = authService.getUser();
          if (user && user._id) {
            setState({
              user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            const userData = await authService.getMe();
            if (userData && userData._id) {
              setState({
                user: userData,
                isAuthenticated: true,
                isLoading: false,
              });
            } else {
              throw new Error('Utilisateur invalide');
            }
          }
        } else {
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } catch (error) {
        console.error('Auth init error:', error);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setState({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    initAuth();
  }, []);

  // ✅ VERSION CORRIGÉE - Gère les différents formats de réponse
  const login = async (email: string, password: string): Promise<User> => {
    try {
      console.log('🟢 Login attempt for:', email);

      const response = await authService.login({ email, password });

      console.log('📦 Login response:', response);

      // ✅ Gérer les différents formats de réponse
      let user: User | null = null;

      if (response.user) {
        // Format 1: response.user directement
        user = response.user;
      } else if (response.data?.user) {
        // Format 2: response.data.user
        user = response.data.user;
      } else if (response.data?.data?.user) {
        // Format 3: response.data.data.user
        user = response.data.data.user;
      }

      // Vérifier si l'utilisateur a un _id
      if (!user || !user._id) {
        console.error('❌ User data missing:', response);
        throw new Error('Données utilisateur manquantes');
      }

      console.log('✅ User logged in:', user.email || user.firstName);

      // ✅ S'assurer que le token est stocké
      const accessToken = response.accessToken || response.data?.accessToken;
      const refreshToken = response.refreshToken || response.data?.refreshToken;

      if (accessToken) {
        localStorage.setItem('accessToken', accessToken);
      }
      if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
      }
      localStorage.setItem('user', JSON.stringify(user));

      setState({
        user: user,
        isAuthenticated: true,
        isLoading: false,
      });

      toast.success(`Bienvenue ${user.firstName || user.email || 'Utilisateur'} !`);

      return user;
    } catch (error: any) {
      console.error('❌ Login error:', error);
      
      // ✅ Extraire le message d'erreur correctement
      let message = 'Email ou mot de passe incorrect';
      
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.response?.data?.error) {
        message = error.response.data.error;
      } else if (error.message) {
        message = error.message;
      }
      
      toast.error(message);
      throw new Error(message);
    }
  };

  const register = async (data: any) => {
    try {
      // ✅ Préparer les données d'inscription
      const registerData = {
        firstName: data.firstName || data.name?.split(' ')[0] || '',
        lastName: data.lastName || data.name?.split(' ').slice(1).join(' ') || '',
        email: data.email,
        password: data.password,
        phone: data.phone || '',
        city: data.city || '',
        username: data.username || data.email?.split('@')[0] || '',
      };

      console.log('📝 Register attempt:', registerData.email);

      const response = await authService.register(registerData);

      console.log('✅ Register response:', response);

      toast.success('Inscription réussie ! Veuillez vous connecter');
    } catch (error: any) {
      console.error('❌ Register error:', error);
      
      let message = "Erreur lors de l'inscription";
      if (error.response?.data?.message) {
        message = error.response.data.message;
      } else if (error.message) {
        message = error.message;
      }
      
      toast.error(message);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setState({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      toast.success('Déconnecté avec succès');
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      await authService.forgotPassword({ email });
      toast.success('Email envoyé ! Vérifiez votre boîte de réception');
    } catch (error: any) {
      const message = error.response?.data?.message || "Erreur lors de l'envoi";
      toast.error(message);
      throw error;
    }
  };

  const resetPassword = async (token: string, password: string, confirmPassword: string) => {
    try {
      await authService.resetPassword(token, { password, confirmPassword });
      toast.success('Mot de passe réinitialisé avec succès');
    } catch (error: any) {
      const message = error.response?.data?.message || "Erreur lors de la réinitialisation";
      toast.error(message);
      throw error;
    }
  };

  const updateUser = (user: User) => {
    if (user && user._id) {
      setState(prev => ({ ...prev, user }));
      localStorage.setItem('user', JSON.stringify(user));
    }
  };

  const hasRole = (roles: string | string[]): boolean => {
    if (!state.user || !state.user.role) return false;
    const userRole = state.user.role;
    if (typeof roles === 'string') {
      return userRole === roles;
    }
    return roles.includes(userRole);
  };

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      register,
      logout,
      forgotPassword,
      resetPassword,
      updateUser,
      hasRole,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};