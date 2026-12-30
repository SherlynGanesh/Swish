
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
import ClubPost from "../models/ClubPost.js";
import Event from "../models/Event.js";
import Club from "../models/Club.js";

export const getOverview = async (req, res) => {
  try {
    const collegeId = req.user.college;
    const people = await User.find({
      college: collegeId,
      role: { $in: ["student", "faculty", "club"] },
      status: { $ne: "removed" },
      isVerified: true,
    }).select("role status createdAt");

    const userIds = people.map((user) => user._id);
    const allCollegeUserIds = await User.find({ college: collegeId }).distinct("_id");
    const reportScope = {
      $or: [
        { college: collegeId },
        { reportedBy: { $in: allCollegeUserIds } },
        { reportedUser: { $in: allCollegeUserIds } },
      ],
    };
    const [homePosts, clubPosts, openReports, latestReports] = await Promise.all([
      Post.countDocuments({ postType: "home", userId: { $in: userIds } }),
      ClubPost.countDocuments({ college: collegeId }),
      Report.countDocuments({ $and: [reportScope, { status: { $in: ["pending", "reviewed"] } }] }),
      Report.find(reportScope)
        .populate("reportedBy", "fullName username role")
        .populate("reportedUser", "fullName username role")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const students = people.filter((user) => user.role === "student").length;
    const faculty = people.filter((user) => user.role === "faculty").length;
    const clubs = people.filter((user) => user.role === "club").length;
    const blocked = people.filter((user) => user.status === "blocked").length;
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const newThisWeek = people.filter((user) => user.createdAt >= weekAgo).length;

    return res.status(200).json({
      totalUsers: students + faculty + clubs,
      students,
      faculty,
      clubs,
      blocked,
      newThisWeek,
      livePosts: homePosts + clubPosts,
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
    return res.status(500).json({ message: "Unable to load admin overview." });
  }
};

export const getUsers = async (req, res) => {
  try {
    const users = await User.find({
      college: req.user.college,
      role: { $in: ["student", "faculty", "club"] },
      isVerified: true,
    }).select("fullName username email role department programme year designation organizationDescription status createdAt").sort({ createdAt: -1 });

    const ids = users.map((user) => user._id);
    const [homePostCounts, clubPostCounts] = await Promise.all([
      Post.aggregate([
        { $match: { userId: { $in: ids }, postType: "home" } },
        { $group: { _id: "$userId", count: { $sum: 1 } } },
      ]),
      ClubPost.aggregate([
        { $match: { college: req.user.college, author: { $in: ids } } },
        { $group: { _id: "$author", count: { $sum: 1 } } },
      ]),
    ]);

    const counts = new Map();
    for (const item of [...homePostCounts, ...clubPostCounts]) {
      const key = String(item._id);
      counts.set(key, (counts.get(key) || 0) + item.count);
    }

    return res.status(200).json(users.map((user) => ({
      id: user._id,
      name: user.fullName,
      username: user.username || "",
      email: user.email,
      role: user.role,
      department: user.department || (user.role === "club" ? "Club / Organization" : user.programme || ""),
      detail: user.role === "student" ? user.year || "" : user.role === "faculty" ? user.designation || "" : user.organizationDescription || "",
      status: user.status,
      joined: user.createdAt,
      postsCount: counts.get(String(user._id)) || 0,
    })));
  } catch (error) {
    console.error("Admin users error:", error);
    return res.status(500).json({ message: "Unable to fetch users." });
  }
};

export const getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid user ID." });
    }

    const user = await User.findOne({ _id: id, college: req.user.college, role: { $in: ["student", "faculty", "club"] } })
      .select("fullName username email role department programme year designation organizationDescription status createdAt");
    if (!user) return res.status(404).json({ message: "User not found." });

    const managedClubs = await Club.find({ college: req.user.college, admins: user._id }).select("_id name shortName");
    const managedClubIds = managedClubs.map((club) => club._id);

    const [homePosts, authoredClubPosts, managedClubPosts, events] = await Promise.all([
      Post.find({ userId: user._id, postType: "home" }).select("caption images imageUrl createdAt likesCount commentsCount").sort({ createdAt: -1 }),
      ClubPost.find({ college: req.user.college, author: user._id }).populate("club", "name shortName").select("content imageUrl createdAt likes comments club").sort({ createdAt: -1 }),
      user.role === "club" && managedClubIds.length
        ? ClubPost.find({ college: req.user.college, club: { $in: managedClubIds } }).populate("club", "name shortName").populate("author", "fullName").select("content imageUrl createdAt likes comments club author").sort({ createdAt: -1 })
        : Promise.resolve([]),
      managedClubIds.length
        ? Event.find({ college: req.user.college, club: { $in: managedClubIds } }).populate("club", "name shortName").select("title category description venue startAt endAt registrationUrl coverImageUrl rulebookUrl createdAt").sort({ startAt: -1 })
        : Promise.resolve([]),
    ]);

    const posts = [
      ...homePosts.map((post) => ({ id: post._id, type: "home", content: post.caption, imageUrl: post.images?.[0]?.imageUrl || post.imageUrl || "", createdAt: post.createdAt, likesCount: post.likesCount || 0, commentsCount: post.commentsCount || 0 })),
      ...authoredClubPosts.map((post) => ({ id: post._id, type: "club", content: post.content, imageUrl: post.imageUrl || "", createdAt: post.createdAt, likesCount: post.likes?.length || 0, commentsCount: post.comments?.length || 0, club: post.club?.name || "" })),
      ...managedClubPosts.filter((post) => !authoredClubPosts.some((own) => String(own._id) === String(post._id))).map((post) => ({ id: post._id, type: "club", content: post.content, imageUrl: post.imageUrl || "", createdAt: post.createdAt, likesCount: post.likes?.length || 0, commentsCount: post.comments?.length || 0, club: post.club?.name || "" })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const now = Date.now();
    const formattedEvents = events.map((event) => ({
      id: event._id, title: event.title, category: event.category, description: event.description, venue: event.venue,
      startAt: event.startAt, endAt: event.endAt, coverImageUrl: event.coverImageUrl, rulebookUrl: event.rulebookUrl,
      club: event.club?.name || "", status: new Date(event.startAt).getTime() > now ? "Upcoming" : event.endAt && new Date(event.endAt).getTime() < now ? "Past" : "Live",
    }));

    return res.status(200).json({ user, posts, events: formattedEvents, clubs: managedClubs });
  } catch (error) {
    console.error("Admin user details error:", error);
    return res.status(500).json({ message: "Unable to fetch user details." });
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
      role: { $in: ["student", "faculty", "club"] },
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
      role: { $in: ["student", "faculty", "club"] },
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
    const collegeUserIds = await User.find({ college: req.user.college }).distinct("_id");
    const reports = await Report.find({
      $or: [
        { college: req.user.college },
        { reportedBy: { $in: collegeUserIds } },
        { reportedUser: { $in: collegeUserIds } },
      ],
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
    const collegeUsers = await User.find({
      college: req.user.college,
      role: { $in: ["student", "faculty", "club"] },
    }).distinct("_id");

    const [homePosts, clubPosts] = await Promise.all([
      Post.find({ userId: { $in: collegeUsers }, postType: "home" })
        .populate("userId", "fullName username email role department programme photoUrl")
        .sort({ createdAt: -1 }),
      ClubPost.find({ college: req.user.college })
        .populate("author", "fullName username email role department programme photoUrl")
        .sort({ createdAt: -1 }),
    ]);

    const formattedClubPosts = clubPosts.map((post) => ({
      _id: post._id,
      userId: post.author,
      caption: post.content,
      images: post.imageUrl ? [{ imageUrl: post.imageUrl }] : [],
      imageUrl: post.imageUrl || null,
      likesCount: post.likes?.length || 0,
      commentsCount: post.comments?.length || 0,
      createdAt: post.createdAt,
      postType: "club",
    }));

    return res.status(200).json(
      [...homePosts, ...formattedClubPosts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    );
  } catch (error) {
    console.error("Admin college posts error:", error);
    return res.status(500).json({ message: "Unable to fetch college posts." });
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