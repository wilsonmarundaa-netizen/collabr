import { apiRequest } from "./http.js";

export function login(credentials) {
    return apiRequest(
        "/api/auth",
        "login_user",
        {
            method: "POST",
            body: JSON.stringify(credentials)
        },
        false
    );
}

export function signup(details) {
    return apiRequest(
        "/api/auth",
        "signup_user",
        {
            method: "POST",
            body: JSON.stringify(details)
        },
        false
    );
}

export function fetchCurrentUser() {
    return apiRequest("/api/auth", "current_user");
}
