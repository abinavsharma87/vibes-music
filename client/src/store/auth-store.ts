
import { create } from 'zustand';
import { User } from '@shared/schema';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  
  // Actions
  setUser: (user: User | null, token?: string) => void;
  logout: () => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  token: null,

  setUser: (user, token) => {
    if (user && token) {
      localStorage.setItem('authToken', token);
    }
    set({ 
      user, 
      token,
      isAuthenticated: !!user 
    });
  },
  
  logout: () => {
    localStorage.removeItem('authToken');
    set({ 
      user: null, 
      token: null,
      isAuthenticated: false 
    });
  },

  initializeAuth: () => {
    const token = localStorage.getItem('authToken');
    if (token) {
      // You could verify the token with the server here
      set({ token });
    }
  },
}));
