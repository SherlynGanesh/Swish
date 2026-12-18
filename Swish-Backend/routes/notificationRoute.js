
import express from "express";

import {
    showNotifications,
    readNotification
} from "../controllers/notificationController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all notifications
router.get("/", protect, showNotifications);

// Mark notification as read
router.put("/:notificationId/read", protect, readNotification);

export default router;
