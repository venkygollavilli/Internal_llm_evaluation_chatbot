// frontend/src/pages/LoginPage.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useEffect } from "react";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login, user, isLoading: authLoading } = useAuth();

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, navigate]);

  const handleLogin = async () => {
    // Clear previous errors
    setError("");

    // Input validation
    if (!username || !username.trim()) {
      setError("Username is required");
      return;
    }
    if (!password) {
      setError("Password is required");
      return;
    }
    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters long");
      return;
    }
    if (password.length < 1) {
      setError("Password is required");
      return;
    }

    setIsLoading(true);
    try {
      await login(username.trim(), password);
      // Navigation will happen via useEffect when user state updates
    } catch (err: any) {
      console.error("Login failed", err);
      setError(err.message || err.response?.data?.detail || "Invalid username or password");
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center" }}>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto" }}>
      <h2>Login</h2>
      {error && (
        <div style={{ 
          color: "red", 
          backgroundColor: "#ffebee", 
          padding: "10px", 
          borderRadius: "4px",
          marginBottom: "15px"
        }}>
          {error}
        </div>
      )}
      <div style={{ marginBottom: "15px" }}>
        <label>Username</label>
        <br />
        <input
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            if (error) setError(""); // Clear error on input change
          }}
          disabled={isLoading}
          style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          autoComplete="username"
        />
      </div>
      <div style={{ marginBottom: "15px" }}>
        <label>Password</label>
        <br />
        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (error) setError(""); // Clear error on input change
          }}
          onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleLogin()}
          disabled={isLoading}
          style={{ width: "100%", padding: "8px", marginTop: "5px" }}
          autoComplete="current-password"
        />
      </div>
      <button 
        onClick={handleLogin} 
        disabled={isLoading}
        style={{ 
          width: "100%", 
          padding: "10px",
          backgroundColor: isLoading ? "#ccc" : "#007bff",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: isLoading ? "not-allowed" : "pointer"
        }}
      >
        {isLoading ? "Logging in..." : "Login"}
      </button>
    </div>
  );
}

export default LoginPage;