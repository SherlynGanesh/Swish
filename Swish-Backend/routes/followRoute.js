import express from "express";

import {
  addFollow,
  removeFollow,
  showSuggestedUsers,
  showFollowCounts,
  showFollowers,
  showFollowing,
  showFollowStatus,
} from "../controllers/followController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Get suggested students
router.get("/suggested/users", protect, showSuggestedUsers);

// Check whether the logged-in user follows another student
router.get("/status/:userId", protect, showFollowStatus);

// Get followers and following counts
router.get("/counts/:userId", protect, showFollowCounts);

// Get followers list
router.get("/:userId/followers", protect, showFollowers);

// Get following list
router.get("/:userId/following", protect, showFollowing);

// Follow a student
router.post("/:userId", protect, addFollow);

// Unfollow a student
router.delete("/:userId", protect, removeFollow);

export default router;
