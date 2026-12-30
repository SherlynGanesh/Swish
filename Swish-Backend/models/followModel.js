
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

  // Find users I follow and users who follow me
  const directConnections = await Follow.find({
    $or: [
      { userId: currentUserId },
      { followingId: currentUserId },
    ],
  }).select("userId followingId");

  const connectedIds = new Set();
  const followingIds = new Set();
  const followerIds = new Set();

  directConnections.forEach((follow) => {
    const followerId = follow.userId.toString();
    const followingId = follow.followingId.toString();

    if (followerId === currentId) {
      followingIds.add(followingId);
      connectedIds.add(followingId);
    }

    if (followingId === currentId) {
      followerIds.add(followerId);
      connectedIds.add(followerId);
    }
  });

  const connectionIds = [...connectedIds].map(
    (id) => new mongoose.Types.ObjectId(id)
  );

  // Find connections of my connections
  const secondDegreeFollows = connectionIds.length
    ? await Follow.find({
        $or: [
          { userId: { $in: connectionIds } },
          { followingId: { $in: connectionIds } },
        ],
      }).select("userId followingId")
    : [];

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

  const rankedIds = Object.entries(suggestionScores)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);

  // Exclude only myself and people I already follow
  const excludedIds = [
    currentUserId,
    ...[...followingIds].map(
      (id) => new mongoose.Types.ObjectId(id)
    ),
  ];

  const eligibleUsers = await User.find({
    _id: { $nin: excludedIds },
    status: "active",
    isVerified: true,
  }).select("-password");

  const userMap = new Map(
    eligibleUsers.map((user) => [
      user._id.toString(),
      user,
    ])
  );

  // Prioritize people who follow me but I don't follow yet
  const followBackUsers = eligibleUsers.filter(
    (user) => followerIds.has(user._id.toString())
  );

  // Network-based recommendations
  const recommendations = rankedIds
    .map((id) => userMap.get(id))
    .filter(Boolean);

  // Remaining eligible users
  const remainingUsers = eligibleUsers.filter(
    (user) =>
      !followerIds.has(user._id.toString()) &&
      !rankedIds.includes(user._id.toString())
  );

  return [
    ...followBackUsers,
    ...recommendations,
    ...remainingUsers,
  ].slice(0, 10).map((user) => ({
    ...user.toObject(),
    isFollowing: false,
    followsYou: followerIds.has(user._id.toString()),
  }));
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
