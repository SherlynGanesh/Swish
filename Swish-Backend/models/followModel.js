
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";


// Follow another user
const followUser = async (userId, followingId) => {
    const db = getDB();

    const result = await db.collection("follows").updateOne(
        {
            userId: new ObjectId(userId),
            followingId: new ObjectId(followingId)
        },
        {
            $setOnInsert: {
                userId: new ObjectId(userId),
                followingId: new ObjectId(followingId),
                createdAt: new Date()
            }
        },
        { upsert: true }
    );

    return result;
};


// Unfollow a user
const unfollowUser = async (userId, followingId) => {
    const db = getDB();

    return await db.collection("follows").deleteOne({
        userId: new ObjectId(userId),
        followingId: new ObjectId(followingId)
    });
};


// Get users whom the current user has not followed
const getSuggestedUsers = async (userId) => {
    const db = getDB();

    const following = await db.collection("follows")
        .find({
            userId: new ObjectId(userId)
        })
        .toArray();

    const followingIds = following.map(
        item => item.followingId
    );

    return await db.collection("users")
        .find({
            _id: {
                $nin: [
                    ...followingIds,
                    new ObjectId(userId)
                ]
            },
            status: "active",
            isVerified: true
        })
        .project({
            password: 0
        })
        .limit(10)
        .toArray();
};


// Get followers and following counts
const getFollowCounts = async (userId) => {
    const db = getDB();

    const followers = await db.collection("follows")
        .countDocuments({
            followingId: new ObjectId(userId)
        });

    const following = await db.collection("follows")
        .countDocuments({
            userId: new ObjectId(userId)
        });

    return {
        followers,
        following
    };
};


export {
    followUser,
    unfollowUser,
    getSuggestedUsers,
    getFollowCounts
};
