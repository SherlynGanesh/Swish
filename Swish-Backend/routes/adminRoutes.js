import express from "express";
import {
  getOverview,
  getUsers,
  getUserDetails,
  updateUserStatus,
  removeUser,
  getActivityLogs,
  getCollegeDetails,
  updateCollegeAddress,
  getReports,
  updateReportStatus,
  removeReportedPost,
  removeReportedComment,
  getCollegePosts,
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin dashboard overview
router.get("/overview", protect, authorizeRoles("admin"), getOverview);

// Fetch college students and faculty
router.get("/users", protect, authorizeRoles("admin"), getUsers);

// Fetch a user's posts and, for club accounts, all club events and posts
router.get("/users/:id/details", protect, authorizeRoles("admin"), getUserDetails);

// Block or unblock a user
router.patch(
  "/users/:id/status",
  protect,
  authorizeRoles("admin"),
  updateUserStatus
);

// Remove a user (soft delete)
router.delete(
  "/users/:id",
  protect,
  authorizeRoles("admin"),
  removeUser
);

// Fetch admin activity logs
router.get(
  "/activity-logs",
  protect,
  authorizeRoles("admin"),
  getActivityLogs
);

// Fetch college details
router.get(
  "/college",
  protect,
  authorizeRoles("admin"),
  getCollegeDetails
);

// Update college address
router.patch(
  "/college/address",
  protect,
  authorizeRoles("admin"),
  updateCollegeAddress
);

// Fetch reports for the college
router.get(
  "/reports",
  protect,
  authorizeRoles("admin"),
  getReports
);

// Update report status (e.g., resolved, dismissed)
router.patch(
  "/reports/:id/status",
  protect,
  authorizeRoles("admin"),
  updateReportStatus
);

// Remove a reported post
router.delete(
  "/posts/:postId",
  protect,
  authorizeRoles("admin"),
  removeReportedPost
);

// Remove a reported comment
router.delete(
  "/comments/:commentId",
  protect,
  authorizeRoles("admin"),
  removeReportedComment
);

// Fetch all posts for the college (for admin view)
router.get(
  "/posts",
  protect,
  authorizeRoles("admin"),
  getCollegePosts
);

export default router;