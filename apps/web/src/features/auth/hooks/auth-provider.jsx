import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { onUnauthenticated } from '../../../services/api-client.js';
import * as authApi from '../api/auth-api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState({ status: 'loading', user: null, endReason: null, error: null });

  const refresh = useCallback(async () => {
    try {
      const user = await authApi.getSession();
      if (!user) queryClient.clear();
      setState((current) => ({ status: 'ready', user, endReason: !user && current.user ? 'expired' : null, error: null }));
    } catch (error) {
      setState((current) => (current.user ? current : { ...current, status: 'error', error }));
    }
  }, [queryClient]);

  useEffect(() => {
    const unsubscribe = onUnauthenticated(() => {
      queryClient.clear();
      setState((current) => ({
        status: 'ready',
        user: null,
        endReason: current.user ? 'expired' : current.endReason,
        error: null,
      }));
    });
    refresh();
    return unsubscribe;
  }, [queryClient, refresh]);

  const login = useCallback(
    async (credentials) => {
      const user = await authApi.login(credentials);
      queryClient.clear();
      setState({ status: 'ready', user, endReason: null, error: null });
      return user;
    },
    [queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      if (error.status !== 401) throw error;
    }
    queryClient.clear();
    setState({ status: 'ready', user: null, endReason: 'logout', error: null });
  }, [queryClient]);

  const setSettings = useCallback(
    (settings) => setState((current) => (current.user ? { ...current, user: { ...current.user, settings } } : current)),
    [],
  );

  const value = useMemo(() => ({ ...state, login, logout, refresh, setSettings }), [state, login, logout, refresh, setSettings]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
