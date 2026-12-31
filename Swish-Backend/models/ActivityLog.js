
import mongoose from "mongoose";

const activityLogSchema = new mongoose.Schema(
  {
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    action: {
      type: String,
      required: true,
      enum: [
        "Removed post",
        "Removed comment",
        "Dismissed report",
        "Resolved report",
        "Blocked user",
        "Unblocked user",
        "Removed user",
        "Updated college address",
      ],
    },

    target: {
      type: String,
      required: true,
    },

    details: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const ActivityLog = mongoose.model("ActivityLog", activityLogSchema);

export default ActivityLog;
