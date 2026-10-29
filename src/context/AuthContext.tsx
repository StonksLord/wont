import { AuthError, Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { deviceTimezone, formatMonthYear } from '../services/dates';
import { supabase } from '../services/supabase';
import { ProfileRow } from '../types/database';

export type AppUser = {
  id: string;
  // Empty when someone signed up without a name. Screens greet without it.
  name: string;
  email: string;
  memberSince: string;
};

export type SignUpResult = {
  error: string | null;
  // New Supabase projects confirm email by default, so sign-up can succeed
  // without a session until the link in the email is tapped.
  needsConfirmation: boolean;
};

type AuthContextValue = {
  user: AppUser | null;
  isSignedIn: boolean;
  // True until the stored session has been checked on launch.
  loading: boolean;
  // Resolve to a gentle message to show, or null on success.
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (name: string, email: string, password: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Supabase error codes, in the app's voice. Anything unexpected gets the
// soft catch-all rather than a raw server message.
function friendlyAuthError(error: AuthError): string {
  switch (error.code) {
    case 'invalid_credentials':
      return "That email and password don't match. Want to try again?";
    case 'email_not_confirmed':
      return 'Please confirm your email first. The link is in your inbox.';
    case 'user_already_exists':
    case 'email_exists':
      return 'There is already an account with this email. Try logging in.';
    case 'weak_password':
      return 'Please choose a password with at least 6 characters.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return 'Lots of tries in a row. Take a short breather and try again.';
    default:
      return 'Something went wrong. Please try again in a moment.';
  }
}

function toAppUser(session: Session, profile: ProfileRow | null): AppUser {
  return {
    id: session.user.id,
    name: profile?.display_name ?? '',
    email: session.user.email ?? '',
    memberSince: formatMonthYear(profile?.created_at ?? session.user.created_at),
  };
}

async function loadProfile(userId: string): Promise<ProfileRow | null> {
  const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (!data) return null;

  // Keep the stored timezone in step with the device, so a trip abroad
  // still rolls the day over at local midnight.
  const timezone = deviceTimezone();
  if (data.timezone !== timezone) {
    await supabase.from('profiles').update({ timezone }).eq('id', userId);
    return { ...data, timezone };
  }
  return data;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }
    let active = true;
    loadProfile(userId)
      .then((row) => {
        if (active) setProfile(row);
      })
      .catch(() => {
        // The account still works without the profile row; the name and
        // member-since date fall back to what the session knows.
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const value = useMemo<AuthContextValue>(() => {
    const user = session ? toAppUser(session, profile) : null;
    return {
      user,
      isSignedIn: user !== null,
      loading,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return error ? friendlyAuthError(error) : null;
      },
      signUp: async (name, email, password) => {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          // Read by the handle_new_user trigger to fill in the profile.
          options: { data: { name: name.trim(), timezone: deviceTimezone() } },
        });
        if (error) return { error: friendlyAuthError(error), needsConfirmation: false };
        return { error: null, needsConfirmation: data.session === null };
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    };
  }, [session, profile, loading]);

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
