import mongoose from "mongoose";

const userActivitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    action: {
      type: String,
      required: true,
      enum: [
        "CREATE_POST",
        "EDIT_POST",
        "DELETE_POST",
        "LIKE_POST",
        "UNLIKE_POST",
        "ADD_COMMENT",
        "DELETE_COMMENT",
        "SAVE_POST",
        "UNSAVE_POST",
        "FOLLOW_USER",
        "UNFOLLOW_USER",
        "REPORT_POST",
        "REPORT_COMMENT",
      ],
    },

    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    targetType: {
      type: String,
      enum: ["post", "comment", "user"],
      required: true,
    },
    details: {
        type: String,
        default: "",
    },
  },
  { timestamps: true }
);

userActivitySchema.index({ userId: 1, createdAt: -1 });

const UserActivity = mongoose.model(
  "UserActivity",
  userActivitySchema
);

export default UserActivity;