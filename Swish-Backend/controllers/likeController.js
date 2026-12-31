
import mongoose from "mongoose";

import {
  likePost,
  unlikePost,
  checkLike,
} from "../models/likeModel.js";

import { addNotification } from "../models/notificationModel.js";
import { Post } from "../models/postModel.js";
import logUserActivity from "../utils/logUserActivity.js";

const addLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const result = await likePost(postId, userId);
    if (result.upsertedCount > 0) {
      await logUserActivity({
        userId,
        action: "LIKE_POST",
        targetId: postId,
        targetType: "post",
      });
    }

    if (
      result.upsertedCount > 0 &&
      post.userId.toString() !== userId.toString()
    ) {
      await addNotification({
        senderId: userId,
        receiverId: post.userId,
        postId,
        type: "like",
        message: "Someone liked your post",
      });
    }

    res.status(200).json({ message: "Post liked successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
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

    res.status(200).json({ message: "Post unliked successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const checkPostLike = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const liked = await checkLike(postId, userId);

    res.status(200).json({ liked: Boolean(liked) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { addLike, removeLike, checkPostLike };
