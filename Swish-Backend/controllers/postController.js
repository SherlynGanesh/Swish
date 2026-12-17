
import { ObjectId } from "mongodb";
import {addPost,getAllPosts,deletePost,getPostCount,getTrendingHashtags} from "../models/postModel.js";
import { getFollowCounts } from "../models/followModel.js";
import { getDB } from "../config/db.js";


// Create a new post
const createPost = async (req, res) => {
    try {
        const userId = req.user.id;
        const caption = req.body.caption || "";
        const postType = req.body.postType || "home";
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload an image"
            });
        }
        if (!caption.trim()) {
            return res.status(400).json({
                message: "Please enter a caption"
            });
        }
        if (!["home", "club"].includes(postType)) {
            return res.status(400).json({
                message: "Invalid post type"
            });
        }
        const hashtags = caption.match(/#[a-zA-Z0-9_]+/g) || [];
        const postData = {
            userId: new ObjectId(userId),
            imageUrl: req.file.path,
            caption: caption.trim(),
            hashtags: [...new Set(hashtags.map(tag => tag.toLowerCase()))],
            postType: postType,
            likesCount: 0,
            commentsCount: 0,
            createdAt: new Date()
        };
        const newPost = await addPost(postData);

        res.status(201).json({
            message: "Post created successfully",
            post: newPost
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Display Home feed
const getHomeFeed = async (req, res) => {
    try {
        const posts = await getAllPosts();

        res.status(200).json({
            posts
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Delete own post
const removePost = async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user.id;

        if (!ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const result = await deletePost(postId, userId);

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Post not found or you cannot delete it"
            });
        }

        const db = getDB();

        await db.collection("likes").deleteMany({
            postId: new ObjectId(postId)
        });

        await db.collection("comments").deleteMany({
            postId: new ObjectId(postId)
        });

        res.status(200).json({
            message: "Post deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get profile counts
const getHomeProfileCounts = async (req, res) => {
    try {
        const userId = req.params.userId;

        if (!ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const posts = await getPostCount(userId);
        const followCounts = await getFollowCounts(userId);

        res.status(200).json({
            posts,
            followers: followCounts.followers,
            following: followCounts.following
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get trending hashtags
const showTrendingHashtags = async (req, res) => {
    try {
        const hashtags = await getTrendingHashtags();

        res.status(200).json({
            hashtags
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


export {createPost,getHomeFeed,removePost,getHomeProfileCounts,showTrendingHashtags};
