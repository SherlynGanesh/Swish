import cloudinary from "../config/cloudinary.js";
import mongoose from "mongoose";
import User from "../models/User.js";
import { Post } from "../models/postModel.js";
import { Follow, getFollowCounts } from "../models/followModel.js";
import Club from "../models/Club.js";
// Upload or replace the logged-in user's profile photo
export const uploadProfilePhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "Please select a profile photo.",
      });
    }

    // Upload original image without cropping or resizing
    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "swish/profile-photos",
          resource_type: "image",
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(req.file.buffer);
    });

    const oldPhotoPublicId = req.user.photoPublicId;

    req.user.photoUrl = result.secure_url;
    req.user.photoPublicId = result.public_id;

    await req.user.save();

    // Delete previous image after successfully saving the new one
    if (oldPhotoPublicId) {
      try {
        await cloudinary.uploader.destroy(oldPhotoPublicId);
      } catch (deleteError) {
        console.error("Old profile photo cleanup failed:", deleteError);
      }
    }

    return res.status(200).json({
      message: "Profile photo updated successfully.",
      photoUrl: req.user.photoUrl,
      user: {
        id: req.user._id,
        fullName: req.user.fullName,
        username: req.user.username,
        photoUrl: req.user.photoUrl,
      },
    });
  } catch (error) {
    console.error("Profile photo upload error:", error);

    return res.status(500).json({
      message: "Unable to upload profile photo.",
    });
  }
};


// Change password
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body || {};

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        message: "Please fill in all password fields.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "New password and confirm password do not match.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must be at least 8 characters long.",
      });
    }

    const user = await User.findById(req.user._id).select("+password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        message: "Current password is incorrect.",
      });
    }

    const isSamePassword = await user.comparePassword(newPassword);

    if (isSamePassword) {
      return res.status(400).json({
        message: "New password must be different from your current password.",
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change password error:", error);

    return res.status(500).json({
      message: "Unable to change password.",
    });
  }
};


// Update profile visibility
export const updateProfileVisibility = async (req, res) => {
  try {
    const { visibility } = req.body || {};

    const allowedVisibility = ["campus", "followers", "private"];

    if (!allowedVisibility.includes(visibility)) {
      return res.status(400).json({
        message: "Invalid visibility option.",
        allowedOptions: allowedVisibility,
      });
    }

    req.user.visibility = visibility;

    await req.user.save();

    return res.status(200).json({
      message: "Profile visibility updated successfully.",
      visibility: req.user.visibility,
    });
  } catch (error) {
    console.error("Profile visibility error:", error);

    return res.status(500).json({
      message: "Unable to update profile visibility.",
    });
  }
};


// Block a user
export const blockUser = async (req, res) => {
  try {
    const { username } = req.body || {};

    if (!username || !username.trim()) {
      return res.status(400).json({
        message: "Username is required.",
      });
    }

    const userToBlock = await User.findOne({
      username: username.trim(),
    });

    if (!userToBlock) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (userToBlock._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot block yourself.",
      });
    }

    if (
      req.user.blockedUsers.some(
        (id) => id.toString() === userToBlock._id.toString()
      )
    ) {
      return res.status(400).json({
        message: "User is already blocked.",
      });
    }

    req.user.blockedUsers.push(userToBlock._id);
    await req.user.save();

    return res.status(200).json({
      message: "User blocked successfully.",
    });
  } catch (error) {
    console.error("Block user error:", error);

    return res.status(500).json({
      message: "Unable to block user.",
    });
  }
};


// Unblock a user
export const unblockUser = async (req, res) => {
  try {
    const { userId } = req.body || {};

    if (!userId) {
      return res.status(400).json({
        message: "User ID is required.",
      });
    }

    const isBlocked = req.user.blockedUsers.some(
      (id) => id.toString() === userId
    );

    if (!isBlocked) {
      return res.status(404).json({
        message: "User is not blocked.",
      });
    }

    req.user.blockedUsers = req.user.blockedUsers.filter(
      (id) => id.toString() !== userId
    );

    await req.user.save();

    return res.status(200).json({
      message: "User unblocked successfully.",
    });
  } catch (error) {
    console.error("Unblock user error:", error);

    return res.status(500).json({
      message: "Unable to unblock user.",
    });
  }
};


// Get blocked users
export const getBlockedUsers = async (req, res) => {
  try {
    await req.user.populate(
      "blockedUsers",
      "fullName username photoUrl"
    );

    return res.status(200).json({
      message: "Blocked users fetched successfully.",
      blockedUsers: req.user.blockedUsers,
    });
  } catch (error) {
    console.error("Get blocked users error:", error);

    return res.status(500).json({
      message: "Unable to fetch blocked users.",
    });
  }
};


