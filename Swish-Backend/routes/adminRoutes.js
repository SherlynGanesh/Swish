import express from "express";
import {
  getOverview,
  getUsers,
  updateUserStatus,
  removeUser,
  getActivityLogs,
  getCollegeDetails,
  updateCollegeAddress,
} from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// Admin dashboard overview
router.get("/overview", protect, authorizeRoles("admin"), getOverview);

// Fetch college students and faculty
router.get("/users", protect, authorizeRoles("admin"), getUsers);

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

export default router;