import { createContext, useContext, useEffect, useState } from "react";
import { fetchCurrentUser, login as loginRequest, signup as signupRequest } from "../api/auth.js";
import { ACCESS_TOKEN_KEY } from "../api/http.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    function clearSession() {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        setUser(null);
    }

    useEffect(() => {
        let cancelled = false;
        const token = localStorage.getItem(ACCESS_TOKEN_KEY);

        if (!token) {
            setIsLoading(false);
            return undefined;
        }

        fetchCurrentUser()
            .then(({ user: currentUser }) => {
                if (!cancelled) setUser(currentUser);
            })
            .catch(() => {
                if (!cancelled) {
                    localStorage.removeItem(ACCESS_TOKEN_KEY);
                    setUser(null);
                }
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        function handleUnauthorized() {
            setUser(null);
        }

        window.addEventListener("sidebet:unauthorized", handleUnauthorized);
        return () => window.removeEventListener("sidebet:unauthorized", handleUnauthorized);
    }, []);

    async function establishSession(authRequest) {
        const result = await authRequest;

        if (!result.accessToken) {
            throw new Error("The server did not return an access token");
        }

        localStorage.setItem(ACCESS_TOKEN_KEY, result.accessToken);
        const currentUser = result.user
            ? result.user
            : (await fetchCurrentUser()).user;
        setUser(currentUser);
        return currentUser;
    }

    async function login(credentials) {
        return establishSession(loginRequest(credentials));
    }

    async function signup(details) {
        return establishSession(signupRequest(details));
    }

    function logout() {
        clearSession();
    }

    return (
        <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}
