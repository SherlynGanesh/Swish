
import "dotenv/config";
import dns from "node:dns";

import express from "express";
import cors from "cors";

import { connectDB } from "./config/db.js";
import createIndexes from "./config/indexes.js";

// DNS settings to help resolve MongoDB Atlas address
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Import routes
import postRoutes from "./routes/postRoute.js";
import likeRoutes from "./routes/likeRoute.js";
import commentRoutes from "./routes/commentRoute.js";
import followRoutes from "./routes/followRoute.js";
import notificationRoutes from "./routes/notificationRoute.js";

const app = express();

app.use(cors());
app.use(express.json());

// Home page routes
app.use("/api/posts", postRoutes);
app.use("/api/likes", likeRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/notifications", notificationRoutes);

// Check backend
app.get("/", (req, res) => {
    res.send("Swish Backend is running!");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        await createIndexes();

        app.listen(PORT, () => {
            console.log("I am listening on port 5000");
        });

    } catch (error) {
        console.error("Server failed to start:", error.message);
        process.exit(1);
    }
};

startServer();
