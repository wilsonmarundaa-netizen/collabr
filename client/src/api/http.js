export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
export const ACCESS_TOKEN_KEY = "sidebet_access_token";

export async function apiRequest(basePath, path, options = {}, authenticated = true) {
    const headers = new Headers(options.headers);
    const token = authenticated ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;

    if (token) {
        headers.set("Authorization", ["Bearer", token].join(" "));
    }

    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_BASE_URL}${basePath}/${path}`, {
        ...options,
        headers
    });

    let data;
    try {
        data = await response.json();
    } catch {
        data = {};
    }

    if (response.status === 401 && authenticated) {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        window.dispatchEvent(new Event("sidebet:unauthorized"));
    }

    if (!response.ok) {
        throw new Error(data.message ?? "The request could not be completed");
    }

    return data;
}
