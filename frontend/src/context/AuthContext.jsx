import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = localStorage.getItem('crm_token');
    if (!token) {
      setAdmin(null);
      setLoading(false);
      return;
    }

    try {
      const data = await authService.getMe();
      setAdmin(data.admin);
    } catch {
      localStorage.removeItem('crm_token');
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const login = async (email, password) => {
    const data = await authService.login({ email, password });
    localStorage.setItem('crm_token', data.token);
    setAdmin(data.admin);
    return data.admin;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors during logout cleanup
    } finally {
      localStorage.removeItem('crm_token');
      setAdmin(null);
    }
  };

  const updateAdminState = (nextAdmin) => {
    setAdmin(nextAdmin);
  };

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAuthenticated: Boolean(admin),
        loading,
        login,
        logout,
        updateAdminState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
