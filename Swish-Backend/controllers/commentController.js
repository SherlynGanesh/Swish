import { ObjectId } from "mongodb";
import {addComment,getComments,deleteComment} from "../models/commentModel.js";
import { addNotification } from "../models/notificationModel.js";
import { getDB } from "../config/db.js";


// Add a comment
const createComment = async (req, res) => {
    try {
        const postId = req.params.postId;
        const userId = req.user.id;
        const text = req.body.text;

        if (!ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        if (!text || !text.trim()) {
            return res.status(400).json({
                message: "Please enter a comment"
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

        const commentData = {
            postId: new ObjectId(postId),
            userId: new ObjectId(userId),
            text: text.trim(),
            createdAt: new Date()
        };

        const comment = await addComment(commentData);

        // Notify post owner
        if (post.userId.toString() !== userId) {
            await addNotification({
                senderId: new ObjectId(userId),
                receiverId: post.userId,
                postId: new ObjectId(postId),
                commentId: comment._id,
                type: "comment",
                message: "Someone commented on your post"
            });
        }

        res.status(201).json({
            message: "Comment added successfully",
            comment
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Display comments of a post
const showComments = async (req, res) => {
    try {
        const postId = req.params.postId;

        if (!ObjectId.isValid(postId)) {
            return res.status(400).json({
                message: "Invalid post ID"
            });
        }

        const comments = await getComments(postId);

        res.status(200).json({
            comments
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Delete own comment
const removeComment = async (req, res) => {
    try {
        const commentId = req.params.commentId;
        const userId = req.user.id;

        if (!ObjectId.isValid(commentId)) {
            return res.status(400).json({
                message: "Invalid comment ID"
            });
        }

        const result = await deleteComment(commentId, userId);

        if (!result) {
            return res.status(404).json({
                message: "Comment not found or you cannot delete it"
            });
        }

        res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


export {createComment,showComments,removeComment};
