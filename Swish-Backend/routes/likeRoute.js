
import express from "express";
import {
    addLike,
    removeLike,
    checkPostLike
} from "../controllers/likeController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Like a post
router.post("/:postId", protect, addLike);

// Unlike a post
router.delete("/:postId", protect, removeLike);

// Check whether the user liked a post
router.get("/:postId/status", protect, checkPostLike);

export default router;
