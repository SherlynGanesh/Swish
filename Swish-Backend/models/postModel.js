
import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    imageUrl: {
        type: String,
        default: null,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
    images: {
        type: [
                {
                    imageUrl: {
                        type: String,
                        required: true,
                    },
                    imagePublicId: {
                        type: String,
                        default: null,
                    },
                },
            ],
            default: [],
    },
    documents: { type: [{ fileName: { type: String, required: true }, fileUrl: { type: String, required: true }, publicId: { type: String, default: null } }], default: [] },
    caption: {
      type: String,
      required: true,
      trim: true,
    },
    editedAt: {
      type: Date,
      default: null,
    },
    hashtags: {
      type: [String],
      default: [],
    },
    postType: {
      type: String,
      enum: ["home", "club"],
      default: "home",
    },
    likesCount: {
      type: Number,
      default: 0,
    },
    commentsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const Post = mongoose.models.Post || mongoose.model("Post", postSchema);

const addPost = async (postData) => {
  return await Post.create(postData);
};

const getAllPosts = async () => {
  return await Post.find({
    postType: "home",
  })
    .populate({
      path: "userId",
      select: "fullName email role college department designation programme photoUrl username",
      populate: {
        path: "college",
        select: "name",
      },
    })
    .sort({ createdAt: -1 });
};

const deletePost = async (postId, userId) => {
  return await Post.deleteOne({ _id: postId, userId });
};

const getPostCount = async (userId) => {
  return await Post.countDocuments({ userId });
};

const getTrendingHashtags = async () => {
  return await Post.aggregate([
    { $unwind: "$hashtags" },
    {
      $group: {
        _id: { $toLower: "$hashtags" },
        totalPosts: { $sum: 1 },
      },
    },
    { $sort: { totalPosts: -1 } },
    { $limit: 10 },
    {
      $project: {
        _id: 0,
        hashtag: "$_id",
        totalPosts: 1,
      },
    },
  ]);
};

export {
  Post,
  addPost,
  getAllPosts,
  deletePost,
  getPostCount,
  getTrendingHashtags,
};
