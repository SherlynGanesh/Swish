
import React, { useState } from 'react';
import './Register.css';
import FormInput from './components/FormInput';
import PasswordInput from './components/PasswordInput';

export default function ForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState('email');

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!email.trim()) {
      setError('Please enter your college email.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        'http://localhost:5000/api/auth/forgot-password',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: email.trim() }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Unable to send OTP.');
        return;
      }

      setMessage(data.message || 'OTP sent successfully.');
      setStep('otp');
    } catch (err) {
      setError('Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  
    const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    if (!/^\d{6}$/.test(otp)) {
        setError('Please enter a valid 6-digit OTP.');
        return;
    }

    try {
        setLoading(true);

        const response = await fetch(
        'http://localhost:5000/api/auth/verify-reset-otp',
        {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({
            email: email.trim(),
            otp,
            }),
        }
        );

        const data = await response.json();

        if (!response.ok) {
        setError(data.message || 'OTP verification failed.');
        return;
        }

        setResetToken(data.resetToken);
        setMessage(data.message || 'OTP verified successfully.');
        setStep('password');

    } catch (err) {
        setError('Unable to connect to the server. Please try again.');
    } finally {
        setLoading(false);
    }
    };


  
    const handleResetPassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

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
        'http://localhost:5000/api/auth/reset-password',
        {
            method: 'POST',
            headers: {
            'Content-Type': 'application/json',
            },
            body: JSON.stringify({
            token: resetToken,
            password,
            }),
        }
        );

        const data = await response.json();

        if (!response.ok) {
        setError(data.message || 'Unable to reset password.');
        return;
        }

        setMessage(data.message || 'Password reset successfully.');

        setTimeout(() => {
        onBackToLogin?.();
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

            {step === 'email' && (
              <>
                <h2>Forgot Password?</h2>
                <p className="swish-sub">
                  Enter your registered college email address.
                  We will send you a verification OTP.
                </p>

                <form onSubmit={handleSendOTP} noValidate>
                  <FormInput
                    label="College email"
                    name="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your college email"
                  />

                  {error && <p style={{ color: '#dc2626' }}>{error}</p>}
                  {message && <p style={{ color: 'green' }}>{message}</p>}

                  <button
                    type="submit"
                    className="swish-submit"
                    disabled={loading}
                  >
                    {loading ? 'Sending...' : 'Send OTP'}
                  </button>
                </form>
              </>
            )}

            {step === 'otp' && (
              <>
                <h2>Verify OTP</h2>
                <p className="swish-sub">
                  Enter the 6-digit OTP sent to {email}.
                </p>

                <form onSubmit={handleVerifyOTP} noValidate>
                  <FormInput
                    label="Verification OTP"
                    name="otp"
                    type="text"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    placeholder="Enter 6-digit OTP"
                  />

                  {error && <p style={{ color: '#dc2626' }}>{error}</p>}

                  <button type="submit" className="swish-submit">
                    Verify OTP
                  </button>
                </form>
              </>
            )}

            {step === 'password' && (
              <>
                <h2>Set New Password</h2>
                <p className="swish-sub">
                  Create a new password for your Swish account.
                </p>

                <form onSubmit={handleResetPassword} noValidate>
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

                  {error && <p style={{ color: '#dc2626' }}>{error}</p>}

                  <button type="submit" className="swish-submit">
                    Reset Password
                  </button>
                </form>
              </>
            )}

            <p className="swish-login-link">
              Remember your password?{' '}
              <a
                href="#!"
                onClick={(e) => {
                  e.preventDefault();
                  onBackToLogin?.();
                }}
              >
                Back to Login
              </a>
            </p>

          </div>
        </main>
      </div>
    </div>
  );
}
