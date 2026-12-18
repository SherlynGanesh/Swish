
import mongoose from "mongoose";
import { Post } from "./postModel.js";

const likeSchema = new mongoose.Schema(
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
  },
  { timestamps: true }
);

likeSchema.index({ postId: 1, userId: 1 }, { unique: true });

const Like =
  mongoose.models.Like || mongoose.model("Like", likeSchema);

const likePost = async (postId, userId) => {
  const result = await Like.updateOne(
    { postId, userId },
    { $setOnInsert: { postId, userId } },
    { upsert: true }
  );

  if (result.upsertedCount > 0) {
    await Post.findByIdAndUpdate(postId, {
      $inc: { likesCount: 1 },
    });
  }

  return result;
};

const unlikePost = async (postId, userId) => {
  const result = await Like.deleteOne({ postId, userId });

  if (result.deletedCount > 0) {
    await Post.findOneAndUpdate(
      { _id: postId, likesCount: { $gt: 0 } },
      { $inc: { likesCount: -1 } }
    );
  }

  return result;
};

const checkLike = async (postId, userId) => {
  return await Like.findOne({ postId, userId });
};

export { Like, likePost, unlikePost, checkLike };
