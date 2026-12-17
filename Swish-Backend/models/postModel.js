import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";


// Add a new post
const addPost = async (postData) => {
    const db = getDB();
    const result = await db.collection("posts").insertOne(postData);
    return await db.collection("posts").findOne({
        _id: result.insertedId
    });
};


// Get all posts for Home feed
const getAllPosts = async () => {
    const db = getDB();
    const posts = await db.collection("posts")
        .find({ postType: "home" })
        .sort({ createdAt: -1 })
        .toArray();
    return posts;
};


// Delete own post
const deletePost = async (postId, userId) => {
    const db = getDB();
    const result = await db.collection("posts").deleteOne({
        _id: new ObjectId(postId),
        userId: new ObjectId(userId)
    });
    return result;
};


// Get total posts of a user
const getPostCount = async (userId) => {
    const db = getDB();
    const totalPosts = await db.collection("posts").countDocuments({
        userId: new ObjectId(userId)
    });
    return totalPosts;
};


// Get trending hashtags on campus
const getTrendingHashtags = async () => {
    const db = getDB();
    const hashtags = await db.collection("posts").aggregate([
        {
            $unwind: "$hashtags"
        },
        {
            $group: {
                _id: { $toLower: "$hashtags" },
                totalPosts: { $sum: 1 }
            }
        },
        {
            $sort: { totalPosts: -1 }
        },
        {
            $limit: 10
        },
        {
            $project: {
                _id: 0,
                hashtag: "$_id",
                totalPosts: 1
            }
        }
    ]).toArray();

    return hashtags;
};


export {addPost,getAllPosts,deletePost,getPostCount,getTrendingHashtags};