// Get notification preferences
export const getNotificationSettings = async (req, res) => {
  try {
    return res.status(200).json({
      message: "Notification settings fetched successfully.",
      notificationSettings: req.user.notificationSettings,
    });
  } catch (error) {
    console.error("Get notification settings error:", error);

    return res.status(500).json({
      message: "Unable to fetch notification settings.",
    });
  }
};


// Update notification preferences
export const updateNotificationSettings = async (req, res) => {
  try {
    const body = req.body || {};

    const allowedSettings = [
      "likes",
      "comments",
      "follows",
      "mentions",
      "weeklyDigest",
      "emailNotifications",
    ];

    const providedSettings = Object.keys(body);

    if (providedSettings.length === 0) {
      return res.status(400).json({
        message: "Please provide at least one notification setting.",
      });
    }

    for (const setting of providedSettings) {
      if (!allowedSettings.includes(setting)) {
        return res.status(400).json({
          message: `Invalid notification setting: ${setting}`,
        });
      }

      if (typeof body[setting] !== "boolean") {
        return res.status(400).json({
          message: `${setting} must be true or false.`,
        });
      }
    }

    if (!req.user.notificationSettings) {
      req.user.notificationSettings = {};
    }

    for (const setting of providedSettings) {
      req.user.notificationSettings[setting] = body[setting];
    }

    await req.user.save();

    return res.status(200).json({
      message: "Notification settings updated successfully.",
      notificationSettings: req.user.notificationSettings,
    });
  } catch (error) {
    console.error("Update notification settings error:", error);

    return res.status(500).json({
      message: "Unable to update notification settings.",
    });
  }
};


// Get additional privacy preferences
export const getPrivacySettings = async (req, res) => {
  try {
    return res.status(200).json({
      message: "Privacy settings fetched successfully.",
      privacySettings: req.user.privacySettings,
    });
  } catch (error) {
    console.error("Get privacy settings error:", error);

    return res.status(500).json({
      message: "Unable to fetch privacy settings.",
    });
  }
};


// Update additional privacy preferences
export const updatePrivacySettings = async (req, res) => {
  try {
    const body = req.body || {};

    const allowedSettings = [
      "showActivity",
      "hideFollowerCount",
      "allowTagging",
      "personalizedSuggestions",
      "activityLogVisible",
    ];

    const providedSettings = Object.keys(body);

    if (providedSettings.length === 0) {
      return res.status(400).json({
        message: "Please provide at least one privacy setting.",
      });
    }

    for (const setting of providedSettings) {
      if (!allowedSettings.includes(setting)) {
        return res.status(400).json({
          message: `Invalid privacy setting: ${setting}`,
        });
      }

      if (typeof body[setting] !== "boolean") {
        return res.status(400).json({
          message: `${setting} must be true or false.`,
        });
      }
    }

    if (!req.user.privacySettings) {
      req.user.privacySettings = {};
    }

    for (const setting of providedSettings) {
      req.user.privacySettings[setting] = body[setting];
    }

    await req.user.save();

    return res.status(200).json({
      message: "Privacy settings updated successfully.",
      privacySettings: req.user.privacySettings,
    });
  } catch (error) {
    console.error("Update privacy settings error:", error);

    return res.status(500).json({
      message: "Unable to update privacy settings.",
    });
  }
};


// Get security preferences
export const getSecuritySettings = async (req, res) => {
  try {
    return res.status(200).json({
      message: "Security settings fetched successfully.",
      securitySettings: req.user.securitySettings,
    });
  } catch (error) {
    console.error("Get security settings error:", error);

    return res.status(500).json({
      message: "Unable to fetch security settings.",
    });
  }
};


// Update security preferences
export const updateSecuritySettings = async (req, res) => {
  try {
    const body = req.body || {};

    const allowedSettings = [
      "twoStepVerification",
      "loginAlerts",
    ];

    const providedSettings = Object.keys(body);

    if (providedSettings.length === 0) {
      return res.status(400).json({
        message: "Please provide at least one security setting.",
      });
    }

    for (const setting of providedSettings) {
      if (!allowedSettings.includes(setting)) {
        return res.status(400).json({
          message: `Invalid security setting: ${setting}`,
        });
      }

      if (typeof body[setting] !== "boolean") {
        return res.status(400).json({
          message: `${setting} must be true or false.`,
        });
      }
    }

    if (!req.user.securitySettings) {
      req.user.securitySettings = {};
    }

    for (const setting of providedSettings) {
      req.user.securitySettings[setting] = body[setting];
    }

    await req.user.save();

    return res.status(200).json({
      message: "Security settings updated successfully.",
      securitySettings: req.user.securitySettings,
    });
  } catch (error) {
    console.error("Update security settings error:", error);

    return res.status(500).json({
      message: "Unable to update security settings.",
    });
  }
};


