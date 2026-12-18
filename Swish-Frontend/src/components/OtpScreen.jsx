
import React, { useState, useRef, useEffect } from 'react';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export default function OtpScreen({ email, onBack, onVerified }) {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const inputsRef = useRef([]);

  useEffect(() => {
    if (cooldown === 0) return;

    const timer = setTimeout(() => {
      setCooldown((c) => c - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (i, raw) => {
    const val = raw.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];

    next[i] = val;
    setDigits(next);
    setError('');

    if (val && i < OTP_LENGTH - 1) {
      inputsRef.current[i + 1]?.focus();
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputsRef.current[i - 1]?.focus();
    }
  };

  const code = digits.join('');

  // Verify OTP
  const handleVerify = async () => {
    if (code.length !== OTP_LENGTH) return;

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/verify-otp',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            otp: code,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'OTP verification failed.');
      }

      if (!data.token || !data.user) {
        throw new Error('Verification response is incomplete.');
      }

      // Save authentication details
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      onVerified?.(data.user);
    } catch (err) {
      setError(err.message || 'Unable to verify OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResend = async () => {
    setResending(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(
        'http://localhost:5000/api/auth/resend-otp',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to resend OTP.');
      }

      setDigits(Array(OTP_LENGTH).fill(''));
      setCooldown(RESEND_SECONDS);
      setMessage(data.message || 'A new OTP has been sent.');
      inputsRef.current[0]?.focus();
    } catch (err) {
      setError(err.message || 'Unable to resend OTP.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="swish-form-inner">
      <button type="button" className="swish-back" onClick={onBack}>
        &larr; Back
      </button>

      <div className="swish-otp-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h2>Verify your college email</h2>

      <p className="swish-sub">
        We've sent a 6-digit verification code to{' '}
        {email ? <strong>{email}</strong> : 'your college email'}.
      </p>

      <div className="swish-otp-boxes">
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (inputsRef.current[i] = el)}
            className="swish-otp-box"
            inputMode="numeric"
            maxLength={1}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
          />
        ))}
      </div>

      {error && (
        <p style={{ color: 'red', marginTop: '12px' }}>
          {error}
        </p>
      )}

      {message && (
        <p style={{ color: 'green', marginTop: '12px' }}>
          {message}
        </p>
      )}

      <button
        type="button"
        className="swish-submit"
        style={{ marginTop: '1.2rem' }}
        disabled={code.length !== OTP_LENGTH || loading}
        onClick={handleVerify}
      >
        {loading ? 'Verifying...' : 'Verify Email'}
      </button>

      <p className="swish-resend">
        Didn't get a code?{' '}
        <button
          type="button"
          onClick={handleResend}
          disabled={cooldown > 0 || resending}
        >
          {resending
            ? 'Sending...'
            : cooldown > 0
              ? `Resend OTP in ${cooldown}s`
              : 'Resend OTP'}
        </button>
      </p>
    </div>
  );
}
