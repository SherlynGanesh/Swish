
import User from "../models/User.js";
import College from "../models/College.js";
import ActivityLog from "../models/ActivityLog.js";
import { Report } from "../models/reportModel.js";
import { Post } from "../models/postModel.js";
import mongoose from "mongoose";
import cloudinary from "../config/cloudinary.js";
import { Like } from "../models/likeModel.js";
import { Comment } from "../models/commentModel.js";
import { SavedPost } from "../models/savedPostModel.js";

export const getOverview = async (req, res) => {
  try {
    const collegeId = req.user.college;

    const livePosts = await Post.countDocuments({
      postType: "home",
      userId: {
        $in: await User.find({ college: collegeId }).distinct("_id"),
      },
    });

    const openReports = await Report.countDocuments({
      college: collegeId,
      status: "pending",
    });

    const latestReports = await Report.find({
      college: collegeId,
    })
      .populate("reportedBy", "fullName")
      .populate("reportedUser", "fullName")
      .sort({ createdAt: -1 })
      .limit(5);

    // Fetch active and blocked users from this college.
    const people = await User.find({
      college: collegeId,
      role: { $in: ["student", "faculty"] },
      status: { $in: ["active", "blocked"] },
      isVerified: true,
    }).select("role status createdAt");

    const students = people.filter(
      (user) => user.role === "student"
    ).length;

    const faculty = people.filter(
      (user) => user.role === "faculty"
    ).length;

    const blocked = people.filter(
      (user) => user.status === "blocked"
    ).length;

    const weekAgo = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    );

    const newThisWeek = people.filter(
      (user) => user.createdAt >= weekAgo
    ).length;

    res.status(200).json({
      totalUsers: people.length,
      students,
      faculty,
      blocked,
      newThisWeek,

      livePosts,
      openReports,
      latestReports: latestReports.map((report) => ({
        id: report._id,
        reportedBy: report.reportedBy?.fullName || "Unknown user",
        reportedUser: report.reportedUser?.fullName || "Unknown user",
        targetType: report.targetType,
        reason: report.reason,
        status: report.status,
        createdAt: report.createdAt,
      })),
    });

  } catch (error) {
    console.error("Admin overview error:", error);

    res.status(500).json({
      message: "Unable to load admin overview.",
    });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({
      college: req.user.college,
      role: { $in: ["student", "faculty"] },
      isVerified: true,
    }).select(
      "fullName email role department year designation status createdAt"
    );

    const formattedUsers = users.map((user) => ({
      id: user._id,
      name: user.fullName,
      email: user.email,
      role: user.role,
      department: user.department || "",
      detail: user.role === "student"
        ? user.year || ""
        : user.designation || "",
      status: user.status,
      joined: user.createdAt,
    }));

    res.status(200).json(formattedUsers);
  } catch (error) {
    console.error("Admin users error:", error);
    res.status(500).json({
      message: "Unable to fetch users.",
    });
  }
};

export const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["active", "blocked"].includes(status)) {
      return res.status(400).json({
        message: "Invalid user status.",
      });
    }

    const user = await User.findOne({
      _id: id,
      college: req.user.college,
      role: { $in: ["student", "faculty"] },
      isVerified: true,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (user.status === "removed") {
      return res.status(400).json({
        message: "Removed accounts cannot be updated.",
      });
    }

    user.status = status;
    await user.save();
    await createActivityLog(
        req,
        status === "blocked" ? "Blocked user" : "Unblocked user",
        user.fullName,
        `Account status changed to ${status}`
    );

    res.status(200).json({
      message: status === "blocked"
        ? "User blocked successfully."
        : "User unblocked successfully.",
      user: {
        id: user._id,
        status: user.status,
      },
    });
  } catch (error) {
    console.error("Update user status error:", error);
    res.status(500).json({
      message: "Unable to update user status.",
    });
  }
};

