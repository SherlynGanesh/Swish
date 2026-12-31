import UserActivity from "../models/userActivityModel.js";
import User from "../models/User.js";

const getUserActivities = async (req, res) => {
  try {
    const userId = req.user.id;

    const activities = await UserActivity.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const userTargetIds = activities
      .filter(
        (activity) =>
          activity.targetType === "user" && activity.targetId
      )
      .map((activity) => activity.targetId);

    const users = await User.find({
      _id: { $in: userTargetIds },
    }).select("fullName username");

    const userMap = new Map(
      users.map((user) => [
        user._id.toString(),
        user.fullName || user.username,
      ])
    );

    const updatedActivities = activities.map((activity) => ({
      ...activity,
      targetName:
        activity.targetType === "user"
          ? userMap.get(activity.targetId?.toString()) || "a deleted user"
          : null,
    }));

    return res.status(200).json({
      activities: updatedActivities,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch activities.",
    });
  }
};

export { getUserActivities };