"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile,
} from "firebase/auth";
import {
  getFirebaseAuth,
  googleProvider,
  isFirebaseConfigured,
} from "@/lib/firebase";

export type UserRole = "user" | "agent" | "builder" | "admin";

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  photoURL?: string;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  demoMode: boolean;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (
    name: string,
    email: string,
    password: string,
    role?: UserRole,
  ) => Promise<void>;
  signInGoogle: () => Promise<void>;
  signInWithOtp: (
    phone: string,
    otp: string,
    profile?: { name?: string; role?: UserRole },
  ) => Promise<void>;
  resendVerification: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_KEY = "cloudaise.demo-user";

function demoUser(overrides: Partial<AppUser> = {}): AppUser {
  return {
    uid: "demo-user",
    name: "Demo User",
    email: "demo@cloudaiseproperty.com",
    phone: "+91 98100 00000",
    role: "user",
    emailVerified: true,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const demoMode = !isFirebaseConfigured;

  // Restore session -------------------------------------------------------
  useEffect(() => {
    if (demoMode) {
      try {
        const raw = window.localStorage.getItem(DEMO_KEY);
        if (raw) setUser(JSON.parse(raw) as AppUser);
      } catch {
        /* ignore corrupt storage */
      }
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    return onAuthStateChanged(auth, (fb) => {
      setUser(
        fb
          ? {
              uid: fb.uid,
              name: fb.displayName ?? fb.email?.split("@")[0] ?? "Member",
              email: fb.email ?? "",
              phone: fb.phoneNumber ?? undefined,
              photoURL: fb.photoURL ?? undefined,
              role: "user",
              emailVerified: fb.emailVerified,
              createdAt:
                fb.metadata.creationTime ?? new Date().toISOString(),
            }
          : null,
      );
      setLoading(false);
    });
  }, [demoMode]);

  const persistDemo = useCallback((next: AppUser | null) => {
    setUser(next);
    if (next) window.localStorage.setItem(DEMO_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(DEMO_KEY);
  }, []);

  const signInEmail = useCallback(
    async (email: string, password: string) => {
      if (demoMode) {
        persistDemo(demoUser({ email, name: email.split("@")[0] }));
        return;
      }
      const auth = getFirebaseAuth()!;
      await signInWithEmailAndPassword(auth, email, password);
    },
    [demoMode, persistDemo],
  );

  const signUpEmail = useCallback(
    async (name: string, email: string, password: string, role: UserRole = "user") => {
      if (demoMode) {
        persistDemo(demoUser({ name, email, role, emailVerified: false }));
        return;
      }
      const auth = getFirebaseAuth()!;
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      await sendEmailVerification(cred.user);
    },
    [demoMode, persistDemo],
  );

  const signInGoogle = useCallback(async () => {
    if (demoMode) {
      persistDemo(demoUser({ name: "Google Demo", email: "google@demo.in" }));
      return;
    }
    await signInWithPopup(getFirebaseAuth()!, googleProvider);
  }, [demoMode, persistDemo]);

  const signInWithOtp = useCallback(
    async (
      phone: string,
      otp: string,
      profile?: { name?: string; role?: UserRole },
    ) => {
      // Firebase phone auth needs a confirmationResult held by the login form;
      // in demo mode any 6-digit code is accepted.
      if (otp.length !== 6) throw new Error("Enter the 6-digit code");
      persistDemo(
        demoUser({
          phone,
          name: profile?.name || "Phone User",
          email: "",
          role: profile?.role ?? "user",
        }),
      );
    },
    [persistDemo],
  );

  const resendVerification = useCallback(async () => {
    if (demoMode) return;
    const auth = getFirebaseAuth();
    if (auth?.currentUser) await sendEmailVerification(auth.currentUser);
  }, [demoMode]);

  const signOut = useCallback(async () => {
    if (demoMode) {
      persistDemo(null);
      return;
    }
    await fbSignOut(getFirebaseAuth()!);
  }, [demoMode, persistDemo]);

  const value = useMemo(
    () => ({
      user,
      loading,
      demoMode,
      signInEmail,
      signUpEmail,
      signInGoogle,
      signInWithOtp,
      resendVerification,
      signOut,
    }),
    [
      user,
      loading,
      demoMode,
      signInEmail,
      signUpEmail,
      signInGoogle,
      signInWithOtp,
      resendVerification,
      signOut,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
