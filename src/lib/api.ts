import * as SecureStore from "expo-secure-store";

// Your Next backend as reachable FROM THE PHONE — host LAN IP or a tunnel URL, never localhost.
export const API_BASE = "https://brad-los-cindy-fever.trycloudflare.com";

const COOKIE_KEY = "rshields_session_cookie";
let cookieCache: string | null | undefined; // undefined = not yet loaded

export async function loadCookie(): Promise<string | null> {
    if (cookieCache === undefined) {
        cookieCache = (await SecureStore.getItemAsync(COOKIE_KEY)) ?? null;
    }
    return cookieCache;
}

async function saveCookie(pair: string) {
    cookieCache = pair;
    await SecureStore.setItemAsync(COOKIE_KEY, pair);
}

export async function clearCookie() {
    cookieCache = null;
    await SecureStore.deleteItemAsync(COOKIE_KEY);
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
    const cookie = await loadCookie();
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (cookie) headers.set("Cookie", cookie);
    if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    return fetch(`${API_BASE}${path}`, { ...init, headers });
}

export async function login(email: string, password: string): Promise<{ email: string }> {
    const res = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Login failed");
    if (!data.sessionCookie) throw new Error("Server did not return a session cookie.");
    await saveCookie(data.sessionCookie);
    return { email: data.email };
}

export async function me(): Promise<{ userId: number; email: string } | null> {
    const res = await apiFetch("/api/auth/me");
    if (res.status === 401) return null;
    if (!res.ok) throw new Error("Session check failed");
    return res.json();
}

export async function logout(): Promise<void> {
    try { await apiFetch("/api/auth/logout", { method: "POST" }); }
    finally { await clearCookie(); }
}

export type ProjectListItem = {
    id: number;
    title: string;
    status: "draft" | "published";
    sortOrder: number;
    updatedAt: string | null;
};

export type ProjectDetail = {
    id: number;
    title: string;
    slug: string;
    shortDescription: string | null;
    description: string | null;
    status: "draft" | "published";
    category: string | null;
    techStack: string[] | null;
    repoUrl: string | null;
    liveUrl: string | null;
    thumbnailPath: string | null;
    sortOrder: number;
};

export async function getProjects(): Promise<ProjectListItem[]> {
    const res = await apiFetch("/api/projects");
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Failed to load projects");
    return data.projects;
}

export async function getProject(id: number): Promise<ProjectDetail> {
    const res = await apiFetch(`/api/projects/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "Failed to load project");
    return data.project;
}