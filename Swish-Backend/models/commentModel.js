
import mongoose from "mongoose";
import { Post } from "./postModel.js";

const commentSchema = new mongoose.Schema(
  {
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

const Comment =
  mongoose.models.Comment || mongoose.model("Comment", commentSchema);

// Add a comment
const addComment = async (commentData) => {
  const comment = await Comment.create(commentData);

  await Post.findByIdAndUpdate(comment.postId, {
    $inc: { commentsCount: 1 },
  });

  return comment;
};

// Get all comments of a post
const getComments = async (postId) => {
  return await Comment.find({ postId })
    .populate("userId", "fullName email username photoUrl")
    .sort({ createdAt: -1 });
};

// Delete own comment
const deleteComment = async (commentId, userId) => {
  const comment = await Comment.findOneAndDelete({
    _id: commentId,
    userId,
  });

  if (!comment) {
    return null;
  }

  await Post.findOneAndUpdate(
    {
      _id: comment.postId,
      commentsCount: { $gt: 0 },
    },
    { $inc: { commentsCount: -1 } }
  );

  return comment;
};

export { Comment, addComment, getComments, deleteComment };
