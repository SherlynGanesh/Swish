import React, { useState } from 'react';
import './Register.css';
import FormInput from './components/FormInput';
import PasswordInput from './components/PasswordInput';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};

  if (!values.email.trim()) errors.email = 'Please enter your college email';
  else if (!EMAIL_RE.test(values.email)) errors.email = 'Enter a valid email address';

  if (!values.password) errors.password = 'Please enter your password';

  return errors;
}

export default function Login({
  onGoToRegister,
  onLoginSuccess,
  onGoToForgotPassword
}) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [touched, setTouched] = useState({});
  const [remember, setRemember] = useState(false);

  const errors = validate(values);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setServerError('');

    if (Object.keys(errors).length !== 0) return;

    try {
      setLoading(true);

      const response = await fetch(
        'http://localhost:5000/api/auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: values.email.trim(),
            password: values.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setServerError(data.message || 'Login failed.');
        return;
      }

      // Save authentication details
      if (remember) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");
      } else {
        sessionStorage.setItem("token", data.token);
        sessionStorage.setItem("user", JSON.stringify(data.user));

        localStorage.removeItem("token");
        localStorage.removeItem("user");
      }

      localStorage.removeItem("swishActiveView");
      onLoginSuccess?.(data.user);

    } catch (error) {
      console.error('Login error:', error);
      setServerError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="swish-root">
      <div className="swish-shell">
        <main className="swish-form-panel">
          <div className="swish-form-inner">
            <div
              className="swish-mobile-brand"
              style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.4rem' }}
            >
              <span className="swish-wordmark" style={{ color: 'inherit' }}>
                Swish
              </span>
            </div>

            <h2>Welcome back</h2>
            <p className="swish-sub">Log in to your Swish account</p>

            <form onSubmit={handleSubmit} noValidate>
              <FormInput
                label="College email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter your official college email"
                error={errors.email}
                touched={touched.email}
              />

              <PasswordInput
                label="Password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter your password"
                error={errors.password}
                touched={touched.password}
              />

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  margin: '-0.2rem 0 1.1rem',
                  fontSize: '0.85rem',
                }}
              >
                <label
                  style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer', margin: 0 }}
                >
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember me
                </label>
                <a
                  href="#!"
                  onClick={(e) => {
                    e.preventDefault();
                    onGoToForgotPassword?.();
                  }}  
                  style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}
                >
                  Forgot password?
                </a>
              </div>

              {serverError && (
                <p style={{ color: '#dc2626', fontSize: '0.85rem' }}>
                  {serverError}
                </p>
              )}
              <button
                type="submit"
                className="swish-submit"
                disabled={loading}
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <p className="swish-login-link">
              Don&apos;t have an account?{' '}
              <a
                href="#!"
                onClick={(e) => {
                  e.preventDefault();
                  onGoToRegister?.();
                }}
              >
                Register
              </a>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
