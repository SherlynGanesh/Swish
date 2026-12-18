
import express from "express";

import {
    addFollow,
    removeFollow,
    showSuggestedUsers,
    showFollowCounts
} from "../controllers/followController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Follow a user
router.post("/:userId", protect, addFollow);

// Unfollow a user
router.delete("/:userId", protect, removeFollow);

// Get suggested users
router.get("/suggested/users", protect, showSuggestedUsers);

// Get followers and following counts
router.get("/counts/:userId", protect, showFollowCounts);

export default router;
