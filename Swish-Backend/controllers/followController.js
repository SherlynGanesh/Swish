import { ObjectId } from "mongodb";
import {followUser,unfollowUser,getSuggestedUsers,getFollowCounts} from "../models/followModel.js";
import { addNotification } from "../models/notificationModel.js";
import { getDB } from "../config/db.js";


// Follow a user
const addFollow = async (req, res) => {
    try {
        const userId = req.user.id;
        const followingId = req.params.userId;

        if (!ObjectId.isValid(followingId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (userId === followingId) {
            return res.status(400).json({
                message: "You cannot follow yourself"
            });
        }

        const db = getDB();

        const user = await db.collection("users").findOne({
            _id: new ObjectId(followingId)
        });

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const result = await followUser(userId, followingId);

        if (result.upsertedCount > 0) {
            await addNotification({
                senderId: new ObjectId(userId),
                receiverId: new ObjectId(followingId),
                type: "follow",
                message: "Someone started following you"
            });
        }

        res.status(200).json({
            message: "User followed successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Unfollow a user
const removeFollow = async (req, res) => {
    try {
        const userId = req.user.id;
        const followingId = req.params.userId;

        if (!ObjectId.isValid(followingId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const result = await unfollowUser(userId, followingId);

        res.status(200).json({
            message: result.deletedCount > 0
                ? "User unfollowed successfully"
                : "You are not following this user"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get suggested users
const showSuggestedUsers = async (req, res) => {
    try {
        const userId = req.user.id;

        const users = await getSuggestedUsers(userId);

        res.status(200).json({
            users
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get followers and following counts
const showFollowCounts = async (req, res) => {
    try {
        const userId = req.params.userId;

        if (!ObjectId.isValid(userId)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const counts = await getFollowCounts(userId);

        res.status(200).json({
            followers: counts.followers,
            following: counts.following
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


export {addFollow,removeFollow,showSuggestedUsers,showFollowCounts};
