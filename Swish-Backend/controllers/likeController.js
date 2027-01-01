
import mongoose from "mongoose";

import {
  likePost,
  unlikePost,
  checkLike,
} from "../models/likeModel.js";

import { addNotification } from "../models/notificationModel.js";
import { Post } from "../models/postModel.js";
import User from "../models/User.js";
import logUserActivity from "../utils/logUserActivity.js";

// Like a post
const addLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user._id || req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const result = await likePost(postId, userId);

    if (result.upsertedCount > 0) {

      // Record like activity
      await logUserActivity({
        userId,
        action: "LIKE_POST",
        targetId: postId,
        targetType: "post",
      });

      // Do not notify users about their own posts
      if (post.userId.toString() !== userId.toString()) {

        // Get the name of the person who liked the post
        const user = await User.findById(userId).select("fullName");

        // Create notification
        await addNotification({
          senderId: userId,
          receiverId: post.userId,
          postId,
          type: "like",
          message: `${user?.fullName || "A user"} liked your post`,
        });
      }
    }

    res.status(200).json({
      message: "Post liked successfully",
    });

  } catch (error) {
    console.error("Like post error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Unlike a post
const removeLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user._id || req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const result = await unlikePost(postId, userId);

    if (result.deletedCount > 0) {
      await logUserActivity({
        userId,
        action: "UNLIKE_POST",
        targetId: postId,
        targetType: "post",
      });
    }

    res.status(200).json({
      message: "Post unliked successfully",
    });

  } catch (error) {
    console.error("Unlike post error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// Check whether user liked a post
const checkPostLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user._id || req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID",
      });
    }

    const liked = await checkLike(postId, userId);

    res.status(200).json({
      liked: Boolean(liked),
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export {
  addLike,
  removeLike,
  checkPostLike,
};
