import express from "express";
import protect from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";
import eventUpload from "../middleware/eventUploadMiddleware.js";
import requireClubAdmin from "../middleware/clubAdminMiddleware.js";
import {
  getExploreClubs, createClub, manageClubMember,
  getExploreEvents, getMyClubEvents, createEvent, updateEvent, deleteEvent,
  toggleEventLike, addEventComment,
  getClubPosts, createClubPost, updateClubPost, deleteClubPost,
  toggleClubPostLike, addClubPostComment,
} from "../controllers/exploreController.js";

const router = express.Router();
router.use(protect);

router.get("/clubs", getExploreClubs);
router.post("/clubs", authorizeRoles("admin"), createClub);
router.post("/clubs/:clubId/members", requireClubAdmin, manageClubMember);
router.delete("/clubs/:clubId/members", requireClubAdmin, manageClubMember);

router.get("/events", getExploreEvents);
router.get("/my-events", getMyClubEvents);
router.post("/events", eventUpload, requireClubAdmin, createEvent);
router.patch("/events/:eventId", eventUpload, updateEvent);
router.delete("/events/:eventId", deleteEvent);
router.post("/events/:eventId/like", toggleEventLike);
router.post("/events/:eventId/comments", addEventComment);

router.get("/club-posts", getClubPosts);
router.post("/clubs/:clubId/posts", requireClubAdmin, upload.single("image"), createClubPost);
router.patch("/club-posts/:postId", upload.single("image"), updateClubPost);
router.delete("/club-posts/:postId", deleteClubPost);
router.post("/club-posts/:postId/like", toggleClubPostLike);
router.post("/club-posts/:postId/comments", addClubPostComment);

export default router;
