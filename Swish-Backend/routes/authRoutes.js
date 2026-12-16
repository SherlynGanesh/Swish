
import express from "express";

import {
  registerUser,
  verifyEmailOTP,
  resendOTP,
  loginUser,
  getMe,
  updateMe,
  forgotPassword,
  verifyPasswordResetOTP,
  resetPassword,
} from "../controllers/authController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-otp", verifyEmailOTP);
router.post("/resend-otp", resendOTP);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyPasswordResetOTP);
router.post("/reset-password", resetPassword);

router.get("/me", protect, getMe);
router.patch("/me", protect, updateMe);

export default router;
