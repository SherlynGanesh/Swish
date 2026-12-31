
import mongoose from "mongoose";

import {
  addComment,
  getComments,
  deleteComment,
} from "../models/commentModel.js";

import { addNotification } from "../models/notificationModel.js";
import { Post } from "../models/postModel.js";
import logUserActivity from "../utils/logUserActivity.js";

// Add a comment
const createComment = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user.id;
    const text = req.body.text;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Please enter a comment" });
    }

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const comment = await addComment({
      postId,
      userId,
      text: text.trim(),
    });

    await logUserActivity({
    userId,
    action: "ADD_COMMENT",
    targetId: comment._id,
    targetType: "comment",
    details: comment.text,
  });

    // Notify post owner
    if (post.userId.toString() !== userId.toString()) {
      await addNotification({
        senderId: userId,
        receiverId: post.userId,
        postId,
        commentId: comment._id,
        type: "comment",
        message: "Someone commented on your post",
      });
    }

    res.status(201).json({
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Display comments of a post
const showComments = async (req, res) => {
  try {
    const postId = req.params.postId;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const comments = await getComments(postId);

    res.status(200).json({ comments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete own comment
const removeComment = async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const userId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({ message: "Invalid comment ID" });
    }

    const result = await deleteComment(commentId, userId);

    if (!result) {
      return res.status(404).json({
        message: "Comment not found or you cannot delete it",
      });
    }

    await logUserActivity({
    userId,
    action: "DELETE_COMMENT",
    targetId: commentId,
    targetType: "comment",
    details: comment.text,
  });

    res.status(200).json({
      message: "Comment deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export { createComment, showComments, removeComment };
