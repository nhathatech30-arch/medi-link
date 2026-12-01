// Người đang đăng nhập.
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, UNAUTHORIZED_EVENT } from './api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  // undefined: đang kiểm tra; null: chưa đăng nhập.
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState('');

  const check = useCallback(async () => {
    setError('');
    try {
      setUser((await api('/auth/me')).user);
    } catch (err) {
      if (err.status === 401) setUser(null);
      else setError(err.message);
    }
  }, []);

  useEffect(() => {
    check();
    const onUnauthorized = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [check]);

  const login = async (email, password) => {
    const result = await api('/auth/login', { method: 'POST', body: { email, password } });
    setUser(result.user);
  };

  const logout = async () => {
    await api('/auth/logout', { method: 'POST', body: {} });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, login, logout, error, retry: check }}>
      {children}
    </AuthContext.Provider>
  );
}
