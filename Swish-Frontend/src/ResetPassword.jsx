
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './Register.css';
import PasswordInput from './components/PasswordInput';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://localhost:5000/api/auth/reset-password/${token}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ password }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to reset password.');
        return;
      }

      setMessage(data.message);

      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (err) {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="swish-root">
      <div className="swish-shell">
        <main className="swish-form-panel">
          <div className="swish-form-inner">
            <h2>Reset Password</h2>
            <p className="swish-sub">
              Create a new password for your Swish account.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <PasswordInput
                label="New password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
              />

              <PasswordInput
                label="Confirm new password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
              />

              {error && (
                <p style={{ color: '#dc2626', fontSize: '0.85rem' }}>
                  {error}
                </p>
              )}

              {message && (
                <p style={{ color: 'green', fontSize: '0.85rem' }}>
                  {message}
                </p>
              )}

              <button
                type="submit"
                className="swish-submit"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Reset Password'}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
