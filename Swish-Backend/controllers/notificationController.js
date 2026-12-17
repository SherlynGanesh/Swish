
import { ObjectId } from "mongodb";
import {
    getNotifications,
    markAsRead
} from "../models/notificationModel.js";

// Get all notifications
const showNotifications = async (req, res) => {
    try {
        const userId = req.user.id;

        const notifications = await getNotifications(userId);

        res.status(200).json({
            notifications
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Mark a notification as read
const readNotification = async (req, res) => {
    try {
        const notificationId = req.params.notificationId;
        const userId = req.user.id;

        if (!ObjectId.isValid(notificationId)) {
            return res.status(400).json({
                message: "Invalid notification ID"
            });
        }

        const result = await markAsRead(notificationId, userId);

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Notification not found"
            });
        }

        res.status(200).json({
            message: "Notification marked as read"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

export {
    showNotifications,
    readNotification
};
