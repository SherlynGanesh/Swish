import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { INK, MUTED, HAIRLINE, PAPER, TINT, SANS, SectionHeading, Button, Badge } from "./adminUi";

const ADDRESS_FIELDS = [
  { key: "line1", label: "Address line 1", required: true },
  { key: "line2", label: "Address line 2 (optional)", required: false },
  { key: "city", label: "City", required: true },
  { key: "state", label: "State", required: true },
  { key: "pincode", label: "Pincode", required: true },
  { key: "country", label: "Country", required: true },
];

function ReadOnlyRow({ label, value }) {
  return (
    <div className="mb-4">
      <p className="text-[13px] mb-1" style={{ color: MUTED, fontFamily: SANS }}>
        {label}
      </p>
      <div
        className="flex items-center justify-between px-3 py-2.5 text-[14.5px]"
        style={{ backgroundColor: PAPER, border: `1px solid ${HAIRLINE}`, borderRadius: "3px", color: INK, fontFamily: SANS }}
      >
        <span>{value || "—"}</span>
        <Lock size={14} style={{ color: MUTED }} aria-label="Cannot be changed here" />
      </div>
    </div>
  );
}

function validate(values) {
  const errors = {};
  ADDRESS_FIELDS.forEach((f) => {
    if (f.required && !values[f.key].trim()) errors[f.key] = "This field is required";
  });
  if (values.pincode.trim() && !/^\d{6}$/.test(values.pincode.trim())) errors.pincode = "Enter a valid 6-digit pincode";
  return errors;
}

export default function CollegeDetailsSection({ college, onSave }) {
  const [values, setValues] = useState(college.address);
  const [errors, setErrors] = useState({});

  // When the real college data arrives (or is saved), show it in the form.
  useEffect(() => {
    setValues(college.address);
  }, [college.address]);

  const dirty = JSON.stringify(values) !== JSON.stringify(college.address);

  const change = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    const cleaned = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]));
    setValues(cleaned);
    onSave(cleaned);
  };

  return (
    <>
      <SectionHeading
        title="College Details"
        subtitle="How your college is registered on Swish."
        right={college.status ? <Badge tone={college.status}>{college.status}</Badge> : null}
      />

      <div className="grid gap-x-8 md:grid-cols-2">
        <ReadOnlyRow label="College name" value={college.name} />
        <ReadOnlyRow label="College code" value={college.code} />
        <ReadOnlyRow label="Email domain" value={college.domain ? `@${college.domain}` : ""} />
      </div>
      <p className="text-[13px] mb-8 p-3" style={{ backgroundColor: TINT, borderRadius: "3px", color: INK, fontFamily: SANS }}>
        The name, code and email domain decide who can register, so they can&apos;t be changed here. Contact the Swish team if
        one of them is wrong.
      </p>

      <h3 className="text-[16px] mb-4" style={{ fontFamily: "Fraunces, serif", color: INK }}>
        College address
      </h3>
      <form onSubmit={save} noValidate>
        <div className="grid gap-x-8 md:grid-cols-2">
          {ADDRESS_FIELDS.map((f) => (
            <div key={f.key} className="mb-5">
              <label htmlFor={`college-${f.key}`} className="block text-[14px] mb-1.5" style={{ color: INK, fontFamily: SANS }}>
                {f.label}
              </label>
              <input
                id={`college-${f.key}`}
                value={values[f.key]}
                onChange={(e) => change(f.key, e.target.value)}
                inputMode={f.key === "pincode" ? "numeric" : undefined}
                className="w-full px-3 py-2.5 text-[14.5px] outline-none"
                style={{
                  backgroundColor: "#fff",
                  border: `1px solid ${errors[f.key] ? INK : HAIRLINE}`,
                  borderRadius: "3px",
                  color: INK,
                  fontFamily: SANS,
                }}
              />
              {errors[f.key] && (
                <p className="text-[13px] mt-1 font-medium" style={{ color: INK, fontFamily: SANS }}>
                  {errors[f.key]}
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-3">
          <Button type="submit" variant="primary" disabled={!dirty}>
            Save changes
          </Button>
          <Button
            disabled={!dirty}
            onClick={() => {
              setValues(college.address);
              setErrors({});
            }}
          >
            Reset
          </Button>
        </div>
      </form>
    </>
  );
}
