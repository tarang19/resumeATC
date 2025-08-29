import { User } from '../types';

const AUTH_KEY = 'resume_builder_auth';
const USER_KEY = 'resume_builder_user';

export const authService = {
  register: async (email: string, password: string, name: string): Promise<User> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      plan: 'free',
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(AUTH_KEY, 'authenticated');
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    
    return user;
  },

  login: async (email: string, password: string): Promise<User> => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // For demo purposes, accept any email/password
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: email.split('@')[0],
      plan: 'pro',
      createdAt: new Date().toISOString()
    };

    localStorage.setItem(AUTH_KEY, 'authenticated');
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    
    return user;
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
    localStorage.removeItem(USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: (): boolean => {
    return localStorage.getItem(AUTH_KEY) === 'authenticated';
  }
};