import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const Login = () => {
  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!role) {
      setError("Please select a role (Cashier/Admin).");
      return;
    }

    try {
      // Call backend API
      const response = await axios.post("http://localhost:5000/users/login", {
        role,
        username,
        password
      }, {headers: {"Access-Control-Allow-Origin": "*"}});

      // Login successful
      alert(`Welcome ${response.data.user.username} (${response.data.user.role})`);
      // Save user info in localStorage
      localStorage.setItem("user", JSON.stringify(response.data.user));
      // ✅ Navigate based on role
      switch (response.data.user.role) {
        case "Admin":
          navigate("/admin-dashboard");
          break;
        case "Cashier":
          navigate("/home");
          break;
        default:
          navigate("/home"); // fallback
      }
    } catch (err) {
      console.error(err); // log full error for debugging

      // ✅ Safe error handling
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError("Login failed. Check backend or network.");
      }
    }
  };

  return (
    <div className="login-container">
      <h2>Login</h2>
      {error && <p className="error">{error}</p>}
      <form className="login-form" onSubmit={handleSubmit}>
        <label>Select Role</label>
        <select value={role} onChange={(e) => setRole(e.target.value)} required>
          <option value="">-- Select --</option>
          <option value="Cashier">Cashier</option>
          <option value="Admin">Admin</option>
        </select>

        <label>Username</label>
        <input
          type="text"
          placeholder="Enter username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit" className="btn-login">Login</button>
      </form>
    </div>
  );
};

export default Login;
