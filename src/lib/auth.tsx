import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { login as apiLogin, logout as apiLogout, me } from "@/lib/api";

type AuthState = {
    email: string | null;
    loading: boolean;         // true only during the initial session restore
    signIn: (email: string, password: string) => Promise<void>;
    signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [email, setEmail] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    // On launch, replay the stored cookie against /api/auth/me to see if we're still signed in.
    useEffect(() => {
        (async () => {
            try {
                const who = await me();
                setEmail(who?.email ?? null);
            } catch {
                setEmail(null);
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    const signIn = async (e: string, p: string) => {
        const { email } = await apiLogin(e, p);
        setEmail(email);
    };

    const signOut = async () => {
        await apiLogout();
        setEmail(null);
    };

    return <AuthContext.Provider value={{ email, loading, signIn, signOut }}>{children}</AuthContext.Provider>;
}