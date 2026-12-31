import UserActivity from "../models/userActivityModel.js";

const logUserActivity = async ({
  userId,
  action,
  targetId,
  targetType,
  details = "",
}) => {
  try {
    const activity = await UserActivity.create({
        userId,
        action,
        targetId,
        targetType,
        details,
    });

  } catch (error) {
    console.error("Error logging user activity:", error.message);
  }
};

export default logUserActivity;