import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api.js';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); const [loading, setLoading] = useState(true);
  useEffect(() => { if (!localStorage.getItem('mystery-token')) return setLoading(false); api.me().then((data) => setUser(data.user)).catch(() => localStorage.removeItem('mystery-token')).finally(() => setLoading(false)); }, []);
  const authenticate = (data) => { localStorage.setItem('mystery-token', data.token); setUser(data.user); };
  const logout = () => { localStorage.removeItem('mystery-token'); setUser(null); };
  return <AuthContext.Provider value={{ user, setUser, loading, authenticate, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
