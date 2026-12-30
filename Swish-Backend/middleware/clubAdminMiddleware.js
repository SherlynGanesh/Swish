import mongoose from "mongoose";
import Club from "../models/Club.js";

const requireClubAdmin = async (req, res, next) => {
  try {
    const clubId = req.params.clubId || req.body.clubId || req.query.clubId;
    if (!clubId || !mongoose.Types.ObjectId.isValid(clubId)) {
      return res.status(400).json({ message: "A valid clubId is required." });
    }

    const club = await Club.findOne({
      _id: clubId,
      college: req.user.college,
      isActive: true,
    });

    if (!club) return res.status(404).json({ message: "Club not found." });

    const isPlatformAdmin = req.user.role === "admin";
    const isClubAdmin = club.admins.some((id) => id.equals(req.user._id));
    if (!isPlatformAdmin && !isClubAdmin) {
      return res.status(403).json({ message: "Only an authorized club admin can perform this action." });
    }

    req.club = club;
    next();
  } catch (error) {
    next(error);
  }
};

export default requireClubAdmin;
