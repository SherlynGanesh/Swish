import React, { useState } from 'react';
import './Register.css';
import FormInput from './components/FormInput';
import FormSelect from './components/FormSelect';
import PasswordInput from './components/PasswordInput';
import OtpScreen from './components/OtpScreen';

const DEPARTMENTS = [
  'Computer Engineering',
  'Information Technology',
  'Computer Science',
  'Electronics',
  'Mechanical',
  'Civil',
  'Other',
];

const FACULTY_DEPARTMENTS = [...DEPARTMENTS.slice(0, -1), 'Staff', 'Other'];

const PROGRAMMES = ['Engineering (B.E / B.Tech)', 'Diploma'];

// Diploma has 3 years, Engineering has 4
const YEARS_BY_PROGRAMME = {
  'Engineering (B.E / B.Tech)': ['1st Year', '2nd Year', '3rd Year', '4th Year'],
  Diploma: ['1st Year', '2nd Year', '3rd Year'],
};

const DESIGNATIONS = [
  'Professor',
  'Associate Professor',
  'Assistant Professor',
  'Lecturer',
  'Senior Lecturer',
  'Teaching Assistant',
  'Visiting Faculty',
  'Head of Department (HOD)',
  'Dean',
  'Principal',
  'Other',
];

const FACULTY_DESIGNATIONS = [...DESIGNATIONS.slice(0, -1), 'Staff', 'Other'];

