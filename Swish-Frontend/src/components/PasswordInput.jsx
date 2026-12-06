import React, { useState } from 'react';

function EyeIcon({ off }) {
  return off ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 3l18 18" strokeLinecap="round" />
      <path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6 0 9.5 5.5 9.9 7a11.6 11.6 0 0 1-3 4.1M6.5 6.8C3.9 8.5 2.4 11 2.1 12c.5 1.7 3.1 6 8.9 7 1 .17 1.94.15 2.8-.02" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9.9 10a3 3 0 0 0 4.1 4.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M2.1 12S5.6 5 12 5s9.9 7 9.9 7-3.5 7-9.9 7-9.9-7-9.9-7Z" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function PasswordInput({
  label,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  helper,
  error,
  touched,
}) {
  const [visible, setVisible] = useState(false);
  const showError = touched && error;

  return (
    <div className={`swish-field${showError ? ' has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <div className="swish-pass-wrap">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          className="swish-input"
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete="new-password"
        />
        <button
          type="button"
          className="swish-pass-toggle"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          <EyeIcon off={visible} />
        </button>
      </div>
      {showError ? (
        <p className="swish-error">{error}</p>
      ) : helper ? (
        <p className="swish-helper">{helper}</p>
      ) : null}
    </div>
  );
}
