
import dotenv from "dotenv";
dotenv.config();
console.log("ENV FILE PATH:", process.cwd());
console.log("ENV FILE LOADED:", !!process.env.EMAIL_USER);
console.log("EMAIL_USER:", process.env.EMAIL_USER || "NOT FOUND");

import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);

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
