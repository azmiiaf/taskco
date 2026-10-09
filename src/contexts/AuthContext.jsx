import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const AuthContext = createContext(null);

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari (1 minggu)
const SESSION_TIMESTAMP_KEY = 'taskco_session_login_time';
const GUEST_USER_KEY = 'taskco_guest_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // Helper untuk memvalidasi durasi sesi 7 hari
  const isSessionStillValid = () => {
    try {
      const loginTime = localStorage.getItem(SESSION_TIMESTAMP_KEY);
      if (!loginTime) return true; // Sesi baru
      const elapsed = Date.now() - parseInt(loginTime, 10);
      return elapsed < SESSION_MAX_AGE_MS;
    } catch {
      return true;
    }
  };

  const markSessionLoginTime = () => {
    try {
      localStorage.setItem(SESSION_TIMESTAMP_KEY, Date.now().toString());
    } catch {
      // ignore
    }
  };

  const clearSessionLoginTime = () => {
    try {
      localStorage.removeItem(SESSION_TIMESTAMP_KEY);
      localStorage.removeItem(GUEST_USER_KEY);
    } catch {
      // ignore
    }
  };

  // Inisialisasi sesi saat aplikasi dimuat
  useEffect(() => {
    let isMounted = true;

    async function initializeAuth() {
      // Cek apakah ada sesi tamu aktif
      const savedGuest = localStorage.getItem(GUEST_USER_KEY);
      if (savedGuest) {
        if (!isSessionStillValid()) {
          clearSessionLoginTime();
          if (isMounted) {
            setUser(null);
            setLoading(false);
          }
          return;
        }
        try {
          const parsedGuest = JSON.parse(savedGuest);
          if (isMounted) {
            setUser(parsedGuest);
            setLoading(false);
          }
          return;
        } catch {
          localStorage.removeItem(GUEST_USER_KEY);
        }
      }

      if (!isSupabaseConfigured) {
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();

        if (error) {
          console.warn('Error saat membaca session Supabase:', error.message);
        }

        if (initialSession) {
          if (!isSessionStillValid()) {
            await supabase.auth.signOut();
            clearSessionLoginTime();
            if (isMounted) {
              setUser(null);
              setSession(null);
              setLoading(false);
            }
            return;
          }

          if (isMounted) {
            setSession(initialSession);
            setUser({
              id: initialSession.user.id,
              email: initialSession.user.email,
              fullName: initialSession.user.user_metadata?.full_name || initialSession.user.email.split('@')[0],
              isGuest: false,
            });
          }
        }
      } catch (err) {
        console.warn('Error getSession:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    initializeAuth();

    // Listener perubahan auth dari Supabase
    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
        if (event === 'SIGNED_IN' && newSession) {
          markSessionLoginTime();
          setSession(newSession);
          setUser({
            id: newSession.user.id,
            email: newSession.user.email,
            fullName: newSession.user.user_metadata?.full_name || newSession.user.email.split('@')[0],
            isGuest: false,
          });
          setLoading(false);
        } else if (event === 'SIGNED_OUT') {
          clearSessionLoginTime();
          setSession(null);
          setUser(null);
          setLoading(false);
        } else if (event === 'TOKEN_REFRESHED' && newSession) {
          if (!isSessionStillValid()) {
            await supabase.auth.signOut();
            clearSessionLoginTime();
            setSession(null);
            setUser(null);
          } else {
            setSession(newSession);
          }
        }
      });

      return () => {
        isMounted = false;
        subscription.unsubscribe();
      };
    }

    return () => {
      isMounted = false;
    };
  }, []);

  // Method Registrasi (Sign Up)
  const signUp = useCallback(async (email, password, fullName) => {
    setAuthError(null);

    if (!isSupabaseConfigured) {
      // Mode lokal / demo jika Supabase belum dipasang
      const mockUser = {
        id: `user-${Date.now()}`,
        email,
        fullName: fullName || email.split('@')[0],
        isGuest: false,
      };
      markSessionLoginTime();
      localStorage.setItem(GUEST_USER_KEY, JSON.stringify(mockUser));
      setUser(mockUser);
      return { user: mockUser, error: null };
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        setAuthError(error.message);
        return { user: null, error };
      }

      markSessionLoginTime();
      return { user: data.user, session: data.session, error: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mendaftar';
      setAuthError(msg);
      return { user: null, error: err };
    }
  }, []);

  // Method Masuk (Sign In)
  const signIn = useCallback(async (email, password) => {
    setAuthError(null);

    if (!isSupabaseConfigured) {
      // Fallback mode lokal
      const mockUser = {
        id: `user-${Date.now()}`,
        email,
        fullName: email.split('@')[0],
        isGuest: false,
      };
      markSessionLoginTime();
      localStorage.setItem(GUEST_USER_KEY, JSON.stringify(mockUser));
      setUser(mockUser);
      return { user: mockUser, error: null };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setAuthError(error.message);
        return { user: null, error };
      }

      markSessionLoginTime();
      return { user: data.user, session: data.session, error: null };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal masuk';
      setAuthError(msg);
      return { user: null, error: err };
    }
  }, []);

  // Method Keluar (Sign Out)
  const signOut = useCallback(async () => {
    clearSessionLoginTime();
    setUser(null);
    setSession(null);

    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.warn('Sign out error:', err);
      }
    }
  }, []);

  // Method Masuk sebagai Tamu (Guest Login)
  const guestLogin = useCallback((guestName = 'Pengguna Tamu') => {
    const guestUser = {
      id: 'guest-user-session',
      email: 'tamu@taskco.local',
      fullName: guestName,
      isGuest: true,
    };
    markSessionLoginTime();
    localStorage.setItem(GUEST_USER_KEY, JSON.stringify(guestUser));
    setUser(guestUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        authError,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        guestLogin,
        sessionMaxAgeDays: 7,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
