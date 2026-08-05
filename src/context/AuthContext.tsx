import { createContext, useContext, useMemo, useState } from 'react';
import { placeholders } from '../data/placeholders';

export type AppUser = {
  name: string;
  email: string;
  memberSince: string;
};

type AuthContextValue = {
  user: AppUser | null;
  isSignedIn: boolean;
  signIn: () => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // The user is the single source of signed-in state: null means signed out.
  // When real auth lands, signIn becomes async and sets the account it gets back.
  const [user, setUser] = useState<AppUser | null>(null);

  const value = useMemo(
    () => ({
      user,
      isSignedIn: user !== null,
      signIn: () => setUser(placeholders.user),
      signOut: () => setUser(null),
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// For screens that only ever render inside the signed-in tree, so they can read
// the account without a null check on every field.
export function useCurrentUser(): AppUser {
  const { user } = useAuth();
  if (!user) throw new Error('useCurrentUser must be used inside the signed-in tree');
  return user;
}
