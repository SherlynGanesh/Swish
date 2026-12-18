
import mongoose from "mongoose";
import User from "./User.js";

const followSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    followingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

followSchema.index({ userId: 1, followingId: 1 }, { unique: true });

const Follow =
  mongoose.models.Follow || mongoose.model("Follow", followSchema);

const followUser = async (userId, followingId) => {
  return await Follow.updateOne(
    { userId, followingId },
    { $setOnInsert: { userId, followingId } },
    { upsert: true }
  );
};

const unfollowUser = async (userId, followingId) => {
  return await Follow.deleteOne({ userId, followingId });
};



const getSuggestedUsers = async (userId) => {
  const currentUserId = new mongoose.Types.ObjectId(userId);
  const currentId = currentUserId.toString();

  // 1. Find people connected to the current user
  // Include both followers and following
  const directConnections = await Follow.find({
    $or: [
      { userId: currentUserId },
      { followingId: currentUserId },
    ],
  }).select("userId followingId");

  const connectedIds = new Set();

  directConnections.forEach((follow) => {
    const followerId = follow.userId.toString();
    const followingId = follow.followingId.toString();

    if (followerId !== currentId) {
      connectedIds.add(followerId);
    }

    if (followingId !== currentId) {
      connectedIds.add(followingId);
    }
  });

  const connectionIds = [
    ...connectedIds,
  ].map((id) => new mongoose.Types.ObjectId(id));

  // 2. Find connections of those people,
  // considering both incoming and outgoing follows
  const secondDegreeFollows = connectionIds.length
    ? await Follow.find({
        $or: [
          { userId: { $in: connectionIds } },
          { followingId: { $in: connectionIds } },
        ],
      }).select("userId followingId")
    : [];

  // 3. Count second-degree connections
  const suggestionScores = {};

  secondDegreeFollows.forEach((follow) => {
    const followerId = follow.userId.toString();
    const followingId = follow.followingId.toString();

    if (
      connectedIds.has(followerId) &&
      !connectedIds.has(followingId) &&
      followingId !== currentId
    ) {
      suggestionScores[followingId] =
        (suggestionScores[followingId] || 0) + 1;
    }

    if (
      connectedIds.has(followingId) &&
      !connectedIds.has(followerId) &&
      followerId !== currentId
    ) {
      suggestionScores[followerId] =
        (suggestionScores[followerId] || 0) + 1;
    }
  });

  // 4. Rank second-degree recommendations
  const rankedIds = Object.entries(suggestionScores)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  // 5. Fetch all eligible users, excluding direct connections
  const excludedIds = [
    currentUserId,
    ...connectionIds,
  ];

  const eligibleUsers = await User.find({
    _id: { $nin: excludedIds },
    status: "active",
    isVerified: true,
  }).select("-password");

  // 6. Put network recommendations first
  const userMap = new Map(
    eligibleUsers.map((user) => [
      user._id.toString(),
      user,
    ])
  );

  const recommendations = rankedIds
    .map((id) => userMap.get(id))
    .filter(Boolean);

  // 7. Fill remaining slots with other eligible users
  const remainingUsers = eligibleUsers.filter(
    (user) => !rankedIds.includes(user._id.toString())
  );

  return [
    ...recommendations,
    ...remainingUsers,
  ].slice(0, 10);
};



const getFollowCounts = async (userId) => {
  const [followers, following] = await Promise.all([
    Follow.countDocuments({ followingId: userId }),
    Follow.countDocuments({ userId }),
  ]);

  return { followers, following };
};

export {
  Follow,
  followUser,
  unfollowUser,
  getSuggestedUsers,
  getFollowCounts,
};