export const removeUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOne({
      _id: id,
      college: req.user.college,
      role: { $in: ["student", "faculty"] },
      isVerified: true,
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    user.status = "removed";
    await user.save();
    await createActivityLog(
        req,
        "Removed user",
        user.fullName,
        "Account removed from the college"
    );

    res.status(200).json({
      message: "User removed successfully.",
    });
  } catch (error) {
    console.error("Remove user error:", error);
    res.status(500).json({
      message: "Unable to remove user.",
    });
  }
};

const createActivityLog = async (req, action, target, details = "") => {
  await ActivityLog.create({
    admin: req.user._id,
    college: req.user.college,
    action,
    target,
    details,
  });
};

export const getActivityLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.find({
      college: req.user.college,
    })
      .populate("admin", "fullName")
      .sort({ createdAt: -1 });

    const formattedLogs = logs.map((log) => ({
      id: log._id,
      time: log.createdAt,
      admin: log.admin?.fullName || "Admin",
      action: log.action,
      target: log.target,
      details: log.details,
    }));

    res.status(200).json(formattedLogs);
  } catch (error) {
    console.error("Admin activity logs error:", error);
    res.status(500).json({
      message: "Unable to fetch activity logs.",
    });
  }
};

export const getCollegeDetails = async (req, res) => {
  try {
    const college = await College.findById(req.user.college);

    if (!college) {
      return res.status(404).json({
        message: "College not found.",
      });
    }

    res.status(200).json({
      name: college.name,
      code: college.collegeCode,
      domain: college.emailDomains.join(", "),
      address: {
        line1: college.addressLine1,
        line2: college.addressLine2,
        city: college.city,
        state: college.state,
        pincode: college.pincode,
        country: college.country,
      },
    });
  } catch (error) {
    console.error("College details error:", error);
    res.status(500).json({
      message: "Unable to fetch college details.",
    });
  }
};

export const updateCollegeAddress = async (req, res) => {
  try {
    const { address } = req.body;

    if (
      !address ||
      !address.line1?.trim() ||
      !address.city?.trim() ||
      !address.state?.trim() ||
      !address.pincode?.trim() ||
      !address.country?.trim()
    ) {
      return res.status(400).json({
        message: "Please provide all required address fields.",
      });
    }

    if (!/^\d{6}$/.test(address.pincode.trim())) {
      return res.status(400).json({
        message: "Enter a valid 6-digit pincode.",
      });
    }

    const college = await College.findById(req.user.college);

    if (!college) {
      return res.status(404).json({
        message: "College not found.",
      });
    }

    college.addressLine1 = address.line1.trim();
    college.addressLine2 = address.line2?.trim() || "";
    college.city = address.city.trim();
    college.state = address.state.trim();
    college.pincode = address.pincode.trim();
    college.country = address.country.trim();

    await college.save();

    await createActivityLog(
      req,
      "Updated college address",
      college.name,
      "College address was updated."
    );

    res.status(200).json({
      message: "College address updated successfully.",
      address: {
        line1: college.addressLine1,
        line2: college.addressLine2,
        city: college.city,
        state: college.state,
        pincode: college.pincode,
        country: college.country,
      },
    });
  } catch (error) {
    console.error("Update college address error:", error);
    res.status(500).json({
      message: "Unable to update college address.",
    });
  }
};

export const getReports = async (req, res) => {
  try {
    const reports = await Report.find({
      college: req.user.college,
    })
      .populate("reportedBy", "fullName email")
      .populate("reportedUser", "fullName email")
      .populate("postId", "caption")
      .populate("commentId", "text")
      .sort({ createdAt: -1 });

    res.status(200).json(reports);
  } catch (error) {
    console.error("Admin reports error:", error);

    res.status(500).json({
      message: "Unable to fetch reports.",
    });
  }
};

