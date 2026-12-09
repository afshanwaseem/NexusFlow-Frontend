import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { can as roleCan, canAccess, getRole } from "../config/roles";

/*
  Browser-side authentication for the NexusFlow frontend.

  Accounts are kept in localStorage and passwords are stored as salted
  SHA-256 hashes, never in plain text. This lets the screens, role access
  and sign-up flow work before the backend exists. When the API is ready,
  replace login(), signup() and logout() with calls to it; the rest of the
  app only uses this context.
*/

const USERS_KEY = "nexusflow-users-v1";
const SESSION_KEY = "nexusflow-session-v1";

export const DEMO_ACCOUNTS = [
  { name: "Ayesha Khan", email: "warehouse@nexusflow.pk", role: "Warehouse Administrator", password: "Warehouse@123", warehouseId: "WH026" },
  { name: "Bilal Ahmed", email: "reviewer@nexusflow.pk", role: "Assigned Manufacturer Reviewer", password: "Reviewer@123" },
  { name: "Sara Malik", email: "manager@nexusflow.pk", role: "Manufacturer Manager", password: "Manager@123" },
  { name: "Usman Tariq", email: "admin@nexusflow.pk", role: "System Administrator", password: "Admin@123" },
];

const AuthContext = createContext(null);

const read = (store, key, fallback) => {
  try {
    const raw = store.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const write = (store, key, value) => {
  try {
    if (value === null) store.removeItem(key);
    else store.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
};

export async function hashPassword(email, password) {
  const text = `nexusflow:${email.trim().toLowerCase()}:${password}`;
  try {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    // Fallback for non-secure contexts (plain http on a LAN IP).
    let h = 5381;
    for (let i = 0; i < text.length; i += 1) h = (h * 33) ^ text.charCodeAt(i);
    return `djb2-${(h >>> 0).toString(16)}`;
  }
}

async function seedUsers() {
  const existing = read(localStorage, USERS_KEY, null);
  if (existing?.length) return existing;
  const users = await Promise.all(
    DEMO_ACCOUNTS.map(async a => ({
      id: `U-${a.email.split("@")[0].toUpperCase()}`,
      name: a.name,
      email: a.email,
      role: a.role,
      warehouseId: a.warehouseId || null,
      scope: "national",
      organization: "NexusFlow Pharmaceuticals",
      status: "Active",
      createdAt: "2026-09-01T09:00:00.000Z",
      passwordHash: await hashPassword(a.email, a.password),
    }))
  );
  write(localStorage, USERS_KEY, users);
  return users;
}

const publicUser = u => {
  if (!u) return null;
  const { passwordHash: _hidden, ...rest } = u;
  return rest;
};

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => read(localStorage, USERS_KEY, []));
  const [user, setUser] = useState(
    () => read(sessionStorage, SESSION_KEY, null) || read(localStorage, SESSION_KEY, null)
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedUsers().then(list => {
      setUsers(list);
      setReady(true);
    });
  }, []);

  const persistUsers = list => {
    setUsers(list);
    write(localStorage, USERS_KEY, list);
  };

  const login = useCallback(
    async ({ email, password, remember }) => {
      const list = users.length ? users : await seedUsers();
      const found = list.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found || found.passwordHash !== (await hashPassword(email, password))) {
        throw new Error("Email or password is incorrect.");
      }
      if (found.status !== "Active") {
        throw new Error("This account is not active. Contact your system administrator.");
      }
      const session = { ...publicUser(found), signedInAt: new Date().toISOString() };
      write(remember ? localStorage : sessionStorage, SESSION_KEY, session);
      write(remember ? sessionStorage : localStorage, SESSION_KEY, null);
      setUser(session);
      return session;
    },
    [users]
  );

  const signup = useCallback(
    async ({ name, email, password, role, organization, warehouseId }) => {
      const list = users.length ? users : await seedUsers();
      const clean = email.trim().toLowerCase();
      if (list.some(u => u.email.toLowerCase() === clean)) {
        throw new Error("An account with this email already exists.");
      }
      if (!getRole(role)) throw new Error("Choose a valid role.");
      const account = {
        id: `U-${Date.now().toString(36).toUpperCase()}`,
        name: name.trim(),
        email: clean,
        role,
        warehouseId: warehouseId || null,
        scope: role === "Warehouse Administrator" && warehouseId ? [warehouseId] : "national",
        organization: organization?.trim() || "NexusFlow Pharmaceuticals",
        status: "Active",
        createdAt: new Date().toISOString(),
        passwordHash: await hashPassword(clean, password),
      };
      persistUsers([...list, account]);
      return publicUser(account);
    },
    [users]
  );

  const logout = useCallback(() => {
    write(localStorage, SESSION_KEY, null);
    write(sessionStorage, SESSION_KEY, null);
    setUser(null);
  }, []);

  const updateUser = useCallback(
    (id, changes) => {
      const list = users.map(u => (u.id === id ? { ...u, ...changes } : u));
      persistUsers(list);
      if (user?.id === id) {
        const next = { ...user, ...changes };
        setUser(next);
        if (read(localStorage, SESSION_KEY, null)) write(localStorage, SESSION_KEY, next);
        else write(sessionStorage, SESSION_KEY, next);
      }
    },
    [users, user]
  );

  const value = useMemo(
    () => ({
      ready,
      user,
      role: user?.role || null,
      users: users.map(publicUser),
      login,
      signup,
      logout,
      updateUser,
      can: action => roleCan(user?.role, action),
      canAccess: screen => canAccess(user?.role, screen),
    }),
    [ready, user, users, login, signup, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
