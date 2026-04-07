import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';

const AutoLockContext = createContext();
const AUTO_LOCK_MINUTES = 10;

export function AutoLockProvider({ children }) {
  const { logout, token } = useAuth();
  const timer = useRef();

  // Reset timer on user activity
  useEffect(() => {
    if (!token) return;
    const reset = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        logout();
        alert('Logged out due to inactivity.');
      }, AUTO_LOCK_MINUTES * 60 * 1000);
    };
    reset();
    window.addEventListener('mousemove', reset);
    window.addEventListener('keydown', reset);
    window.addEventListener('click', reset);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener('mousemove', reset);
      window.removeEventListener('keydown', reset);
      window.removeEventListener('click', reset);
    };
  }, [logout, token]);

  return <AutoLockContext.Provider value={{}}>{children}</AutoLockContext.Provider>;
}

export function useAutoLock() {
  return useContext(AutoLockContext);
} 