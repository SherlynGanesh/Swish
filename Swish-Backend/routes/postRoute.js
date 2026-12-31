import express from "express";

import {
    createPost,
    getHomeFeed,
    getPostById,
    removePost,
    updatePost,
    getHomeProfileCounts,
    showTrendingHashtags,
    savePost,
    unsavePost,
    getSavedPosts,
    reportPost,
    reportComment,
} from "../controllers/postController.js";
import protect from "../middleware/authMiddleware.js";

import upload from "../middleware/postUploadMiddleware.js";

const router = express.Router();

// Create a new post with an image
router.post("/create", protect, upload, createPost);

// Get all posts for Home feed
router.get("/feed", protect, getHomeFeed);

// Delete your own post
router.delete("/:postId", protect, removePost);

// Edit your own post caption
router.patch("/:postId", protect, updatePost);

// Get profile post, followers and following counts
router.get("/profile-counts/:userId", protect, getHomeProfileCounts);

// Get trending hashtags
router.get("/trending", protect, showTrendingHashtags);

// Save a post
router.post("/:postId/save", protect, savePost);

// Unsave a post
router.delete("/:postId/save", protect, unsavePost);

// Get saved posts
router.get("/saved", protect, getSavedPosts);

// Report a post
router.post("/:postId/report", protect, reportPost);

// Report a comment
router.post("/comments/:commentId/report", protect, reportComment);

router.get("/:postId", protect, getPostById);

export default router;
