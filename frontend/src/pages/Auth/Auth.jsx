import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function Auth() {
  const { isAuthenticated, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) {
    return (
      <main className="page-section">
        <div className="container">
          <p>Checking your account...</p>
        </div>
      </main>
    );
  }

  if (isAuthenticated) {
    const destination = location.state?.from?.pathname || "/planner";
    return <Navigate to={destination} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (mode === "register") {
        await register(form);
      } else {
        await login({
          email: form.email,
          password: form.password
        });
      }

      const destination = location.state?.from?.pathname || "/planner";
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Authentication failed."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="planner-page">
      <section className="planner-auth">
        <div className="planner-auth__panel">
          <p className="eyebrow">Travel planner</p>
          <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p>
            Sign in to create trips, generate itineraries, track bookings,
            and manage expenses.
          </p>

          <div
            className="planner-auth__tabs"
            role="group"
            aria-label="Authentication mode"
          >
            <button
              type="button"
              className={mode === "login" ? "active" : ""}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "register" ? "active" : ""}
              onClick={() => setMode("register")}
            >
              Register
            </button>
          </div>

          <form className="planner-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <label>
                Name
                <input
                  value={form.name}
                  onChange={(event) => setForm({
                    ...form,
                    name: event.target.value
                  })}
                  minLength="2"
                  required
                />
              </label>
            )}

            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({
                  ...form,
                  email: event.target.value
                })}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({
                  ...form,
                  password: event.target.value
                })}
                minLength={mode === "register" ? 8 : 1}
                required
              />
            </label>

            {error && <p className="planner-message error">{error}</p>}

            <button type="submit" className="btn btn-gold" disabled={busy}>
              {busy
                ? "Please wait..."
                : mode === "login"
                  ? "Login"
                  : "Register"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default Auth;
