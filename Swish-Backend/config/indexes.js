
import { getDB } from "./db.js";

const createIndexes = async () => {
    const db = getDB();

    // Prevent one user from liking the same post twice
    await db.collection("likes").createIndex(
        { postId: 1, userId: 1 },
        { unique: true }
    );

    // Prevent one user from following the same person twice
    await db.collection("follows").createIndex(
        { userId: 1, followingId: 1 },
        { unique: true }
    );

    console.log("Database indexes created successfully");
};

export default createIndexes;
