import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  generateSalt,
  hashPassword,
  isValidEmail,
  normalizeEmail,
  sanitizeUser,
} from '../utils/auth';

const AuthContext = createContext(null);

const USERS_KEY = 'learnhub_users_v1';
const SESSION_KEY = 'learnhub_session_v1';

export const DEMO_ACCOUNT = {
  id: 'user-demo-alex',
  name: 'Alex Miller',
  email: 'alex.miller@learnhub.edu',
  role: 'Software Engineer',
  bio: 'Full-stack developer sharpening systems design and modern React skills.',
  isDemo: true,
};

const DEMO_PASSWORD = 'Password123!';

function readStoredUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStoredUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch (err) {
    console.warn('Failed to persist users:', err);
  }
}

function readStoredSession() {
  try {
    const localSession = localStorage.getItem(SESSION_KEY);
    if (localSession) return { ...JSON.parse(localSession), storage: 'local' };
    const tabSession = sessionStorage.getItem(SESSION_KEY);
    if (tabSession) return { ...JSON.parse(tabSession), storage: 'session' };
    return null;
  } catch {
    return null;
  }
}

function writeStoredSession(userId, rememberMe) {
  try {
    const payload = JSON.stringify({ userId, createdAt: new Date().toISOString() });
    if (rememberMe) {
      localStorage.setItem(SESSION_KEY, payload);
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, payload);
      localStorage.removeItem(SESSION_KEY);
    }
  } catch (err) {
    console.warn('Failed to persist session:', err);
  }
}

function clearStoredSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch (err) {
    console.warn('Failed to clear session:', err);
  }
}

async function ensureDemoUser() {
  const users = readStoredUsers();
  const exists = users.some((u) => u.id === DEMO_ACCOUNT.id || u.email === DEMO_ACCOUNT.email);
  if (exists) return users;

  const salt = generateSalt();
  const passwordHash = await hashPassword(DEMO_PASSWORD, salt);
  const seeded = [
    {
      ...DEMO_ACCOUNT,
      salt,
      passwordHash,
      createdAt: '2025-01-15T09:00:00.000Z',
    },
    ...users,
  ];
  writeStoredUsers(seeded);
  return seeded;
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      const users = await ensureDemoUser();
      const session = readStoredSession();

      if (active && session?.userId) {
        const found = users.find((u) => u.id === session.userId);
        if (found) {
          setUser(sanitizeUser(found));
        } else {
          clearStoredSession();
        }
      }

      if (active) setIsLoading(false);
    }

    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async ({ email, password, rememberMe = true }) => {
    const cleanEmail = normalizeEmail(email);

    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (!password) {
      return { ok: false, error: 'Enter your password.' };
    }

    const users = await ensureDemoUser();
    const record = users.find((u) => normalizeEmail(u.email) === cleanEmail);

    if (!record) {
      return { ok: false, error: 'No account found with that email address.' };
    }

    const attemptHash = await hashPassword(password, record.salt);
    if (attemptHash !== record.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    writeStoredSession(record.id, rememberMe);
    const safeUser = sanitizeUser(record);
    setUser(safeUser);
    return { ok: true, user: safeUser };
  }, []);

  const signup = useCallback(async ({ name, email, password, role = 'Student' }) => {
    const cleanName = String(name || '').trim();
    const cleanEmail = normalizeEmail(email);

    if (cleanName.length < 2) {
      return { ok: false, error: 'Enter your full name (at least 2 characters).' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Enter a valid email address.' };
    }
    if (String(password || '').length < 8) {
      return { ok: false, error: 'Password must be at least 8 characters long.' };
    }

    const users = await ensureDemoUser();
    if (users.some((u) => normalizeEmail(u.email) === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists. Try signing in.' };
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const newUser = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanName,
      email: cleanEmail,
      role: role || 'Student',
      bio: '',
      isDemo: false,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, newUser];
    writeStoredUsers(nextUsers);
    writeStoredSession(newUser.id, true);

    const safeUser = sanitizeUser(newUser);
    setUser(safeUser);
    return { ok: true, user: safeUser };
  }, []);

  const logout = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    ({ name, role, bio }) => {
      if (!user) return { ok: false, error: 'You must be signed in.' };

      const cleanName = String(name || '').trim();
      if (cleanName.length < 2) {
        return { ok: false, error: 'Name must be at least 2 characters.' };
      }

      const users = readStoredUsers();
      const idx = users.findIndex((u) => u.id === user.id);
      if (idx === -1) return { ok: false, error: 'Account not found.' };

      const updated = {
        ...users[idx],
        name: cleanName,
        role: String(role || 'Student').trim(),
        bio: String(bio || '').trim(),
      };

      users[idx] = updated;
      writeStoredUsers(users);
      const safeUser = sanitizeUser(updated);
      setUser(safeUser);
      return { ok: true, user: safeUser };
    },
    [user]
  );

  const changePassword = useCallback(
    async ({ currentPassword, newPassword }) => {
      if (!user) return { ok: false, error: 'You must be signed in.' };

      if (!currentPassword) {
        return { ok: false, error: 'Enter your current password.' };
      }
      if (String(newPassword || '').length < 8) {
        return { ok: false, error: 'New password must be at least 8 characters long.' };
      }
      if (currentPassword === newPassword) {
        return { ok: false, error: 'Choose a password different from your current one.' };
      }

      const users = readStoredUsers();
      const idx = users.findIndex((u) => u.id === user.id);
      if (idx === -1) return { ok: false, error: 'Account not found.' };

      const record = users[idx];
      const currentHash = await hashPassword(currentPassword, record.salt);
      if (currentHash !== record.passwordHash) {
        return { ok: false, error: 'Current password is incorrect.' };
      }

      const newSalt = generateSalt();
      const newHash = await hashPassword(newPassword, newSalt);
      users[idx] = { ...record, salt: newSalt, passwordHash: newHash };
      writeStoredUsers(users);

      return { ok: true };
    },
    [user]
  );

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    demoCredentials: { email: DEMO_ACCOUNT.email, password: DEMO_PASSWORD },
    login,
    signup,
    logout,
    updateProfile,
    changePassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
