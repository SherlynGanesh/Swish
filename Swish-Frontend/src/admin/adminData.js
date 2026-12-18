/* ------------------------------------------------------------------
 * Starting data for the admin dashboard. It is EMPTY on purpose:
 * the screens fill in once you load real data from the backend.
 *
 * Shapes the screens expect (use these field names in the API):
 *
 *  ADMIN      { name, email }
 *  COLLEGE    { name, code, domain, status, address: { line1, line2, city, state, pincode, country } }
 *  USER       { id, name, email, role: "student"|"faculty", department,
 *               detail (year for students, designation for faculty),
 *               status: "active"|"blocked"|"removed", joined (ISO date) }
 *  POST       { id, authorId, caption, hasImage, date (ISO), likes, comments, status: "live"|"removed" }
 *  REPORT     { id, postId, reporterId, reason, date (ISO), status: "open"|"resolved",
 *               resolution: "Post removed"|"Dismissed"|null }
 *  LOG        { id, time (ISO), admin, action, target, details }
 * ------------------------------------------------------------------ */

// The logged-in admin (later: from GET /api/auth/me)
export const ADMIN = { name: "", email: "" };

// The admin's college (later: from the College record)
export const INITIAL_COLLEGE = {
  name: "",
  code: "",
  domain: "",
  status: "",
  address: { line1: "", line2: "", city: "", state: "", pincode: "", country: "" },
};

export const INITIAL_USERS = [];
export const INITIAL_POSTS = [];
export const INITIAL_REPORTS = [];
export const INITIAL_LOGS = [];

export const REPORT_REASONS = ["Spam", "Harassment", "Inappropriate content", "Misinformation", "Other"];

export const LOG_ACTIONS = [
  "Removed post",
  "Dismissed report",
  "Blocked user",
  "Unblocked user",
  "Removed user",
  "Updated college address",
];
