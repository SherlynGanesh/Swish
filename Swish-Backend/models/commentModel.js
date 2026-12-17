
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";


// Add a comment
const addComment = async (commentData) => {
    const db = getDB();

    const result = await db.collection("comments").insertOne(commentData);

    await db.collection("posts").updateOne(
        { _id: commentData.postId },
        { $inc: { commentsCount: 1 } }
    );

    return await db.collection("comments").findOne({
        _id: result.insertedId
    });
};


// Get all comments of a post
const getComments = async (postId) => {
    const db = getDB();

    return await db.collection("comments")
        .find({
            postId: new ObjectId(postId)
        })
        .sort({ createdAt: -1 })
        .toArray();
};


// Delete own comment
const deleteComment = async (commentId, userId) => {
    const db = getDB();

    const comment = await db.collection("comments").findOne({
        _id: new ObjectId(commentId),
        userId: new ObjectId(userId)
    });

    if (!comment) {
        return null;
    }

    await db.collection("comments").deleteOne({
        _id: comment._id
    });

    await db.collection("posts").updateOne(
        {
            _id: comment.postId,
            commentsCount: { $gt: 0 }
        },
        { $inc: { commentsCount: -1 } }
    );

    return comment;
};


export { addComment, getComments, deleteComment };
