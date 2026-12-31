
import dotenv from "dotenv";
dotenv.config();

console.log("ENV FILE PATH:", process.cwd());
console.log("ENV FILE LOADED:", !!process.env.EMAIL_USER);
console.log("EMAIL_USER:", process.env.EMAIL_USER || "NOT FOUND");

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

// Existing routes
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userActivityRoutes from "./routes/userActivityRoutes.js";

// Home Page routes
import postRoutes from "./routes/postRoute.js";
import commentRoutes from "./routes/commentRoute.js";
import likeRoutes from "./routes/likeRoute.js";
import followRoutes from "./routes/followRoute.js";
import notificationRoutes from "./routes/notificationRoute.js";
import reportRoutes from "./routes/reportRoutes.js";
import exploreRoutes from "./routes/exploreRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Existing API routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);

// Home Page API routes
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/explore", exploreRoutes);
app.use("/api/activities", userActivityRoutes);

app.get("/", (req, res) => {
  res.send("Swish Backend is running!");
});

const PORT = process.env.PORT || 5000;

// Connecting MongoDB
const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`Swish server running on port ${PORT}`);
  });
};

startServer();