const TITLES = ['Dr.', 'Mr.', 'Ms.', 'Mrs.', 'Other'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL_VALUES = {
  title: '',
  fullName: '',
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  studentId: '',
  phone: '',
  collegeName: '',
  collegeCode: '',
  programme: '',
  department: '',
  departmentOther: '',
  year: '',
  designation: '',
  designationOther: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  organizationDescription: '',
};

function validate(values, role) {
  const errors = {};

  if (!values.fullName.trim()) errors.fullName = role === 'club' ? 'Please enter your club / organization name' : 'Please enter your full name';

  if (!/^@[a-z0-9._]{3,30}$/i.test(values.username.trim())) errors.username = 'Username must start with @ (3-30 letters, numbers, dots or underscores after @)';

  if (!values.email.trim()) errors.email = 'Please enter your college email';
  else if (!EMAIL_RE.test(values.email)) errors.email = 'Enter a valid email address';

  if (!values.password) errors.password = 'Please create a password';
  else if (values.password.length < 8) errors.password = 'Password must be at least 8 characters';

  if (!values.confirmPassword) errors.confirmPassword = 'Please confirm your password';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = "Passwords don't match";

  if (role === 'student') {
    if (!values.studentId.trim()) errors.studentId = 'Please enter your student ID';
    if (!values.phone.trim()) errors.phone = 'Please enter your phone number';
    else if (!/^\d{10}$/.test(values.phone)) errors.phone = 'Enter a valid 10-digit phone number';
    if (!values.collegeName.trim()) errors.collegeName = 'Please enter your college name';
    if (!values.programme) errors.programme = 'Please select your programme';
    if (!values.department) errors.department = 'Please select your department';
    else if (values.department === 'Other' && !values.departmentOther.trim())
      errors.departmentOther = 'Please enter your department';
    if (!values.year) errors.year = 'Please select your year';
  }

  if (role === 'faculty') {
    if (!values.title) errors.title = 'Select a title';
    if (!values.collegeName.trim()) errors.collegeName = 'Please enter your college name';
    if (!values.department) errors.department = 'Please select your department';
    else if (values.department === 'Other' && !values.departmentOther.trim())
      errors.departmentOther = 'Please enter your department';
    if (!values.designation) errors.designation = 'Please select your designation';
    else if (values.designation === 'Other' && !values.designationOther.trim())
      errors.designationOther = 'Please enter your designation';
  }

  if (role === 'club') {
    if (!values.collegeName.trim()) errors.collegeName = 'Please enter your college name';
  }

  if (role === 'admin') {
    if (!values.collegeName.trim()) errors.collegeName = 'Please enter your college name';
    if (!values.collegeCode.trim()) errors.collegeCode = 'Please enter your college code';
    else if (!/^[A-Za-z0-9-]{2,15}$/.test(values.collegeCode.trim()))
      errors.collegeCode = 'Use only letters, numbers and hyphens (2-15 characters)';
    if (!values.addressLine1.trim()) errors.addressLine1 = 'Please enter the college address';
    if (!values.city.trim()) errors.city = 'Please enter the city';
    if (!values.state.trim()) errors.state = 'Please enter the state';
    if (!values.pincode.trim()) errors.pincode = 'Please enter the pincode';
    else if (!/^\d{6}$/.test(values.pincode)) errors.pincode = 'Enter a valid 6-digit pincode';
    if (!values.country.trim()) errors.country = 'Please enter the country';
  }

  return errors;
}

export default function Register({ onGoToLogin, onRegistrationSuccess }) {
  const [role, setRole] = useState('student');
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [step, setStep] = useState('form');
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState(''); // 'form' | 'otp'

  const errors = validate(values, role);

  const handleChange = (e) => {
    const { name } = e.target;
    let value = e.target.value;

    if (name === 'collegeCode') value = value.toUpperCase();
    if (name === 'username') { value = value.toLowerCase(); if (value && !value.startsWith('@')) value = `@${value.replace(/^@+/, '')}`; }
    if (name === 'phone') value = value.replace(/\D/g, '').slice(0, 10);
    if (name === 'pincode') value = value.replace(/\D/g, '').slice(0, 6);

    setValues((v) => {
      const next = { ...v, [name]: value };
      // Changing programme can change how many years exist (Diploma = 3, Engineering = 4)
      if (name === 'department' && value !== 'Other') next.departmentOther = '';
      if (name === 'designation' && value !== 'Other') next.designationOther = '';
      if (name === 'programme' && !YEARS_BY_PROGRAMME[value]?.includes(v.year)) {
        next.year = '';
      }
      return next;
    });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const COMMON_FIELDS = ['fullName', 'username', 'email', 'password', 'confirmPassword'];

  const handleRoleChange = (nextRole) => {
    setRole(nextRole);
    // Keep common fields, reset everything role-specific so stale values
    // can't carry over from the previous role.
    setValues((v) => {
      const kept = {};
      COMMON_FIELDS.forEach((k) => (kept[k] = v[k]));
      return { ...INITIAL_VALUES, ...kept };
    });
    setTouched((t) => {
      const kept = {};
      COMMON_FIELDS.forEach((k) => (kept[k] = t[k]));
      return kept;
    });
  };

  

const handleSubmit = async (e) => {
  e.preventDefault();

  const allTouched = Object.keys(INITIAL_VALUES).reduce(
    (acc, k) => ({ ...acc, [k]: true }),
    {}
  );

  setTouched(allTouched);
  setServerError('');

  if (Object.keys(errors).length !== 0) return;

  setLoading(true);

  const payload = {
    fullName: values.fullName.trim(),
    username: values.username.trim().toLowerCase(),
    email: values.email.trim(),
    password: values.password,
    role,
  };

  // Student fields
  if (role === 'student') {
    Object.assign(payload, {
      studentId: values.studentId.trim(),
      phone: values.phone,
      collegeName: values.collegeName.trim(),
      programme: values.programme,
      department:
        values.department === 'Other'
          ? values.departmentOther.trim()
          : values.department,
      year: values.year,
    });
  }

  // Faculty fields
  if (role === 'faculty') {
    Object.assign(payload, {
      title: values.title,
      collegeName: values.collegeName.trim(),
      department:
        values.department === 'Other'
          ? values.departmentOther.trim()
          : values.department,
      designation:
        values.designation === 'Other'
          ? values.designationOther.trim()
          : values.designation,
    });
  }

  // Admin fields
  if (role === 'admin') {
    Object.assign(payload, {
      collegeName: values.collegeName.trim(),
      collegeCode: values.collegeCode.trim(),
      addressLine1: values.addressLine1.trim(),
      addressLine2: values.addressLine2.trim(),
      city: values.city.trim(),
      state: values.state.trim(),
      pincode: values.pincode,
      country: values.country.trim(),
    });
  }

  // Club / organization account: fullName is the public organization name.
  if (role === 'club') {
    Object.assign(payload, {
      collegeName: values.collegeName.trim(),
      organizationDescription: values.organizationDescription.trim(),
    });
  }

  try {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Registration failed.');
    }

    setStep('otp');
  } catch (error) {
    setServerError(error.message || 'Unable to connect to the server.');
  } finally {
    setLoading(false);
  }
};



  if (step === 'otp') {
    return (
      <div className="swish-root">
        <div className="swish-shell">
          <main className="swish-form-panel" style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', top: '1.6rem', left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
              <span className="swish-wordmark" style={{ color: 'inherit' }}>
                Swish
              </span>
            </div>
            <OtpScreen
              email={values.email}
              onBack={() => setStep('form')}
              onVerified={() => onRegistrationSuccess?.(role)}
            />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="swish-root">
      <div className="swish-shell">
        <main className="swish-form-panel">
          <div className="swish-form-inner">
            <div className="swish-mobile-brand" style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.4rem' }}>
              <span className="swish-wordmark" style={{ color: 'inherit' }}>
                Swish
              </span>
            </div>

            <h2>Create your Swish account</h2>
            <p className="swish-sub">Join your campus community</p>

            <form onSubmit={handleSubmit} noValidate>
              <p className="swish-section-label">Common information</p>

              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                {role === 'faculty' && (
                  <div style={{ flex: '0 0 110px' }}>
                    <FormSelect
                      label="Title"
                      name="title"
                      value={values.title}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      options={TITLES}
                      placeholder="Select"
                      error={errors.title}
                      touched={touched.title}
                    />
                  </div>
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                <FormInput
                  label={role === "club" ? "Club / Organization name" : "Full name"}
                  name="fullName"
                  value={values.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder={role === "club" ? "Enter your club or organization name" : "Enter your full name"}
                  error={errors.fullName}
                  touched={touched.fullName}
                />
                </div>
              </div>

              <FormInput
                label="Username"
                name="username"
                value={values.username}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="@yourname"
                helper="Required. Your Swish ID must begin with @."
                error={errors.username}
                touched={touched.username}
              />

              <FormInput
                label="College email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Enter your official college email"
                helper="Use your official college email address"
                error={errors.email}
                touched={touched.email}
              />

              <div className="swish-field">
                <label>Role</label>
                <div className="swish-role-group">
                  {['student', 'faculty', 'admin', 'club'].map((r) => (
                    <button
                      type="button"
                      key={r}
                      className={`swish-role-btn${role === r ? ' active' : ''}`}
                      onClick={() => handleRoleChange(r)}
                    >
                      {r === 'club' ? 'Club / Organization' : r[0].toUpperCase() + r.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <PasswordInput
                label="Password"
                name="password"
                value={values.password}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Create a password"
                helper="At least 8 characters"
                error={errors.password}
                touched={touched.password}
              />

              <PasswordInput
                label="Confirm password"
                name="confirmPassword"
                value={values.confirmPassword}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Re-enter your password"
                error={errors.confirmPassword}
                touched={touched.confirmPassword}
              />

              {role === 'student' && (
                <div className="swish-role-fields" key="student">
                  <p className="swish-section-label">Student information</p>
                  <FormInput
                    label="Student ID"
                    name="studentId"
                    value={values.studentId}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your student ID"
                    error={errors.studentId}
                    touched={touched.studentId}
                  />
                  <FormInput
                    label="Phone number"
                    name="phone"
                    value={values.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your 10-digit phone number"
                    type="tel"
                    error={errors.phone}
                    touched={touched.phone}
                  />
                  <FormInput
                    label="College name"
                    name="collegeName"
                    value={values.collegeName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your college name"
                    error={errors.collegeName}
                    touched={touched.collegeName}
                  />
                  <FormSelect
                    label="Programme"
                    name="programme"
                    value={values.programme}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    options={PROGRAMMES}
                    placeholder="Select your programme"
                    error={errors.programme}
                    touched={touched.programme}
                  />
                  <FormSelect
                    label="Department"
                    name="department"
                    value={values.department}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    options={DEPARTMENTS}
                    placeholder="Select your department"
                    error={errors.department}
                    touched={touched.department}
                  />
                  {values.department === 'Other' && (
                    <FormInput
                      label="Specify your department"
                      name="departmentOther"
                      value={values.departmentOther}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Type your department"
                      error={errors.departmentOther}
                      touched={touched.departmentOther}
                    />
                  )}
                  <FormSelect
                    label="Year"
                    name="year"
                    value={values.year}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    options={YEARS_BY_PROGRAMME[values.programme] || []}
                    placeholder={values.programme ? 'Select your year' : 'Select programme first'}
                    error={errors.year}
                    touched={touched.year}
                  />
                </div>
              )}

              {role === 'faculty' && (
                <div className="swish-role-fields" key="faculty">
                  <p className="swish-section-label">Faculty information</p>
                  <FormInput
                    label="College name"
                    name="collegeName"
                    value={values.collegeName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your college name"
                    error={errors.collegeName}
                    touched={touched.collegeName}
                  />
                  <FormSelect
                    label="Department"
                    name="department"
                    value={values.department}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    options={FACULTY_DEPARTMENTS}
                    placeholder="Select your department"
                    error={errors.department}
                    touched={touched.department}
                  />
                  {values.department === 'Other' && (
                    <FormInput
                      label="Specify your department"
                      name="departmentOther"
                      value={values.departmentOther}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Type your department"
                      error={errors.departmentOther}
                      touched={touched.departmentOther}
                    />
                  )}
                  <FormSelect
                    label="Designation"
                    name="designation"
                    value={values.designation}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    options={FACULTY_DESIGNATIONS}
                    placeholder="Select your designation"
                    error={errors.designation}
                    touched={touched.designation}
                  />
                  {values.designation === 'Other' && (
                    <FormInput
                      label="Specify your designation"
                      name="designationOther"
                      value={values.designationOther}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="Type your designation"
                      error={errors.designationOther}
                      touched={touched.designationOther}
                    />
                  )}
                </div>
              )}

              {role === 'club' && (
                <div className="swish-role-fields" key="club">
                  <p className="swish-section-label">Club / organization details</p>
                  <FormInput
                    label="College name"
                    name="collegeName"
                    value={values.collegeName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter the college this organization belongs to"
                    error={errors.collegeName}
                    touched={touched.collegeName}
                  />
                  <FormInput
                    label="About the organization (optional)"
                    name="organizationDescription"
                    value={values.organizationDescription}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Briefly describe your club or organization"
                  />
                  <p className="swish-field-helper">
                    Use an official college email address. Your account will manage this organization's Explore events.
                  </p>
                </div>
              )}

              {role === 'admin' && (
                <div className="swish-role-fields" key="admin">
                  <p className="swish-section-label">College information</p>
                  <FormInput
                    label="College name"
                    name="collegeName"
                    value={values.collegeName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your college name"
                    error={errors.collegeName}
                    touched={touched.collegeName}
                  />
                  <FormInput
                    label="College code"
                    name="collegeCode"
                    value={values.collegeCode}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your university-issued college code"
                    helper="The official code issued by your university (e.g. Mumbai University)"
                    error={errors.collegeCode}
                    touched={touched.collegeCode}
                  />
                  <p className="swish-section-label">College address</p>
                  <FormInput
                    label="College address line 1"
                    name="addressLine1"
                    value={values.addressLine1}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Building, street, area"
                    error={errors.addressLine1}
                    touched={touched.addressLine1}
                  />
                  <FormInput
                    label="College address line 2 (optional)"
                    name="addressLine2"
                    value={values.addressLine2}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Landmark, locality (optional)"
                    error={errors.addressLine2}
                    touched={touched.addressLine2}
                  />
                  <FormInput
                    label="City"
                    name="city"
                    value={values.city}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter city"
                    error={errors.city}
                    touched={touched.city}
                  />
                  <FormInput
                    label="State"
                    name="state"
                    value={values.state}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter state"
                    error={errors.state}
                    touched={touched.state}
                  />
                  <FormInput
                    label="Pincode"
                    name="pincode"
                    value={values.pincode}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter 6-digit pincode"
                    type="tel"
                    error={errors.pincode}
                    touched={touched.pincode}
                  />
                  <FormInput
                    label="Country"
                    name="country"
                    value={values.country}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter country"
                    error={errors.country}
                    touched={touched.country}
                  />
                </div>
              )}

              {serverError && (
                <p style={{ color: 'red', marginBottom: '12px' }}>
                  {serverError}
                </p>
              )}

              <button
                type="submit"
                className="swish-submit"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>

            </form>

            <p className="swish-login-link">
              Already have an account?{' '}
              <a
                href="#!"
                onClick={(e) => {
                  e.preventDefault();
                  onGoToLogin?.();
                }}
              >
                Login
              </a>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