// Get logged-in user's profile details for the Home page
// Get logged-in user's home profile card
export const getHomeProfileCard = async (req, res) => {
  try {
    const user = req.user;

    // Check whether this account manages any active club
    const managedClubs = await Club.find({
      college: user.college,
      admins: user._id,
      isActive: true,
    }).select("_id name shortName logoUrl");

    const isClubAccount =
      user.role === "club" || managedClubs.length > 0;

    return res.status(200).json({
      message: "Home profile card fetched successfully.",

      profile: {
        id: user._id,
        role: user.role,
        isClubAccount,
        managedClubs,

        fullName: user.fullName,
        username: user.username,
        department: user.department,
        programme: user.programme,
        year: user.year,
        bio: user.bio,
        photoUrl: user.photoUrl,
      },
    });
  } catch (error) {
    console.error("Get home profile card error:", error);

    return res.status(500).json({
      message: "Unable to fetch profile details.",
    });
  }
};


// Download logged-in user's account data
export const getMyData = async (req, res) => {
  try {
    const user = req.user;

    return res.status(200).json({
      message: "Your account data was fetched successfully.",
      data: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        college: user.college,
        studentId: user.studentId,
        phone: user.phone,
        programme: user.programme,
        department: user.department,
        year: user.year,
        designation: user.designation,
        username: user.username,
        bio: user.bio,
        photoUrl: user.photoUrl,
        visibility: user.visibility,
        blockedUsers: user.blockedUsers,
        notificationSettings: user.notificationSettings,
        privacySettings: user.privacySettings,
        securitySettings: user.securitySettings,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get my data error:", error);

    return res.status(500).json({
      message: "Unable to fetch your account data.",
    });
  }
};


// Deactivate account
export const deactivateAccount = async (req, res) => {
  try {
    const user = req.user;

    if (user.status === "deactivated") {
      return res.status(400).json({
        message: "Your account is already deactivated.",
      });
    }

    user.status = "deactivated";
    await user.save();

    return res.status(200).json({
      message: "Your account has been deactivated successfully.",
    });
  } catch (error) {
    console.error("Deactivate account error:", error);

    return res.status(500).json({
      message: "Unable to deactivate your account.",
    });
  }
};

export const getPublicProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    // 1. Validate student ID
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        message: "Invalid user ID.",
      });
    }

    // 2. Find student
    const user = await User.findOne({
      _id: userId,
      status: "active",
      isVerified: true,
    }).select(
      "fullName username role department designation programme year bio organizationDescription photoUrl visibility college"
    )
    .populate("college", "name");

    if (!user) {
      return res.status(404).json({
        message: "Student not found.",
      });
    }

    // 3. Check logged-in user
    const currentUserId = req.user._id || req.user.id;

    const isOwnProfile =
      currentUserId.toString() === user._id.toString();

    // 4. Check follow status
    const isFollowing = isOwnProfile
      ? false
      : Boolean(
          await Follow.exists({
            userId: currentUserId,
            followingId: user._id,
          })
        );

    // 5. Respect profile visibility
    if (!isOwnProfile && user.visibility === "private") {
      return res.status(403).json({
        message: "This student's profile is private.",
      });
    }

    if (
      !isOwnProfile &&
      user.visibility === "followers" &&
      !isFollowing
    ) {
      return res.status(403).json({
        message: "Follow this student to view their profile.",
      });
    }

    // 6. Fetch student's home posts
    const posts = await Post.find({
      userId: user._id,
      postType: "home",
    })
      .sort({ createdAt: -1 })
      .select(
        "caption images imageUrl createdAt likesCount commentsCount"
      )
      .lean();

    // 7. Get followers and following counts
    const followCounts = await getFollowCounts(user._id);

    // 8. Prepare post images
    const formattedPosts = posts.map((post) => ({
      ...post,

      images: (post.images || [])
        .map((image) => ({
          imageUrl:
            typeof image === "string"
              ? image
              : image?.imageUrl || "",
        }))
        .filter((image) => image.imageUrl),

      imageUrl: post.imageUrl || null,
    }));

    // 9. Send complete profile information
    return res.status(200).json({
      message: "Profile fetched successfully.",

      profile: {
        id: user._id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        collegeName: user.college?.name,
        department: user.department,
        designation: user.designation,
        programme: user.programme,
        year: user.year,
        bio: user.bio,
        organizationDescription: user.organizationDescription,
        photoUrl: user.photoUrl,
      },

      stats: {
        postsCount: posts.length,
        followersCount: followCounts.followers,
        followingCount: followCounts.following,
      },

      isFollowing,

      posts: formattedPosts,
    });

  } catch (error) {
    console.error("Public profile error:", error);

    return res.status(500).json({
      message: "Unable to fetch profile.",
    });
  }
};

