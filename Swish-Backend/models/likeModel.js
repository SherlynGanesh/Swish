
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

// Create a like on a post
const likePost = async (postId, userId) => {
    const db = getDB();

    const result = await db.collection("likes").updateOne(
        {
            postId: new ObjectId(postId),
            userId: new ObjectId(userId)
        },
        {
            $setOnInsert: {
                postId: new ObjectId(postId),
                userId: new ObjectId(userId),
                createdAt: new Date()
            }
        },
        { upsert: true }
    );

    // Increase likes count only when a new like is added
    if (result.upsertedCount > 0) {
        await db.collection("posts").updateOne(
            { _id: new ObjectId(postId) },
            { $inc: { likesCount: 1 } }
        );
    }

    return result;
};


// Remove a like from a post
const unlikePost = async (postId, userId) => {
    const db = getDB();

    const result = await db.collection("likes").deleteOne({
        postId: new ObjectId(postId),
        userId: new ObjectId(userId)
    });

    // Decrease likes count only when a like actually existed
    if (result.deletedCount > 0) {
        await db.collection("posts").updateOne(
            {
                _id: new ObjectId(postId),
                likesCount: { $gt: 0 }
            },
            { $inc: { likesCount: -1 } }
        );
    }

    return result;
};


// Check whether the user has liked a post
const checkLike = async (postId, userId) => {
    const db = getDB();

    return await db.collection("likes").findOne({
        postId: new ObjectId(postId),
        userId: new ObjectId(userId)
    });
};


export {
    likePost,
    unlikePost,
    checkLike
};
