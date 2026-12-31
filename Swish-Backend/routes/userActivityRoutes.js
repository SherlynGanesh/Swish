import express from "express";
import protect from "../middleware/authMiddleware.js";
import { getUserActivities } from "../controllers/userActivityController.js";

const router = express.Router();

router.get("/", protect, getUserActivities);

export default router;