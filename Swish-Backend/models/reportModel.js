
import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
    },
    targetType: {
      type: String,
      enum: ["post", "comment"],
      required: true,
    },
    postId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
    commentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "resolved", "dismissed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Prevent duplicate reports for the same post by the same user
reportSchema.index(
  { reportedBy: 1, targetType: 1, postId: 1 },
  {
    unique: true,
    partialFilterExpression: { targetType: "post" },
  }
);

// Prevent duplicate reports for the same comment by the same user
reportSchema.index(
  { reportedBy: 1, targetType: 1, commentId: 1 },
  {
    unique: true,
    partialFilterExpression: { targetType: "comment" },
  }
);

const Report =
  mongoose.models.Report ||
  mongoose.model("Report", reportSchema);

export { Report };
