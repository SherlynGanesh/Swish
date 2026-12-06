import React, { useState, useRef, useEffect } from 'react';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export default function OtpScreen({ email, onBack, onVerified }) {
  const [digits, setDigits] = useState(Array(OTP_LENGTH).fill(''));
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (cooldown === 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleChange = (i, raw) => {
    const val = raw.replace(/[^0-9]/g, '').slice(-1);
    const next = [...digits];
    next[i] = val;
    setDigits(next);
    if (val && i < OTP_LENGTH - 1) {
      inputsRef.current[i + 1]?.focus();
    }
  };

  const handleKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputsRef.current[i - 1]?.focus();
    }
  };

  const handleResend = () => {
    setCooldown(RESEND_SECONDS);
    // Mock only — actual OTP dispatch happens on the backend later.
  };

  const code = digits.join('');

  return (
    <div className="swish-form-inner">
      <button type="button" className="swish-back" onClick={onBack}>
        &larr; Back
      </button>

      <div className="swish-otp-icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="M3 7l9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h2>Verify your college email</h2>
      <p className="swish-sub">
        We&apos;ve sent a 6-digit verification code to{' '}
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

      <button
        type="button"
        className="swish-submit"
        style={{ marginTop: '1.2rem' }}
        disabled={code.length !== OTP_LENGTH}
        onClick={() => {
        alert('Mock: email verified. Backend hookup comes later.');
        onVerified?.();
      }}
      >
        Verify Email
      </button>

      <p className="swish-resend">
        Didn&apos;t get a code?{' '}
        <button type="button" onClick={handleResend} disabled={cooldown > 0}>
          {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
        </button>
      </p>
    </div>
  );
}
