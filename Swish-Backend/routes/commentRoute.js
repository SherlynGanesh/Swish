
import express from "express";

import {
    createComment,
    showComments,
    removeComment
} from "../controllers/commentController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Add a comment to a post
router.post("/:postId", protect, createComment);

// Display comments of a post
router.get("/:postId", protect, showComments);

// Delete your own comment
router.delete("/:commentId", protect, removeComment);

export default router;
