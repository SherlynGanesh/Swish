
import mongoose from "mongoose";

import {
  followUser,
  unfollowUser,
  getSuggestedUsers,
  getFollowCounts,
} from "../models/followModel.js";

import { addNotification } from "../models/notificationModel.js";
import User from "../models/User.js";

const addFollow = async (req, res) => {
  try {
    const userId = req.user.id;
    const followingId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(followingId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (userId.toString() === followingId.toString()) {
      return res.status(400).json({
        message: "You cannot follow yourself",
      });
    }

    const user = await User.findById(followingId);

    if (!user || user.status !== "active" || !user.isVerified) {
      return res.status(404).json({ message: "User not found" });
    }

    const result = await followUser(userId, followingId);

    if (result.upsertedCount > 0) {
      const follower = await User.findById(userId).select("fullName");

      await addNotification({
        senderId: userId,
        receiverId: followingId,
        type: "follow",
        message: `${follower?.fullName || "A user"} started following you`,
      });
    }

    res.status(200).json({ message: "User followed successfully" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const removeFollow = async (req, res) => {
  try {
    const userId = req.user.id;
    const followingId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(followingId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const result = await unfollowUser(userId, followingId);

    res.status(200).json({
      message:
        result.deletedCount > 0
          ? "User unfollowed successfully"
          : "You are not following this user",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const showSuggestedUsers = async (req, res) => {
  try {
    const users = await getSuggestedUsers(req.user.id);

    res.status(200).json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const showFollowCounts = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const counts = await getFollowCounts(userId);

    res.status(200).json({
      followers: counts.followers,
      following: counts.following,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export {
  addFollow,
  removeFollow,
  showSuggestedUsers,
  showFollowCounts,
};
