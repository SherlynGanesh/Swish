import { useEffect } from "react";
import { Search } from "lucide-react";

/* ------------------------------------------------------------------
 * Shared theme + small UI pieces for the admin dashboard.
 * Same palette as the rest of Swish: peach + warm beige, dark text.
 * Colour is used on fills and borders only, never on the words.
 * ------------------------------------------------------------------ */

export const INK = "#3B2A24";
export const PAPER = "#FAF3EC";
export const CARD = "#FFFDFB";
export const HAIRLINE = "#EADBCF";
export const CLAY = "#A9604B";
export const CLAY_DARK = "#8F4F3C";
export const PEACH = "#E8B9A5";
export const TINT = "#F7E4DA";
export const MUTED = "#75625A";

export const SANS = "Inter, sans-serif";
export const SERIF = "Fraunces, serif";

/* ---------- date helpers ---------- */
export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

/* ---------- Section heading ---------- */
export function SectionHeading({ title, subtitle, right }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
      <div>
        <h2 className="text-[22px] leading-tight" style={{ fontFamily: SERIF, color: INK }}>
          {title}
        </h2>
        {subtitle && (
          <p className="text-[13.5px] mt-1" style={{ color: MUTED, fontFamily: SANS }}>
            {subtitle}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}

/* ---------- Buttons ---------- */
const BUTTON_VARIANTS = {
  primary: { backgroundColor: CLAY, color: "#fff", border: `1px solid ${CLAY}` },
  dark: { backgroundColor: INK, color: "#fff", border: `1px solid ${INK}` },
  secondary: { backgroundColor: "transparent", color: INK, border: `1px solid ${INK}` },
  soft: { backgroundColor: TINT, color: INK, border: `1px solid ${PEACH}` },
};

export function Button({ variant = "secondary", small = false, style, className = "", ...props }) {
  return (
    <button
      type="button"
      className={`${small ? "px-3 py-1.5 text-[12.5px]" : "px-5 py-2.5 text-sm"} whitespace-nowrap transition-opacity disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 ${className}`}
      style={{ borderRadius: "3px", fontFamily: SANS, ...BUTTON_VARIANTS[variant], ...style }}
      {...props}
    />
  );
}

/* ---------- Status badges ---------- */
const BADGE_TONES = {
  open: { backgroundColor: PEACH, color: INK, border: `1px solid ${PEACH}` },
  resolved: { backgroundColor: HAIRLINE, color: INK, border: `1px solid ${HAIRLINE}` },
  active: { backgroundColor: TINT, color: INK, border: `1px solid ${PEACH}` },
  live: { backgroundColor: TINT, color: INK, border: `1px solid ${PEACH}` },
  blocked: { backgroundColor: INK, color: "#fff", border: `1px solid ${INK}` },
  removed: { backgroundColor: "transparent", color: MUTED, border: `1px dashed ${MUTED}` },
  neutral: { backgroundColor: "transparent", color: INK, border: `1px solid ${HAIRLINE}` },
};

export function Badge({ tone = "neutral", children }) {
  return (
    <span
      className="inline-block px-2 py-0.5 text-[12px] whitespace-nowrap capitalize"
      style={{ borderRadius: "999px", fontFamily: SANS, ...BADGE_TONES[tone] }}
    >
      {children}
    </span>
  );
}

/* ---------- Confirm dialog (used before anything destructive) ---------- */
export function ConfirmModal({ open, title, message, confirmLabel = "Confirm", onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ backgroundColor: "rgba(59,42,36,0.45)" }}
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md p-6"
        style={{ backgroundColor: CARD, border: `1px solid ${HAIRLINE}`, borderRadius: "4px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title" className="text-[19px] mb-2" style={{ fontFamily: SERIF, color: INK }}>
          {title}
        </h3>
        <p className="text-[14px] mb-6" style={{ color: INK, fontFamily: SANS }}>
          {message}
        </p>
        <div className="flex justify-end gap-3">
          <Button onClick={onCancel} autoFocus>
            Cancel
          </Button>
          <Button variant="dark" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Plain modal (for "view details") ---------- */
export function Modal({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-4 py-4"
      style={{ backgroundColor: "rgba(59,42,36,0.45)" }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md max-h-[90vh] overflow-y-auto p-6"
        style={{ backgroundColor: CARD, border: `1px solid ${HAIRLINE}`, borderRadius: "4px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-[19px] mb-4" style={{ fontFamily: SERIF, color: INK }}>
          {title}
        </h3>
        {children}
        <div className="flex justify-end mt-6">
          <Button onClick={onClose} autoFocus>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Tables ---------- */
export function TableCard({ caption, children, minWidth = 760 }) {
  return (
    <div className="overflow-x-auto" style={{ border: `1px solid ${HAIRLINE}`, borderRadius: "4px" }}>
      <table className="w-full text-left text-[13.5px]" style={{ minWidth, fontFamily: SANS, color: INK }}>
        <caption className="sr-only">{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export const Th = ({ children }) => (
  <th
    scope="col"
    className="px-4 py-3 font-medium text-[12px] uppercase tracking-wide whitespace-nowrap"
    style={{ color: MUTED, backgroundColor: PAPER, borderBottom: `1px solid ${HAIRLINE}` }}
  >
    {children}
  </th>
);

export const Td = ({ children, className = "" }) => (
  <td className={`px-4 py-3 align-top ${className}`} style={{ borderBottom: `1px solid ${HAIRLINE}` }}>
    {children}
  </td>
);

/* ---------- Filters ---------- */
export function SearchInput({ value, onChange, placeholder, label }) {
  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: MUTED }} aria-hidden="true" />
      <input
        type="search"
        aria-label={label || placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-3 py-2 text-[14px] outline-none"
        style={{ backgroundColor: "#fff", border: `1px solid ${HAIRLINE}`, borderRadius: "3px", color: INK, fontFamily: SANS }}
      />
    </div>
  );
}

export function FilterSelect({ label, value, onChange, options }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-3 py-2 text-[14px] outline-none"
      style={{ backgroundColor: "#fff", border: `1px solid ${HAIRLINE}`, borderRadius: "3px", color: INK, fontFamily: SANS }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function EmptyState({ title, text }) {
  return (
    <div className="py-12 text-center" style={{ border: `1.5px dashed ${HAIRLINE}`, borderRadius: "4px" }}>
      <p className="text-[15px] font-medium" style={{ color: INK, fontFamily: SANS }}>
        {title}
      </p>
      {text && (
        <p className="text-[13px] mt-1" style={{ color: MUTED, fontFamily: SANS }}>
          {text}
        </p>
      )}
    </div>
  );
}

export const snippet = (text, max = 70) => (text.length > max ? `${text.slice(0, max).trimEnd()}…` : text);
