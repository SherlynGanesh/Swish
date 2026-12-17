import { ObjectId } from "mongodb";
import {likePost,unlikePost,checkLike} from "../models/likeModel.js";
import { addNotification } from "../models/notificationModel.js";
import { getDB } from "../config/db.js";


// Like a post
const addLike = async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user.id;

        if (!ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const db = getDB();

        const post = await db.collection("posts").findOne({
            _id: new ObjectId(postId)
        });

        if (!post) {
            return res.status(404).json({
                message: "Post not found"
            });
        }

        const result = await likePost(postId, userId);

        // Send notification only for a new like
        if (result.upsertedCount > 0 &&
            post.userId.toString() !== userId) {

            await addNotification({
                senderId: new ObjectId(userId),
                receiverId: post.userId,
                postId: new ObjectId(postId),
                type: "like",
                message: "Someone liked your post"
            });
        }

        res.status(200).json({
            message: "Post liked successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Unlike a post
const removeLike = async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user.id;

        if (!ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        await unlikePost(postId, userId);

        res.status(200).json({
            message: "Post unliked successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Check whether user liked a post
const checkPostLike = async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user.id;

        if (!ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const liked = await checkLike(postId, userId);

        res.status(200).json({
            liked: Boolean(liked)
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export {addLike,removeLike,checkPostLike};
