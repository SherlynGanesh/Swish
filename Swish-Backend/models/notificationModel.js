
import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    type: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      default: "",
    },
    postId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
        default: null,
    },
    commentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Comment",
        default: null,
    },
    read: {
        type: Boolean,
        default: false,
    },
  },
  { timestamps: true }
);

const Notification =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);

const addNotification = async (notificationData) => {
  return await Notification.create(notificationData);
};

const getNotifications = async (userId) => {
  return await Notification.find({ receiverId: userId })
    .populate("senderId", "fullName username photoUrl")
    .sort({ createdAt: -1 });
};

const markAsRead = async (notificationId, userId) => {
  return await Notification.updateOne(
    { _id: notificationId, receiverId: userId },
    { $set: { read: true } }
  );
};

export {
  Notification,
  addNotification,
  getNotifications,
  markAsRead,
};
