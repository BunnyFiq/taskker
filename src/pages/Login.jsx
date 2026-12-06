import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // 📌 Enhancement: basic client-side validation before hitting the network
  function validate() {
    if (!email.includes("@")) {
      setMessage("Please enter a valid email address.");
      return false;
    }
    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return false;
    }
    return true;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage(error.message);
    setLoading(false);
  }

  async function handleRegister() {
    if (!validate()) return;
    setLoading(true);
    setMessage("");
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Registration successful! You're now signed in.");
    }
    setLoading(false);
  }

  return (
    <main className="auth-container">
      <h1>Student Task System</h1>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />

      <div className="auth-buttons">
        <button onClick={handleLogin} disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>
        <button onClick={handleRegister} disabled={loading}>
          {loading ? "Please wait..." : "Register"}
        </button>
      </div>

      {message && <p className="auth-message">{message}</p>}
    </main>
  );
}