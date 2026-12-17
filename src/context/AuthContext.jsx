import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api, { TOKEN_KEY, unwrap } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const qc = useQueryClient();
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(() => !!localStorage.getItem(TOKEN_KEY));

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    qc.clear();
  }, [qc]);

  const loadMe = useCallback(async () => {
    const me = unwrap(await api.get("/users/me"));
    setUser(me);
    return me;
  }, []);

  // page reload par token se user wapas lao
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    loadMe()
      .catch(() => localStorage.removeItem(TOKEN_KEY))
      .finally(() => setBooting(false));
  }, [loadMe]);

  useEffect(() => {
    window.addEventListener("auth:expired", logout);
    return () => window.removeEventListener("auth:expired", logout);
  }, [logout]);

  const login = useCallback(
    async (email, password) => {
      const res = await api.post("/auth", { email, password });
      localStorage.setItem(TOKEN_KEY, res.data.token);
      return loadMe();
    },
    [loadMe],
  );

  const value = useMemo(
    () => ({ user, booting, login, logout, refresh: loadMe }),
    [user, booting, login, logout, loadMe],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
