import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext/AuthContext";
import AuthCard from "../../../components/AuthCard";
import PasswordInput from "../../../components/PasswordInput";
import DemoAccounts from "../../Public/Landing/DemoAccounts";
import { getRoleHome } from "../../../utils/navLinks";
import "./style.css";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notActivated, setNotActivated] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    setError("");
    setNotActivated(false);
    setLoading(true);
    try {
      const role = await login(email, password);
      navigate(getRoleHome(role));
    } catch (err) {
      const message = (err as Error).message;
      // detect "not activated" from backend 403 response
      if (message.toLowerCase().includes("not activated")) {
        setNotActivated(true);
        setError("Your account is not yet activated.");
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthCard
      className="Login"
      title="Sign in"
      footer={
        <>
          <p>
            New to Blink? <Link to="/register">Join as a professional</Link>
          </p>
          <p>
            Run a clinic? <Link to="/register/business">Register your clinic</Link>
          </p>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="auth-form">
        {error && (
          <div className="error-message" role="alert">
            {error}
            {notActivated && (
              <span>
                {" "}
                <Link to="/forgot-password">Request activation link</Link>
              </span>
            )}
          </div>
        )}

        <div className="form-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="form-field">
          <div className="login-password-label">
            <label htmlFor="login-password">Password</label>
            <Link to="/forgot-password" className="login-forgot">
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="login-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>

        <button type="submit" className="btn-primary auth-submit" disabled={loading}>
          {loading && <span className="btn-spinner" aria-hidden="true" />}
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <DemoAccounts />
    </AuthCard>
  );
}
