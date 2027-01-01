
import mongoose from "mongoose";
import {
  followUser,
  unfollowUser,
  getSuggestedUsers,
  getFollowCounts,
} from "../models/followModel.js";
import { addNotification } from "../models/notificationModel.js";
import User from "../models/User.js";
import { Follow } from "../models/followModel.js";
import logUserActivity from "../utils/logUserActivity.js";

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
      await logUserActivity({
        userId,
        action: "FOLLOW_USER",
          targetId: followingId,
        targetType: "user",
      });
    }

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
    const userId = req.user._id || req.user.id;
    const followingId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(followingId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const result = await unfollowUser(userId, followingId);

    if (result.deletedCount > 0) {
      await logUserActivity({
        userId,
        action: "UNFOLLOW_USER",
        targetId: followingId,
        targetType: "user",
      });

      // Get the name of the person who unfollowed
      const user = await User.findById(userId).select("fullName");

      // Notify the person who was unfollowed
      await addNotification({
        senderId: userId,
        receiverId: followingId,
        type: "unfollow",
        message: `${user?.fullName || "A user"} unfollowed you`,
      });
    }

    res.status(200).json({
      message:
        result.deletedCount > 0
          ? "User unfollowed successfully"
          : "You are not following this user",
    });

  } catch (error) {
    console.error("Unfollow error:", error);

    res.status(500).json({
      message: error.message,
    });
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


const showFollowers = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const followers = await Follow.find({
      followingId: userId,
    })
      .populate(
        "userId",
        "fullName username photoUrl department programme year"
      );

    res.status(200).json({
      followers: followers
        .map((item) => item.userId)
        .filter(Boolean),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


const showFollowing = async (req, res) => {
  try {
    const userId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const following = await Follow.find({
      userId: userId,
    })
      .populate(
        "followingId",
        "fullName username photoUrl department programme year"
      );

    res.status(200).json({
      following: following
        .map((item) => item.followingId)
        .filter(Boolean),
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};


const showFollowStatus = async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const targetUserId = req.params.userId;

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (currentUserId.toString() === targetUserId.toString()) {
      return res.status(200).json({
        isFollowing: false,
        followsYou: false,
        isOwnProfile: true,
      });
    }

    const [isFollowing, followsYou] = await Promise.all([
      Follow.exists({
        userId: currentUserId,
        followingId: targetUserId,
      }),
      Follow.exists({
        userId: targetUserId,
        followingId: currentUserId,
      }),
    ]);

    return res.status(200).json({
      isFollowing: Boolean(isFollowing),
      followsYou: Boolean(followsYou),
      isOwnProfile: false,
    });

  } catch (error) {
    console.error("Follow status error:", error);

    return res.status(500).json({
      message: "Unable to check follow status",
    });
  }
};


export {
  addFollow,
  removeFollow,
  showSuggestedUsers,
  showFollowCounts,
  showFollowers,
  showFollowing,
  showFollowStatus,
};