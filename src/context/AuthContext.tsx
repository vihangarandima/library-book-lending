import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { AuthSession, AuthUser } from '../types/Auth';
import { useReadingBagStore } from '../store/readingBagStore';

const STORAGE_KEY = 'shelfspace.auth';
const TOKEN_LIFETIME_MS = 2 * 60 * 60 * 1000; // 2 hours

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Demo accounts for client-side simulation only (never use real passwords).
const DEMO_USERS: Array<{ email: string; password: string; user: AuthUser }> = [
  {
    email: 'member@library.demo',
    password: 'Password123',
    user: {
      id: 'user-member-1',
      name: 'Maya Patel',
      email: 'member@library.demo',
      role: 'member',
    },
  },
  {
    email: 'librarian@library.demo',
    password: 'Password123',
    user: {
      id: 'user-librarian-1',
      name: 'Daniel Brooks',
      email: 'librarian@library.demo',
      role: 'librarian',
    },
  },
];

function createSimulatedToken(user: AuthUser, expiresAt: number): string {
  // Base64url-encoded header.payload.signature format for teaching demonstration only.
  // A real backend must sign and verify tokens with a server-side secret.
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Math.floor(expiresAt / 1000),
    })
  );
  return `${header}.${payload}.simulated-signature`;
}

function readStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.token || !parsed.user || Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const clearAllBagState = useReadingBagStore((state) => state.clearAll);
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setSession(readStoredSession());
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 200));

    const match = DEMO_USERS.find(
      (entry) =>
        entry.email.toLowerCase() === email.trim().toLowerCase() &&
        entry.password === password
    );

    if (!match) {
      throw new Error(
        'Invalid email or password. Try member@library.demo / Password123.'
      );
    }

    const expiresAt = Date.now() + TOKEN_LIFETIME_MS;
    const nextSession: AuthSession = {
      user: match.user,
      token: createSimulatedToken(match.user, expiresAt),
      expiresAt,
    };

    // Clear query cache when switching accounts to avoid stale cross-user data.
    queryClient.clear();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  };

  const logout = (): void => {
    localStorage.removeItem(STORAGE_KEY);
    queryClient.clear();
    clearAllBagState();
    setSession(null);
  };

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: Boolean(session && Date.now() < session.expiresAt),
      isLoading,
      login,
      logout,
    }),
    [session, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
