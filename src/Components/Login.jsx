import React, { useState } from "react";
import cognizantLogo from "../Assets/cognizant-logo.png";

export default function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username === "admin" && password === "admin") {
      setError("");
      onLogin(username);
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <div className="login-bg">
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="login-logo">
          <img
            src={cognizantLogo}
            alt="Cognizant Logo"
            style={{ height: 48, width: "auto" }}
          />
          </div>
               <h1 className="login-title">ROSTER FORM</h1>

        <input
          className="login-input"
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          className="login-input"
          type="password"
          placeholder="Enter Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <div className="login-error">{error}</div>}

        <button className="login-btn" type="submit">
          LOGIN
        </button>
      </form>
    </div>
  );
}