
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
import logUserActivity from "../utils/logUserActivity.js";


// Upload image buffer to Cloudinary
const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    if (!buffer || !Buffer.isBuffer(buffer)) {
      return reject(new Error("Invalid image buffer."));
    }

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "swish/posts",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        if (!result || !result.secure_url) {
          return reject(new Error("Cloudinary did not return an image URL."));
        }

        resolve(result);
      }
    );

    stream.on("error", reject);
    stream.end(buffer);
  });
};

// Create a new post
const uploadDocumentToCloudinary = (buffer, fileName) => new Promise((resolve, reject) => {
  const safeName = String(fileName || "document").replace(/[^a-zA-Z0-9._-]/g, "-");
  const publicId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  try {
    const stream = cloudinary.uploader.upload_stream({ folder: "swish/posts/documents", public_id: publicId, resource_type: "raw", overwrite: false }, (error, result) => {
      if (error) return reject(error);
      if (!result?.secure_url) return reject(new Error("Cloudinary did not return a document URL."));
      resolve(result);
    });
    stream.end(buffer);
  } catch (error) { reject(error); }
});

const createPost = async (req, res) => {
  const uploadedImages = [];
  const uploadedDocuments = [];

  try {
    const userId = req.user.id;
    const caption = req.body.caption || "";
    const postType = req.body.postType || "home";
    const files = req.files?.images || [];
    const documentFiles = req.files?.documents || [];

    // Validate caption
    if (!caption.trim()) {
      return res.status(400).json({
        message: "Please enter a caption.",
      });
    }

    // Validate post type
    if (!["home", "club"].includes(postType)) {
      return res.status(400).json({
        message: "Invalid post type.",
      });
    }

    // Validate number of images
    if (files.length > 10) {
      return res.status(400).json({
        message: "You can upload a maximum of 10 images.",
      });
    }

    if (documentFiles.length > 5) return res.status(400).json({ message: "You can upload a maximum of 5 documents." });

    // Upload images to Cloudinary one by one
    for (const file of files) {
      if (!file.buffer || !Buffer.isBuffer(file.buffer)) {
        throw new Error("Image file is missing or invalid.");
      }

      const result = await uploadToCloudinary(file.buffer);

      uploadedImages.push({
        imageUrl: result.secure_url,
        imagePublicId: result.public_id,
      });
    }

    for (const file of documentFiles) {
      if (!["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.mimetype)) throw new Error("Only PDF, DOC and DOCX documents are supported.");
      const result = await uploadDocumentToCloudinary(file.buffer, file.originalname);
      uploadedDocuments.push({ fileName: file.originalname, fileUrl: result.secure_url, publicId: result.public_id });
    }

    // Extract hashtags
    const hashtags = caption.match(/#[a-zA-Z0-9_]+/g) || [];

    // Prepare post data
    const postData = {
      userId,
      imageUrl: null,
      imagePublicId: null,
      images: uploadedImages,
      documents: uploadedDocuments,
      caption: caption.trim(),
      hashtags: [...new Set(hashtags.map((tag) => tag.toLowerCase()))],
      postType,
    };

    // Save post in MongoDB
    const newPost = await addPost(postData);
    await logUserActivity({
      userId,
      action: "CREATE_POST",
      targetId: newPost._id,
      targetType: "post",
    });

    return res.status(201).json({
      message: "Post created successfully.",
      post: newPost,
    });

  } catch (error) {
    console.error("CREATE POST ERROR:", {
      message: error.message,
      http_code: error.http_code,
      name: error.name,
      error: error.error,
    });

    // Remove uploaded documents if post creation fails
    if (uploadedDocuments.length > 0) {
      await Promise.all(uploadedDocuments.map((document) => document.publicId ? cloudinary.uploader.destroy(document.publicId, { resource_type: "raw" }) : Promise.resolve()));
    }

    // Remove uploaded images if post creation fails
    if (uploadedImages.length > 0) {
      try {
        await Promise.all(
          uploadedImages.map((image) =>
            cloudinary.uploader.destroy(image.imagePublicId, { resource_type: "image" })
          )
        );
      } catch (cleanupError) {
        console.error(
          "CLOUDINARY CLEANUP ERROR:",
          cleanupError.message
        );
      }
    }

    return res.status(500).json({
      message: error.message || "Failed to create post.",
    });
  }
};

// Get a single post for Your Activity
const getPostById = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

    const post = await Post.findOne({
      _id: postId,
      postType: "home",
    }).populate({
        path: "userId",
        select: "fullName email role college department designation programme photoUrl username",
        populate: {
          path: "college",
          select: "name",
        },
      });

    if (!post || !post.userId) {
      return res.status(404).json({
        message: "This post is no longer available.",
      });
    }

    return res.status(200).json({ post });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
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

// Edit own post caption
const updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;
    const caption = req.body?.caption;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    if (typeof caption !== "string" || !caption.trim()) {
      return res.status(400).json({
        message: "Please enter a caption.",
      });
    }

    const hashtags =
      caption.match(/#[a-zA-Z0-9_]+/g) || [];

    const post = await Post.findOneAndUpdate(
      { _id: postId, userId },
      {
        $set: {
          caption: caption.trim(),
          hashtags: [
            ...new Set(
              hashtags.map((tag) => tag.toLowerCase())
            ),
          ],
          editedAt: new Date(),
        },
      },
      { new: true, runValidators: true }
    );

    if (!post) {
      return res.status(404).json({
        message: "Post not found or you cannot edit it.",
      });
    }

    await logUserActivity({
      userId,
      action: "EDIT_POST",
      targetId: post._id,
      targetType: "post",
    });
    return res.status(200).json({
      message: "Post updated successfully.",
      post,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// Delete own post
const removePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findOne({ _id: postId, userId });

    if (!post) {
      return res.status(404).json({
        message: "Post not found or you cannot delete it",
      });
    }

    await deletePost(postId, userId);
    await logUserActivity({
      userId,
      action: "DELETE_POST",
      targetId: postId,
      targetType: "post",
    });

    await Promise.all([
      Like.deleteMany({ postId }),
      Comment.deleteMany({ postId }),
    ]);

    // Delete multiple images from Cloudinary
    if (post.images?.length) {
      await Promise.all(
        post.images.map((image) =>
          image.imagePublicId
            ? cloudinary.uploader.destroy(image.imagePublicId, { resource_type: "image" })
            : Promise.resolve()
        )
      );
    }

    if (post.documents?.length) {
      await Promise.all(post.documents.map((document) => document.publicId ? cloudinary.uploader.destroy(document.publicId, { resource_type: "raw" }) : Promise.resolve()));
    }

    // Support older single-image posts
    if (post.imagePublicId) {
      await cloudinary.uploader.destroy(post.imagePublicId);
    }

    res.status(200).json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("DELETE POST ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Get profile counts
const getHomeProfileCounts = async (req, res) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const posts = await getPostCount(userId);
    const followCounts = await getFollowCounts(userId);

    res.status(200).json({
      posts,
      followers: followCounts.followers,
      following: followCounts.following,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get trending hashtags
const showTrendingHashtags = async (req, res) => {
  try {
    const hashtags = await getTrendingHashtags();

    res.status(200).json({ hashtags });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Save a post
const savePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findOne({
      _id: postId,
      postType: "home",
    });

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const result = await SavedPost.updateOne(
      { userId, postId },
      { $setOnInsert: { userId, postId } },
      { upsert: true }
    );

    if (result.upsertedCount > 0) {
      await logUserActivity({
        userId,
        action: "SAVE_POST",
        targetId: postId,
        targetType: "post",
      });
    }
    res.status(200).json({
      message: "Post saved successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Unsave a post
const unsavePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const result = await SavedPost.deleteOne({ userId, postId });

    if (result.deletedCount > 0) {
      await logUserActivity({
        userId,
        action: "UNSAVE_POST",
        targetId: postId,
        targetType: "post",
      });
    }

    res.status(200).json({
      message: "Post removed from saved posts",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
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
          select: "fullName email role college department designation programme photoUrl username",
          populate: {
            path: "college",
            select: "name",
          },
        },
      })
      .sort({ createdAt: -1 });

    const posts = savedPosts
      .filter((saved) => saved.postId && saved.postId.userId)
      .map((saved) => {
        const post = saved.postId.toObject();

        return {
          ...post,
          savedAt: saved.createdAt,
          images: (post.images || [])
            .map((image) => ({
              imageUrl:
                typeof image === "string"
                  ? image
                  : image?.imageUrl || image?.url || image?.secure_url || "",
              imagePublicId:
                typeof image === "object"
                  ? image.imagePublicId || image.public_id || null
                  : null,
            }))
            .filter((image) => image.imageUrl),
        };
      });

    return res.status(200).json({
      success: true,
      posts,
    });
  } catch (error) {
    console.error("GET SAVED POSTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to fetch saved posts.",
    });
  }
};

// Report a post
const reportPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { reason } = req.body;
    const reporterId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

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

    // Prevent duplicate reports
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

    await Report.create({
      reportedBy: reporterId,
      reportedUser: post.userId._id,
      college: post.userId.college,
      targetType: "post",
      postId,
      reason: reason.trim(),
    });

    await logUserActivity({
      userId: reporterId,
      action: "REPORT_POST",
      targetId: postId,
      targetType: "post",
    });
    res.status(201).json({
      message: "Post reported successfully.",
    });
  } catch (error) {
    console.error("REPORT POST ERROR:", error);

    res.status(500).json({
      message: "Unable to submit report.",
    });
  }
};

// Report a comment
const reportComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { reason } = req.body;
    const reporterId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({
        message: "Invalid comment ID",
      });
    }

    if (!reason || !reason.trim() || reason.trim().length > 500) {
      return res.status(400).json({
        message: "Please provide a valid reason (maximum 500 characters).",
      });
    }

    const comment = await Comment.findById(commentId)
      .populate("userId", "college role");

    if (!comment || !comment.userId) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    const post = await Post.findById(comment.postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    // Prevent reporting your own comment
    if (comment.userId._id.toString() === reporterId.toString()) {
      return res.status(400).json({
        message: "You cannot report your own comment.",
      });
    }

    // Prevent duplicate reports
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
    await logUserActivity({
      userId: reporterId,
      action: "REPORT_COMMENT",
      targetId: commentId,
      targetType: "comment",
      details: comment.text,
    });
    return res.status(201).json({
      message: "Comment reported successfully.",
    });
  } catch (error) {
    console.error("REPORT COMMENT ERROR:", error);

    return res.status(500).json({
      message: error.message || "Unable to submit comment report.",
    });
  }
};

// Export all controller functions
export {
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
};
