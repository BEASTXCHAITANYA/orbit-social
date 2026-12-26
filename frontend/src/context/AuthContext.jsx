import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, tokenStore } from '../api/client.js';
import { useNotify } from './NotifyContext.jsx';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/** Holds the logged-in user and restores the session after a page reload. */
export function AuthProvider({ children }) {
  const notify = useNotify();
  const [user, setUser] = useState(null);
  // True while a saved token is being checked.
  const [restoring, setRestoring] = useState(() => Boolean(tokenStore.get()));

  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    if (!tokenStore.get()) return;
    api
      .me()
      .then((data) => setUser(data.user))
      .catch((error) => {
        if (error.status !== 401) notify(error.message);
      })
      .finally(() => setRestoring(false));
  }, [notify]);

  useEffect(() => {
    const onExpired = () => {
      logout();
      notify('Your session has ended. Please log in again.', 'info');
    };
    window.addEventListener('session-expired', onExpired);
    return () => window.removeEventListener('session-expired', onExpired);
  }, [logout, notify]);

  const value = useMemo(() => {
    const startSession = ({ token, user: nextUser }) => {
      tokenStore.set(token);
      setUser(nextUser);
    };
    return {
      user,
      restoring,
      logout,
      login: async (form) => startSession(await api.login(form)),
      signup: async (form) => startSession(await api.signup(form)),
    };
  }, [user, restoring, logout]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