export const getCollegePosts = async (req, res) => {
  try {
    // Find all students and faculty belonging to this admin's college
    const collegeUsers = await User.find({
      college: req.user.college,
      role: { $in: ["student", "faculty"] },
    }).distinct("_id");

    // Fetch their posts
    const posts = await Post.find({
      userId: { $in: collegeUsers },
      postType: "home",
    })
      .populate(
        "userId",
        "fullName username email department programme photoUrl"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    console.error("Admin college posts error:", error);

    return res.status(500).json({
      message: "Unable to fetch college posts.",
    });
  }
};

export const updateReportStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["reviewed", "resolved", "dismissed"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid report status.",
      });
    }

    const report = await Report.findOne({
      _id: id,
      college: req.user.college,
    });

    if (!report) {
      return res.status(404).json({
        message: "Report not found.",
      });
    }

    report.status = status;
    await report.save();

    await createActivityLog(
      req,
      status === "reviewed"
        ? "Reviewed report"
        : status === "resolved"
          ? "Resolved report"
          : "Dismissed report",
      report.reportedUser.toString(),
      `Report status changed to ${status}`
    );

    res.status(200).json({
      message: "Report status updated successfully.",
      report: {
        id: report._id,
        status: report.status,
      },
    });
  } catch (error) {
    console.error("Update report status error:", error);

    res.status(500).json({
      message: "Unable to update report status.",
    });
  }
};

export const removeReportedPost = async (req, res) => {
  try {
    const { postId } = req.params;
    const collegeId = req.user.college;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({
        message: "Invalid post ID.",
      });
    }

    // Find post and verify college ownership
    const post = await Post.findById(postId).populate(
      "userId",
      "fullName college"
    );

    if (!post || !post.userId) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    if (post.userId.college.toString() !== collegeId.toString()) {
      return res.status(403).json({
        message: "You cannot remove posts from another college.",
      });
    }

    // Delete associated records
    await Promise.all([
      Like.deleteMany({ postId }),
      Comment.deleteMany({ postId }),
      SavedPost.deleteMany({ postId }),
      Report.updateMany(
        {
          postId,
          college: collegeId,
          status: { $in: ["pending", "reviewed"] },
        },
        { $set: { status: "resolved" } }
      ),
    ]);

    // Delete uploaded images from Cloudinary
    const imageIds = [
      ...(post.images || []).map((image) => image.imagePublicId),
      post.imagePublicId,
    ].filter(Boolean);

    await Promise.all(
      imageIds.map((publicId) =>
        cloudinary.uploader.destroy(publicId)
      )
    );

    // Permanently delete post from MongoDB
    await Post.findByIdAndDelete(postId);

    await createActivityLog(
      req,
      "Removed post",
      `Post by ${post.userId.fullName}`,
      "Post permanently deleted by admin."
    );

    return res.status(200).json({
      message: "Post deleted permanently.",
    });
  } catch (error) {
    console.error("Admin remove post error:", error);

    return res.status(500).json({
      message: "Unable to remove post.",
    });
  }
};

export const removeReportedComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const collegeId = req.user.college;

    if (!mongoose.Types.ObjectId.isValid(commentId)) {
      return res.status(400).json({
        message: "Invalid comment ID.",
      });
    }

    // Find comment and verify its author belongs to this college
    const comment = await Comment.findById(commentId).populate(
      "userId",
      "fullName college"
    );

    if (!comment || !comment.userId) {
      return res.status(404).json({
        message: "Comment not found.",
      });
    }

    if (comment.userId.college.toString() !== collegeId.toString()) {
      return res.status(403).json({
        message: "You cannot remove comments from another college.",
      });
    }

    const postId = comment.postId;

    // Delete only the reported comment
    await Comment.deleteOne({ _id: commentId });

    // Update the parent post's comment count
    await Post.updateOne(
      { _id: postId },
      { $inc: { commentsCount: -1 } }
    );

    // Resolve reports associated with this comment
    await Report.updateMany(
      {
        commentId,
        college: collegeId,
        status: { $in: ["pending", "reviewed"] },
      },
      { $set: { status: "resolved" } }
    );

    await createActivityLog(
      req,
      "Removed comment",
      `Comment by ${comment.userId.fullName}`,
      "Comment removed after admin review."
    );

    return res.status(200).json({
      message: "Comment removed successfully.",
    });

  } catch (error) {
    console.error("Admin remove comment error:", error);

    return res.status(500).json({
      message: "Unable to remove comment.",
    });
  }
};