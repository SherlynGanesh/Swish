
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";

import {
  Post,
  addPost,
  getAllPosts,
  deletePost,
  getPostCount,
  getTrendingHashtags,
} from "../models/postModel.js";

import { Comment } from "../models/commentModel.js";
import { Like } from "../models/likeModel.js";
import { getFollowCounts } from "../models/followModel.js";
import { SavedPost } from "../models/savedPostModel.js";
import { Report } from "../models/reportModel.js";

// Upload image buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "swish/posts" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    stream.end(buffer);
  });
};

// Create a new post

const createPost = async (req, res) => {
  try {
    const userId = req.user.id;
    const caption = req.body.caption || "";
    const postType = req.body.postType || "home";
    const files = req.files || [];

    if (!caption.trim()) {
      return res.status(400).json({ message: "Please enter a caption" });
    }

    if (!["home", "club"].includes(postType)) {
      return res.status(400).json({ message: "Invalid post type" });
    }

    if (files.length > 10) {
      return res.status(400).json({ message: "You can upload a maximum of 10 images" });
    }

    const uploadedImages = await Promise.all(
      files.map(async (file) => {
        const result = await uploadToCloudinary(file.buffer);

        return {
          imageUrl: result.secure_url,
          imagePublicId: result.public_id,
        };
      })
    );

    const hashtags = caption.match(/#[a-zA-Z0-9_]+/g) || [];

    const postData = {
      userId,
      imageUrl: null,
      imagePublicId: null,
      images: uploadedImages,
      caption: caption.trim(),
      hashtags: [...new Set(hashtags.map((tag) => tag.toLowerCase()))],
      postType,
    };

    const newPost = await addPost(postData);

    res.status(201).json({
      message: "Post created successfully",
      post: newPost,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Display Home feed
const getHomeFeed = async (req, res) => {
  try {
    const posts = await getAllPosts();
    res.status(200).json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete own post
const removePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findOne({ _id: postId, userId });

    if (!post) {
      return res.status(404).json({
        message: "Post not found or you cannot delete it",
      });
    }

    await deletePost(postId, userId);

    await Promise.all([
      Like.deleteMany({ postId }),
      Comment.deleteMany({ postId }),
    ]);

    // Delete all images from new multiple-image posts
    if (post.images?.length) {
        await Promise.all(
            post.images.map((image) =>
            image.imagePublicId
                ? cloudinary.uploader.destroy(image.imagePublicId)
                : Promise.resolve()
            )
        );
    }

    // Support older single-image posts
    if (post.imagePublicId) {
        await cloudinary.uploader.destroy(post.imagePublicId);
    }

    res.status(200).json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get profile counts
const getHomeProfileCounts = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const posts = await getPostCount(userId);
    const followCounts = await getFollowCounts(userId);

    res.status(200).json({
      posts,
      followers: followCounts.followers,
      following: followCounts.following,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get trending hashtags
const showTrendingHashtags = async (req, res) => {
  try {
    const hashtags = await getTrendingHashtags();
    res.status(200).json({ hashtags });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Save a post
const savePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findOne({
      _id: postId,
      postType: "home",
    });

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    await SavedPost.updateOne(
      { userId, postId },
      { $setOnInsert: { userId, postId } },
      { upsert: true }
    );

    res.status(200).json({ message: "Post saved successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Unsave a post
const unsavePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    await SavedPost.deleteOne({ userId, postId });

    res.status(200).json({ message: "Post removed from saved posts" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get logged-in user's saved posts
const getSavedPosts = async (req, res) => {
  try {
    const userId = req.user.id;

    const savedPosts = await SavedPost.find({ userId })
      .populate({
        path: "postId",
        match: { postType: "home" },
        populate: {
          path: "userId",
          select: "fullName email department programme photoUrl username",
        },
      })
      .sort({ createdAt: -1 });

    const posts = savedPosts
      .filter((saved) => saved.postId)
      .map((saved) => ({
        ...saved.postId.toObject(),
        savedAt: saved.createdAt,
      }));

    res.status(200).json({ posts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reportPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { reason } = req.body;
    const reporterId = req.user.id;

    // Validate post ID
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

    // Validate report reason
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Please provide a reason for reporting.",
      });
    }

    if (reason.trim().length > 500) {
      return res.status(400).json({
        message: "Reason cannot exceed 500 characters.",
      });
    }

    // Fetch the post and its creator
    const post = await Post.findOne({
      _id: postId,
      postType: "home",
    }).populate("userId", "college role");

    if (!post || !post.userId) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    // Prevent reporting your own post
    if (post.userId._id.toString() === reporterId.toString()) {
      return res.status(400).json({
        message: "You cannot report your own post.",
      });
    }

    // Prevent duplicate reports from the same user
    const existingReport = await Report.findOne({
      reportedBy: reporterId,
      targetType: "post",
      postId,
    });

    if (existingReport) {
      return res.status(409).json({
        message: "You have already reported this post.",
      });
    }

    // Save the report under the post creator's college
    await Report.create({
      reportedBy: reporterId,
      reportedUser: post.userId._id,
      college: post.userId.college,
      targetType: "post",
      postId,
      reason: reason.trim(),
    });

    res.status(201).json({
      message: "Post reported successfully.",
    });

  } catch (error) {
    console.error("Report post error:", error);

    res.status(500).json({
      message: "Unable to submit report.",
    });
  }
};

export const reportComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { reason } = req.body;
    const reporterId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid comment ID" });
    }

    if (!reason || !reason.trim() || reason.trim().length > 500) {
      return res.status(400).json({
        message: "Please provide a valid reason (maximum 500 characters).",
      });
    }

    const comment = await Comment.findById(commentId)
      .populate("userId", "college role");

    if (!comment || !comment.userId) {
      return res.status(404).json({ message: "Comment not found" });
    }

    const post = await Post.findById(comment.postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (comment.userId._id.toString() === reporterId.toString()) {
      return res.status(400).json({
        message: "You cannot report your own comment.",
      });
    }

    const existingReport = await Report.findOne({
      reportedBy: reporterId,
      targetType: "comment",
      commentId,
    });

    if (existingReport) {
      return res.status(409).json({
        message: "You have already reported this comment.",
      });
    }

    await Report.create({
      reportedBy: reporterId,
      reportedUser: comment.userId._id,
      college: comment.userId.college,
      targetType: "comment",
      postId: comment.postId,
      commentId,
      reason: reason.trim(),
    });

    return res.status(201).json({
      message: "Comment reported successfully.",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export {
  createPost,
  getHomeFeed,
  removePost,
  getHomeProfileCounts,
  showTrendingHashtags,
  savePost,
  unsavePost,
  getSavedPosts,
  reportPost,
};