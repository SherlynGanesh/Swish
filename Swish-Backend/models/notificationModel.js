
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";


// Add notification
const addNotification = async (notificationData) => {
    const db = getDB();

    const notification = {
        ...notificationData,
        read: false,
        createdAt: new Date()
    };

    return await db.collection("notifications")
        .insertOne(notification);
};


// Get all notifications of a user
const getNotifications = async (userId) => {
    const db = getDB();

    return await db.collection("notifications")
        .find({
            receiverId: new ObjectId(userId)
        })
        .sort({ createdAt: -1 })
        .toArray();
};


// Mark notification as read
const markAsRead = async (notificationId, userId) => {
    const db = getDB();

    return await db.collection("notifications").updateOne(
        {
            _id: new ObjectId(notificationId),
            receiverId: new ObjectId(userId)
        },
        {
            $set: {
                read: true
            }
        }
    );
};


export {addNotification,getNotifications,markAsRead};
