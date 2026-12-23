
import express from "express";

import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import {
  uploadProfilePhoto,
  changePassword,
  updateProfileVisibility,
  blockUser,
  unblockUser,
  getNotificationSettings,
  updateNotificationSettings,
  getPrivacySettings,
  updatePrivacySettings,
  getSecuritySettings,
  updateSecuritySettings,
  getHomeProfileCard,
  getMyData,
  deactivateAccount,
  getBlockedUsers,
  getPublicProfile, // ADD THIS
} from "../controllers/profileController.js";

// Initialize router
const router = express.Router();

// Profile photo upload
router.post(
  "/photo",
  protect,
  upload.single("photo"),
  uploadProfilePhoto
);

// Change password
router.patch(
  "/change-password",
  protect,
  changePassword
);

// Update profile visibility
router.patch(
  "/visibility",
  protect,
  updateProfileVisibility
);

// Block a user
router.post(
  "/block",
  protect,
  blockUser
);

// Unblock a user
router.post(
  "/unblock",
  protect,
  unblockUser
);

// Get blocked users
router.get(
  "/blocked-users",
  protect,
  getBlockedUsers
);

// Get notification settings
router.get(
  "/notifications",
  protect,
  getNotificationSettings
);

// Update notification settings
router.patch(
  "/notifications",
  protect,
  updateNotificationSettings
);

// Get privacy settings
router.get(
  "/privacy",
  protect,
  getPrivacySettings
);

// Update privacy settings
router.patch(
  "/privacy",
  protect,
  updatePrivacySettings
);

// Get security settings
router.get(
  "/security",
  protect,
  getSecuritySettings
);

// Update security settings
router.patch(
  "/security",
  protect,
  updateSecuritySettings
);

// Get home profile card
router.get(
  "/home-card",
  protect,
  getHomeProfileCard
);

// Get my data
router.get(
  "/my-data",
  protect,
  getMyData
);

// Deactivate account
router.patch(
  "/deactivate",
  protect,
  deactivateAccount
);

// View another student's profile
router.get(
  "/users/:userId",
  protect,
  getPublicProfile
);

// Get another user's public profile
router.get(
  "/public/:userId",
  protect,
  getPublicProfile
);

export default router;
