import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { authApi } from "../api";

const storageKey = "vishalmart_session";
const AuthContext = createContext(null);

function getStoredSession() {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());

  const login = useCallback(async (credentials) => {
    const { data } = await authApi.login(credentials);
    const nextSession = { token: data.token, user: data.user };
    setSession(nextSession);
    localStorage.setItem(storageKey, JSON.stringify(nextSession));
    return nextSession;
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    localStorage.removeItem(storageKey);
  }, []);

  const signup = useCallback(async (payload) => {
    await authApi.signup(payload);
  }, []);

  const updatePassword = useCallback(async (payload) => {
    await authApi.updatePassword(payload);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session?.token),
      login,
      logout,
      signup,
      updatePassword,
      setSession,
    }),
    [session, login, logout, signup, updatePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}

