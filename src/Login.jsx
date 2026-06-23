import React, { useState } from 'react';
import { login } from './api.js';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const data = await login(username, password);
      onLogin(data);
    } catch (err) {
      setError('Invalid username or password');
    }
  }

  return (
    <div className="card">
      <h1>Login</h1>
      <form onSubmit={handleSubmit}>
        <input data-testid="username" placeholder="Username"
          value={username} onChange={(e) => setUsername(e.target.value)} />
        <input data-testid="password" type="password" placeholder="Password"
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button data-testid="login-btn" type="submit">Login</button>
      </form>
      {error && <p data-testid="login-error" className="error">{error}</p>}
      <p className="hint">ทดลอง: admin / 1234</p>
    </div>
  );
}
