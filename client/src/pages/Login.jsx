import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Login() {
    const { user, isLoading, login, signup } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mode, setMode] = useState("login");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (isLoading) {
        return <main className="auth-page"><p role="status">Checking your session…</p></main>;
    }

    if (user) {
        return <Navigate to="/" replace />;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        const formData = new FormData(event.currentTarget);
        const credentials = {
            username: formData.get("username"),
            password: formData.get("password")
        };

        try {
            if (mode === "signup") {
                await signup({
                    ...credentials,
                    email: formData.get("email")
                });
            } else {
                await login(credentials);
            }

            navigate(location.state?.from?.pathname ?? "/", { replace: true });
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setIsSubmitting(false);
        }
    }

    function switchMode(nextMode) {
        setMode(nextMode);
        setError("");
    }

    return (
        <main className="auth-page">
            <section className="auth-card" aria-labelledby="auth-title">
                <Link className="auth-brand" to="/">sidebet<span>.</span></Link>
                <p className="eyebrow">JUST FRIENDS. JUST FRIENDLY BETS.</p>
                <h1 id="auth-title">{mode === "login" ? "Welcome back." : "Join your crew."}</h1>
                <p className="auth-description">
                    {mode === "login"
                        ? "Sign in to see your groups, topics, and wagers."
                        : "Create an account to start making friendly bets."}
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label className="form-field">
                        Username
                        <input name="username" type="text" autoComplete="username" required />
                    </label>
                    {mode === "signup" && (
                        <label className="form-field">
                            Email
                            <input name="email" type="email" autoComplete="email" required />
                        </label>
                    )}
                    <label className="form-field">
                        Password
                        <input
                            name="password"
                            type="password"
                            autoComplete={mode === "login" ? "current-password" : "new-password"}
                            minLength={mode === "signup" ? 8 : undefined}
                            required
                        />
                    </label>

                    {error && <p className="form-error auth-error" role="alert">{error}</p>}

                    <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
                        {isSubmitting
                            ? "Please wait…"
                            : mode === "login" ? "Sign in" : "Create account"}
                    </button>
                </form>

                <p className="auth-switch">
                    {mode === "login" ? "New to sidebet?" : "Already have an account?"}{" "}
                    <button
                        type="button"
                        onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                    >
                        {mode === "login" ? "Create an account" : "Sign in"}
                    </button>
                </p>
            </section>
        </main>
    );
}

export default Login;
