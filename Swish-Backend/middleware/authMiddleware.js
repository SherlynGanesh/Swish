
import jwt from "jsonwebtoken";
import { getDB } from "../config/db.js";
import { ObjectId } from "mongodb";

const protect = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized. Please log in."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded.id || !ObjectId.isValid(decoded.id)) {
            return res.status(401).json({
                message: "Invalid token. Please log in again."
            });
        }

        const db = getDB();

        const user = await db.collection("users").findOne(
            { _id: new ObjectId(decoded.id) },
            { projection: { password: 0 } }
        );

        if (!user || user.status !== "active" || !user.isVerified) {
            return res.status(401).json({
                message: "Your account is not active or verified."
            });
        }

        req.user = {
            ...user,
            id: user._id.toString()
        };

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};

export default protect;
