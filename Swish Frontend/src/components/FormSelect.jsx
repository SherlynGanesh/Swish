import React from 'react';

export default function FormSelect({
  label,
  name,
  value,
  onChange,
  onBlur,
  options,
  placeholder = 'Select an option',
  error,
  touched,
}) {
  const showError = touched && error;

  return (
    <div className={`swish-field${showError ? ' has-error' : ''}`}>
      <label htmlFor={name}>{label}</label>
      <select
        id={name}
        name={name}
        className="swish-select"
        value={value}
        onChange={onChange}
        onBlur={onBlur}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {showError && <p className="swish-error">{error}</p>}
    </div>
  );
}
