import express from "express";

import {
    createPost,
    getHomeFeed,
    removePost,
    getHomeProfileCounts,
    showTrendingHashtags
} from "../controllers/postController.js";
import protect from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Create a new post with an image
router.post("/create", protect, upload.array("images", 10), createPost);

// Get all posts for Home feed
router.get("/feed", protect, getHomeFeed);

// Delete your own post
router.delete("/:postId", protect, removePost);

// Get profile post, followers and following counts
router.get("/profile-counts/:userId", protect, getHomeProfileCounts);

// Get trending hashtags
router.get("/trending", protect, showTrendingHashtags);

export default router;
