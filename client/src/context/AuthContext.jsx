import { createContext, useContext, useEffect, useState } from 'react';
import authApi from '../api/authApi.js';
import examApi from '../api/examApi.js';
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);

  // Khoi phuc phien dang nhap khi tai lai trang
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    authApi
      .getMe()
      .then((data) => setUser(data.user))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (info) => {
    const data = await authApi.register(info);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  useEffect(() => {
    examApi
      .getActive()
      .then((data) => setActive(data.attempt))
      .catch(() => { });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, active, setActive }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
