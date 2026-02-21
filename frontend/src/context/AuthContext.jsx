import { createContext, useContext, useMemo, useState } from 'react';

const STORAGE_KEY = 'ems_auth';

const getStoredAuth = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { token: '', user: null };
  } catch (_error) {
    return { token: '', user: null };
  }
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const stored = getStoredAuth();
  const [token, setToken] = useState(stored.token || '');
  const [user, setUser] = useState(stored.user || null);

  const saveAuth = (payload) => {
    const authData = { token: payload.token, user: payload.user };
    setToken(authData.token);
    setUser(authData.user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authData));
  };

  const logout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login: saveAuth,
      logout,
    }),
    [token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
