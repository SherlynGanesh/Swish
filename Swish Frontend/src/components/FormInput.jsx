import React from 'react';

export default function FormInput({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  placeholder,
  helper,
  error,
  touched,
}) {
  const showError = touched && error;

  return (
    <div className={`swish-field${showError ? ' has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        className="swish-input"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        autoComplete="off"
      />
      {showError ? (
        <p className="swish-error">{error}</p>
      ) : helper ? (
        <p className="swish-helper">{helper}</p>
      ) : null}
    </div>
  );
}
