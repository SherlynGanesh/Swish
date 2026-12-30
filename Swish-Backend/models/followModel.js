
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
  const currentUser = await User.findById(currentUserId).select("college");
  if (!currentUser) return [];
  const following = await Follow.find({ userId: currentUserId }).distinct("followingId");
  const excludedIds = [currentUserId, ...following];

  const directConnections = await Follow.find({
    $or: [{ userId: currentUserId }, { followingId: currentUserId }],
  }).select("userId followingId");

  const connectedIds = new Set();
  directConnections.forEach((item) => {
    const followerId = String(item.userId);
    const followingId = String(item.followingId);
    if (followerId !== String(currentUserId)) connectedIds.add(followerId);
    if (followingId !== String(currentUserId)) connectedIds.add(followingId);
  });

  const connectionIds = [...connectedIds].map((id) => new mongoose.Types.ObjectId(id));
  const secondDegree = connectionIds.length
    ? await Follow.find({ $or: [{ userId: { $in: connectionIds } }, { followingId: { $in: connectionIds } }] }).select("userId followingId")
    : [];

  const scores = new Map();
  secondDegree.forEach((item) => {
    const a = String(item.userId);
    const b = String(item.followingId);
    if (connectedIds.has(a) && !connectedIds.has(b) && b !== String(currentUserId)) scores.set(b, (scores.get(b) || 0) + 1);
    if (connectedIds.has(b) && !connectedIds.has(a) && a !== String(currentUserId)) scores.set(a, (scores.get(a) || 0) + 1);
  });

  const eligibleUsers = await User.find({
    _id: { $nin: excludedIds },
    status: "active",
    isVerified: true,
    role: { $in: ["student", "faculty", "club"] },
    college: currentUser.college,
  }).select("fullName username photoUrl department programme year designation organizationDescription role");

  const byId = new Map(eligibleUsers.map((user) => [String(user._id), user]));
  const ranked = [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => byId.get(id))
    .filter(Boolean);
    const followerIds = new Set(
    directConnections
      .filter(
        (item) =>
          String(item.followingId) === String(currentUserId)
      )
      .map((item) => String(item.userId))
  );

  const followersFirst = eligibleUsers.filter((user) =>
    followerIds.has(String(user._id))
  );


  const rankedIds = new Set(
    [...followersFirst, ...ranked].map((user) => String(user._id))
  );

  const remaining = eligibleUsers.filter(
    (user) => !rankedIds.has(String(user._id))
  );

  const uniqueUsers = [
    ...followersFirst,
    ...ranked.filter((user) => !followerIds.has(String(user._id))),
    ...remaining,
  ];

  return uniqueUsers.slice(0, 10).map((user) => ({
    ...user.toObject(),
    followsYou: followerIds.has(String(user._id)),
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
