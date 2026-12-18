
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

export {
  createPost,
  getHomeFeed,
  removePost,
  getHomeProfileCounts,
  showTrendingHashtags,
};
