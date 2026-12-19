import express from "express";

import {
    showUpcomingEvents,
    addEvent
} from "../controllers/eventController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/upcoming", protect, showUpcomingEvents);
router.post("/create", protect, addEvent);

export default router;