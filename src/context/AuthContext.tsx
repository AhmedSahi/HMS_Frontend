import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import type { DecodedToken, AuthContextType } from '../types/auth';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<DecodedToken | null>(null);

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode<DecodedToken>(token);
        if (decoded.exp * 1000 < Date.now()) {
          logout();
        } else {
          setUser(decoded);
        }
      } catch (error) {
        console.error('Invalid JWT Token', error);
        logout();
      }
    } else {
      setUser(null);
    }
  }, [token]);

  const login = (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  // Fixed: Robust, Case-Insensitive Role Validation
  const hasRole = (allowedRoles: string[]): boolean => {
    if (!user) return false;

    const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase().trim());

    if (user.role) {
      const currentRole = String(user.role).toLowerCase().trim();
      if (currentRole === 'super_admin' || currentRole === 'admin') return true;
      if (normalizedAllowed.includes(currentRole)) return true;
    }

    if (user.roles && Array.isArray(user.roles)) {
      const currentRoles = user.roles.map((r) => String(r).toLowerCase().trim());
      if (currentRoles.includes('super_admin') || currentRoles.includes('admin')) return true;
      if (currentRoles.some((r) => normalizedAllowed.includes(r))) return true;
    }

    return false;
  };

  // Fixed: Permission Check with Wildcard Support
  const hasPermission = (permission: string): boolean => {
    if (!user || !user.permissions) return false;
    if (user.permissions.includes('*')) return true;
    return user.permissions.includes(permission);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token && !!user,
        login,
        logout,
        hasRole,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};