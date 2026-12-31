
import mongoose from "mongoose";
import { Report } from "../models/reportModel.js";
import { Post } from "../models/postModel.js";
import { Comment } from "../models/commentModel.js";
import User from "../models/User.js";
import logUserActivity from "../utils/logUserActivity.js";

const createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason } = req.body;
    const reporterId = req.user.id;

    if (!["post", "comment"].includes(targetType)) {
      return res.status(400).json({
        message: "Invalid report type.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        message: "Invalid target ID.",
      });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        message: "Please select a reason.",
      });
    }

    let target;

    if (targetType === "post") {
      target = await Post.findById(targetId);
    } else {
      target = await Comment.findById(targetId);
    }

    if (!target) {
      return res.status(404).json({
        message: `${targetType} not found.`,
      });
    }

    const reportedUser = target.userId || target.author || target.user;

    if (!reportedUser) {
      return res.status(400).json({
        message: "Content owner not found.",
      });
    }

    if (String(reportedUser) === String(reporterId)) {
      return res.status(400).json({
        message: "You cannot report your own content.",
      });
    }

    const [reporter, contentOwner] = await Promise.all([
      User.findById(reporterId).select("college role status isVerified"),
      User.findById(reportedUser).select("college"),
    ]);

    if (!reporter || !contentOwner || !reporter.college || !contentOwner.college) {
      return res.status(400).json({ message: "Unable to verify the reporter or content owner." });
    }

    if (String(reporter.college) !== String(contentOwner.college)) {
      return res.status(403).json({ message: "You can only report content from your own college." });
    }

    const reportData = {
      reportedBy: reporterId,
      reportedUser,
      college: contentOwner.college,
      targetType,
      postId: targetType === "post" ? targetId : target.postId,
      commentId: targetType === "comment" ? targetId : null,
      reason: reason.trim(),
    };

    await Report.create(reportData);
    await logUserActivity({
    userId: reporterId,
    action: targetType === "comment" ? "REPORT_COMMENT" : "REPORT_POST",
    targetId,
    targetType,
    details: targetType === "comment" ? target.text : "",
  });

    return res.status(201).json({
      message: "Report submitted successfully.",
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already reported this content.",
      });
    }

    console.error("Create report error:", error);

    return res.status(500).json({
      message: "Unable to submit report.",
    });
  }
};

export { createReport };
