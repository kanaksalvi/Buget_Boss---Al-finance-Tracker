const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export const getToken = () =>
    typeof window === "undefined" ? null : localStorage.getItem("token");
export const setToken = (t: string) => localStorage.setItem("token", t);
export const clearToken = () => localStorage.removeItem("token");

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    const res = await fetch(`${API}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if ((res.status === 401 || res.status === 403) && token) {
        clearToken();
        window.location.href = "/login";
        throw new Error("Session expired");
    }
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    if (res.status === 204) return undefined as T;
    return res.json();
}
