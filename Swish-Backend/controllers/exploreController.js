
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import Club from "../models/Club.js";
import Event from "../models/Event.js";
import ClubPost from "../models/ClubPost.js";

const validId = (id) => mongoose.Types.ObjectId.isValid(id);
const userId = (req) => req.user._id;

const canManage = (club, user) =>
  user.role === "admin" ||
  club.admins.some((id) => id.equals(user._id));

// Upload event and club images
const uploadImage = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        if (!result?.secure_url) {
          return reject(new Error("Image upload failed."));
        }
        resolve(result);
      }
    );

    stream.on("error", reject);
    stream.end(buffer);
  });

// Upload public PDF rulebooks
const uploadRawPdf = (buffer, folder, fileName) =>
  new Promise((resolve, reject) => {
    const safeName = String(fileName || "rulebook.pdf")
      .replace(/[^a-zA-Z0-9._-]/g, "-");

    const pdfName = safeName.toLowerCase().endsWith(".pdf")
      ? safeName
      : `${safeName}.pdf`;

    const publicId = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}-${pdfName}`;

    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        type: "upload",
        access_mode: "public",
        folder,
        public_id: publicId,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary rulebook upload error:", error);
          return reject(error);
        }

        if (!result?.secure_url) {
          return reject(
            new Error("Cloudinary did not return a rulebook URL.")
          );
        }

        resolve(result);
      }
    );

    stream.on("error", reject);
    stream.end(buffer);
  });

// Delete Cloudinary assets
const removeImage = async (publicId, resourceType = "image") => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      type: "upload",
    });
  } catch (error) {
    console.error("Explore asset cleanup failed:", error.message);
  }
};

const populateClub = (query) =>
  query
    .populate("admins", "fullName email role")
    .populate("members", "fullName email role department");

// GET EXPLORE CLUBS
export const getExploreClubs = async (req, res) => {
  try {
    const clubs = await Club.find({
      college: req.user.college,
      isActive: true,
    })
      .select("name shortName description logoUrl admins members")
      .sort({ name: 1 });

    const result = clubs.map((club) => ({
      ...club.toObject(),
      isAdmin: canManage(club, req.user),
      memberCount: club.members.length,
      members: undefined,
      admins: undefined,
    }));

    res.json({ clubs: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE CLUB
export const createClub = async (req, res) => {
  try {
    const {
      name,
      shortName = "",
      description = "",
      adminIds = [],
    } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({
        message: "Club name is required.",
      });
    }

    const admins = [
      ...new Set([
        String(userId(req)),
        ...(Array.isArray(adminIds) ? adminIds.map(String) : []),
      ]),
    ];

    if (admins.some((id) => !validId(id))) {
      return res.status(400).json({
        message: "One or more admin IDs are invalid.",
      });
    }

    const User = mongoose.model("User");

    const eligibleAdmins = await User.find({
      _id: { $in: admins },
      college: req.user.college,
      status: "active",
    }).select("_id");

    if (eligibleAdmins.length !== admins.length) {
      return res.status(400).json({
        message:
          "Every club admin must be an active user from your college.",
      });
    }

    const club = await Club.create({
      college: req.user.college,
      name: name.trim(),
      shortName,
      description,
      admins,
      members: admins,
    });

    res.status(201).json({
      message: "Club created.",
      club,
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "A club with this name already exists."
          : error.message,
    });
  }
};

// ADD / REMOVE CLUB MEMBER
export const manageClubMember = async (req, res) => {
  try {
    const { userId: targetUserId } = req.body;

    if (!validId(targetUserId)) {
      return res.status(400).json({
        message: "A valid userId is required.",
      });
    }

    const User = mongoose.model("User");

    const target = await User.findOne({
      _id: targetUserId,
      college: req.user.college,
      status: "active",
    }).select("_id");

    if (!target) {
      return res.status(404).json({
        message: "Active user from this college not found.",
      });
    }

    const shouldAdd = req.method === "POST";

    if (shouldAdd) {
      await Club.updateOne(
        { _id: req.club._id },
        { $addToSet: { members: target._id } }
      );
    } else {
      await Club.updateOne(
        { _id: req.club._id },
        { $pull: { members: target._id } }
      );
    }

    const club = await populateClub(
      Club.findById(req.club._id)
    );

    res.json({
      message: shouldAdd ? "Member added." : "Member removed.",
      club,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET EXPLORE EVENTS
export const getExploreEvents = async (req, res) => {
  try {
    const filter = { college: req.user.college };

    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }

    const events = await Event.find(filter)
      .populate("club", "name shortName logoUrl admins")
      .populate("comments.user", "fullName photoUrl")
      .sort({ startAt: 1 });

    res.json({
      events: events.map((event) => ({
        ...event.toObject(),
        likesCount: event.likes.length,
        isLiked: event.likes.some((id) =>
          id.equals(userId(req))
        ),
        isAdmin:
          req.user.role === "admin" ||
          Boolean(
            event.club?.admins?.some((id) =>
              id.equals(userId(req))
            )
          ),
        club: event.club
          ? {
              _id: event.club._id,
              name: event.club.name,
              shortName: event.club.shortName,
              logoUrl: event.club.logoUrl,
            }
          : null,
        likes: undefined,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// GET EVENTS CREATED BY CLUBS MANAGED BY LOGGED-IN USER
export const getMyClubEvents = async (req, res) => {
  try {
    const managedClubs = await Club.find({
      college: req.user.college,
      admins: userId(req),
      isActive: true,
    }).select("_id name shortName logoUrl");

    if (!managedClubs.length) {
      return res.status(200).json({
        eventCount: 0,
        clubs: [],
        events: [],
      });
    }

    const clubIds = managedClubs.map((club) => club._id);

    const events = await Event.find({
      college: req.user.college,
      club: { $in: clubIds },
    })
      .populate("club", "name shortName logoUrl")
      .sort({ startAt: 1 });

    const now = Date.now();

    const getStatusRank = (event) => {
      const start = new Date(event.startAt).getTime();
      const end = event.endAt
        ? new Date(event.endAt).getTime()
        : start;

      if (start > now) return 0; // Upcoming
      if (end >= now) return 1;  // Ongoing
      return 2;                  // Completed
    };

    const sortedEvents = events.sort((a, b) => {
      const rankA = getStatusRank(a);
      const rankB = getStatusRank(b);

      if (rankA !== rankB) return rankA - rankB;

      if (rankA === 2) {
        return new Date(b.startAt) - new Date(a.startAt);
      }

      return new Date(a.startAt) - new Date(b.startAt);
    });

    return res.status(200).json({
      eventCount: sortedEvents.length,
      clubs: managedClubs,
      events: sortedEvents,
    });

  } catch (error) {
    console.error("Get my club events error:", error);

    return res.status(500).json({
      message: "Unable to fetch club events.",
    });
  }
};



// CREATE EVENT
export const createEvent = async (req, res) => {
  let uploaded;
  let uploadedRulebook;

  try {
    const {
      title,
      category = "Event",
      description,
      venue,
      startAt,
      endAt,
      registrationUrl = "",
      registrationLabel = "Register now",
      capacity = "",
      highlights = [],
      showCountdown = "true",
    } = req.body;

    if (
      !title?.trim() ||
      !description?.trim() ||
      !venue?.trim() ||
      !startAt
    ) {
      return res.status(400).json({
        message:
          "Title, description, venue and start date are required.",
      });
    }

    if (!validId(req.body.clubId)) {
      return res.status(400).json({
        message: "A valid clubId is required.",
      });
    }

    if (!["Hackathon", "Event", "Workshop"].includes(category)) {
      return res.status(400).json({
        message: "Invalid event category.",
      });
    }

    if (registrationUrl) {
      try {
        const parsedUrl = new URL(registrationUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          message:
            "Registration link must be a valid http or https URL.",
        });
      }
    }

    const start = new Date(startAt);

    if (Number.isNaN(start.getTime())) {
      return res.status(400).json({
        message: "Invalid event start date.",
      });
    }

    const end = endAt ? new Date(endAt) : null;

    if (end && Number.isNaN(end.getTime())) {
      return res.status(400).json({
        message: "Invalid event end date.",
      });
    }

    if (end && end <= start) {
      return res.status(400).json({
        message: "Event end must be after its start.",
      });
    }

    if (
      capacity !== "" &&
      (!Number.isInteger(Number(capacity)) || Number(capacity) < 1)
    ) {
      return res.status(400).json({
        message: "Event capacity must be a positive whole number.",
      });
    }

    const coverFile = req.files?.cover?.[0];
    const rulebookFile = req.files?.rulebook?.[0];

    if (coverFile) {
      uploaded = await uploadImage(
        coverFile.buffer,
        "swish/explore/events"
      );
    }

    if (rulebookFile) {
      if (rulebookFile.mimetype !== "application/pdf") {
        return res.status(400).json({
          message: "Rulebook must be a PDF file.",
        });
      }

      uploadedRulebook = await uploadRawPdf(
        rulebookFile.buffer,
        "swish/explore/rulebooks",
        rulebookFile.originalname
      );
    }

    const event = await Event.create({
      college: req.user.college,
      club: req.club._id,
      title: title.trim(),
      category,
      description: description.trim(),
      venue: venue.trim(),
      startAt: start,
      endAt: end,
      registrationUrl: String(registrationUrl).trim(),
      registrationLabel:
        String(registrationLabel).trim() || "Register now",
      capacity: capacity ? Number(capacity) : null,
      highlights: Array.isArray(highlights)
        ? highlights
            .map((item) => String(item).trim())
            .filter(Boolean)
            .slice(0, 6)
        : String(highlights)
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
            .slice(0, 6),
      
      showCountdown:
        showCountdown === true || showCountdown === "true",
      coverImageUrl: uploaded?.secure_url || "",
      coverImagePublicId: uploaded?.public_id || "",
      rulebookUrl: uploadedRulebook?.secure_url || "",
      rulebookPublicId: uploadedRulebook?.public_id || "",
      rulebookFileName: rulebookFile?.originalname || "",
      createdBy: userId(req),
    });

    const populated = await Event.findById(event._id).populate(
      "club",
      "name shortName logoUrl"
    );

    res.status(201).json({
      message: "Event published.",
      event: populated,
    });
  } catch (error) {
    if (uploaded?.public_id) {
      await removeImage(uploaded.public_id);
    }

    if (uploadedRulebook?.public_id) {
      await removeImage(uploadedRulebook.public_id, "raw");
    }

    console.error("Create event error:", error);

    res.status(500).json({
      message: error.message || "Could not create event.",
    });
  }
};

// UPDATE EVENT
export const updateEvent = async (req, res) => {
  let newlyUploadedCover;
  let newlyUploadedRulebook;

  try {
    if (!validId(req.params.eventId)) {
      return res.status(400).json({
        message: "Invalid event ID.",
      });
    }

    const event = await Event.findOne({
      _id: req.params.eventId,
      college: req.user.college,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    const club = await Club.findOne({
      _id: event.club,
      college: req.user.college,
    });

    if (!club || !canManage(club, req.user)) {
      return res.status(403).json({
        message: "Only this club's admins can edit the event.",
      });
    }

    if (
      req.body.category !== undefined &&
      !["Hackathon", "Event", "Workshop"].includes(req.body.category)
    ) {
      return res.status(400).json({
        message: "Invalid event category.",
      });
    }

    if (req.body.registrationUrl) {
      try {
        const parsedUrl = new URL(req.body.registrationUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return res.status(400).json({
          message:
            "Registration link must be a valid http or https URL.",
        });
      }
    }

    const nextStart =
      req.body.startAt !== undefined
        ? new Date(req.body.startAt)
        : event.startAt;

    const nextEnd =
      req.body.endAt !== undefined
        ? req.body.endAt
          ? new Date(req.body.endAt)
          : null
        : event.endAt;

    if (Number.isNaN(nextStart.getTime())) {
      return res.status(400).json({
        message: "Invalid event start date.",
      });
    }

    if (nextEnd && Number.isNaN(nextEnd.getTime())) {
      return res.status(400).json({
        message: "Invalid event end date.",
      });
    }

    if (nextEnd && nextEnd <= nextStart) {
      return res.status(400).json({
        message: "Event end must be after its start.",
      });
    }

    if (
      req.body.capacity !== undefined &&
      req.body.capacity !== "" &&
      (!Number.isInteger(Number(req.body.capacity)) ||
        Number(req.body.capacity) < 1)
    ) {
      return res.status(400).json({
        message: "Event capacity must be a positive whole number.",
      });
    }

    const textFields = [
      "title",
      "description",
      "venue",
      "registrationLabel",
    ];

    for (const field of textFields) {
      if (req.body[field] !== undefined) {
        event[field] = String(req.body[field]).trim();
      }
    }

    if (!event.title || !event.description || !event.venue) {
      return res.status(400).json({
        message: "Title, description and venue are required.",
      });
    }

    if (req.body.category !== undefined) {
      event.category = req.body.category;
    }

    if (req.body.registrationUrl !== undefined) {
      event.registrationUrl = String(
        req.body.registrationUrl
      ).trim();
    }

    if (req.body.registrationLabel !== undefined) {
      event.registrationLabel =
        String(req.body.registrationLabel).trim() || "Register now";
    }

    if (req.body.capacity !== undefined) {
      event.capacity =
        req.body.capacity === "" ? null : Number(req.body.capacity);
    }

    if (req.body.highlights !== undefined) {
      event.highlights = (
        Array.isArray(req.body.highlights)
          ? req.body.highlights
          : String(req.body.highlights).split(",")
      )
        .map((item) => String(item).trim())
        .filter(Boolean)
        .slice(0, 6);
    }

    if (req.body.showCountdown !== undefined) {
      event.showCountdown =
        req.body.showCountdown === true ||
        req.body.showCountdown === "true";
    }

    
    event.startAt = nextStart;
    event.endAt = nextEnd;

    const coverFile = req.files?.cover?.[0];
    const rulebookFile = req.files?.rulebook?.[0];

    if (coverFile) {
      newlyUploadedCover = await uploadImage(
        coverFile.buffer,
        "swish/explore/events"
      );

      event.coverImageUrl = newlyUploadedCover.secure_url;
      event.coverImagePublicId = newlyUploadedCover.public_id;
    }

    if (rulebookFile) {
      if (rulebookFile.mimetype !== "application/pdf") {
        return res.status(400).json({
          message: "Rulebook must be a PDF file.",
        });
      }

      newlyUploadedRulebook = await uploadRawPdf(
        rulebookFile.buffer,
        "swish/explore/rulebooks",
        rulebookFile.originalname
      );

      event.rulebookUrl = newlyUploadedRulebook.secure_url;
      event.rulebookPublicId = newlyUploadedRulebook.public_id;
      event.rulebookFileName = rulebookFile.originalname;
    }

    await event.save();

    // Delete old assets only after the updated event has saved successfully.
    if (
      newlyUploadedCover &&
      event.coverImagePublicId !== newlyUploadedCover.public_id
    ) {
      await removeImage(event.coverImagePublicId);
    }

    const updatedEvent = await Event.findById(event._id).populate(
      "club",
      "name shortName logoUrl"
    );

    return res.json({
      message: "Event updated.",
      event: updatedEvent,
    });
  } catch (error) {
    // Clean up newly uploaded assets if the database save fails.
    if (newlyUploadedCover?.public_id) {
      await removeImage(newlyUploadedCover.public_id);
    }

    if (newlyUploadedRulebook?.public_id) {
      await removeImage(newlyUploadedRulebook.public_id, "raw");
    }

    console.error("Update event error:", error);

    return res.status(500).json({
      message: error.message || "Could not update event.",
    });
  }
};

// DELETE EVENT
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      college: req.user.college,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    const club = await Club.findOne({
      _id: event.club,
      college: req.user.college,
    });

    if (!club || !canManage(club, req.user)) {
      return res.status(403).json({
        message:
          "Only this club's admins can delete the event.",
      });
    }

    await removeImage(event.coverImagePublicId);
    await removeImage(event.rulebookPublicId, "raw");

    await event.deleteOne();

    res.json({ message: "Event deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LIKE / UNLIKE EVENT
export const toggleEventLike = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.eventId,
      college: req.user.college,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    const liked = event.likes.some((id) =>
      id.equals(userId(req))
    );

    if (liked) {
      event.likes.pull(userId(req));
    } else {
      event.likes.addToSet(userId(req));
    }

    await event.save();

    res.json({
      isLiked: !liked,
      likesCount: event.likes.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD EVENT COMMENT
export const addEventComment = async (req, res) => {
  try {
    const text = req.body.text?.trim();

    if (!text) {
      return res.status(400).json({
        message: "Comment cannot be empty.",
      });
    }

    if (text.length > 500) {
      return res.status(400).json({
        message: "Comment must be 500 characters or fewer.",
      });
    }

    const event = await Event.findOne({
      _id: req.params.eventId,
      college: req.user.college,
    });

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    event.comments.push({
      user: userId(req),
      text,
    });

    await event.save();

    const populated = await Event.findById(event._id).populate(
      "comments.user",
      "fullName photoUrl"
    );

    res.status(201).json({
      comments: populated.comments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET CLUB POSTS
export const getClubPosts = async (req, res) => {
  try {
    const filter = {
      college: req.user.college,
    };

    if (req.query.clubId) {
      if (!validId(req.query.clubId)) {
        return res.status(400).json({
          message: "Invalid club ID.",
        });
      }

      filter.club = req.query.clubId;
    }

    const posts = await ClubPost.find(filter)
      .populate("club", "name shortName logoUrl admins")
      .populate("author", "fullName photoUrl")
      .populate("comments.user", "fullName photoUrl")
      .sort({ createdAt: -1 });

    res.json({
      posts: posts.map((post) => ({
        ...post.toObject(),
        likesCount: post.likes.length,
        isLiked: post.likes.some((id) =>
          id.equals(userId(req))
        ),
        isAdmin: canManage(post.club, req.user),
        club: {
          ...post.club.toObject(),
          admins: undefined,
        },
        likes: undefined,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE CLUB POST
export const createClubPost = async (req, res) => {
  let uploaded;

  try {
    const content = req.body.content?.trim();

    if (!content) {
      return res.status(400).json({
        message: "Post content is required.",
      });
    }

    if (req.file) {
      uploaded = await uploadImage(
        req.file.buffer,
        "swish/explore/club-posts"
      );
    }

    const post = await ClubPost.create({
      college: req.user.college,
      club: req.club._id,
      author: userId(req),
      content,
      imageUrl: uploaded?.secure_url || "",
      imagePublicId: uploaded?.public_id || "",
    });

    const populated = await ClubPost.findById(post._id)
      .populate("club", "name shortName logoUrl")
      .populate("author", "fullName photoUrl");

    res.status(201).json({
      message: "Club post published.",
      post: populated,
    });
  } catch (error) {
    if (uploaded?.public_id) {
      await removeImage(uploaded.public_id);
    }

    res.status(500).json({ message: error.message });
  }
};

// UPDATE CLUB POST
export const updateClubPost = async (req, res) => {
  try {
    const post = await ClubPost.findOne({
      _id: req.params.postId,
      college: req.user.college,
    });

    if (!post) {
      return res.status(404).json({
        message: "Club post not found.",
      });
    }

    const club = await Club.findById(post.club);

    if (!club || !canManage(club, req.user)) {
      return res.status(403).json({
        message:
          "Only this club's admins can edit this post.",
      });
    }

    if (req.body.content !== undefined) {
      if (!req.body.content.trim()) {
        return res.status(400).json({
          message: "Post content cannot be empty.",
        });
      }

      post.content = req.body.content.trim();
    }

    if (req.file) {
      const uploaded = await uploadImage(
        req.file.buffer,
        "swish/explore/club-posts"
      );

      await removeImage(post.imagePublicId);

      post.imageUrl = uploaded.secure_url;
      post.imagePublicId = uploaded.public_id;
    }

    await post.save();

    res.json({
      message: "Club post updated.",
      post,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE CLUB POST
export const deleteClubPost = async (req, res) => {
  try {
    const post = await ClubPost.findOne({
      _id: req.params.postId,
      college: req.user.college,
    });

    if (!post) {
      return res.status(404).json({
        message: "Club post not found.",
      });
    }

    const club = await Club.findById(post.club);

    if (!club || !canManage(club, req.user)) {
      return res.status(403).json({
        message:
          "Only this club's admins can delete this post.",
      });
    }

    await removeImage(post.imagePublicId);

    await post.deleteOne();

    res.json({ message: "Club post deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// LIKE / UNLIKE CLUB POST
export const toggleClubPostLike = async (req, res) => {
  try {
    const post = await ClubPost.findOne({
      _id: req.params.postId,
      college: req.user.college,
    });

    if (!post) {
      return res.status(404).json({
        message: "Club post not found.",
      });
    }

    const liked = post.likes.some((id) =>
      id.equals(userId(req))
    );

    if (liked) {
      post.likes.pull(userId(req));
    } else {
      post.likes.addToSet(userId(req));
    }

    await post.save();

    res.json({
      isLiked: !liked,
      likesCount: post.likes.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD CLUB POST COMMENT
export const addClubPostComment = async (req, res) => {
  try {
    const text = req.body.text?.trim();

    if (!text) {
      return res.status(400).json({
        message: "Comment cannot be empty.",
      });
    }

    if (text.length > 500) {
      return res.status(400).json({
        message: "Comment must be 500 characters or fewer.",
      });
    }

    const post = await ClubPost.findOne({
      _id: req.params.postId,
      college: req.user.college,
    });

    if (!post) {
      return res.status(404).json({
        message: "Club post not found.",
      });
    }

    post.comments.push({
      user: userId(req),
      text,
    });

    await post.save();

    const populated = await ClubPost.findById(post._id).populate(
      "comments.user",
      "fullName photoUrl"
    );

    res.status(201).json({
      comments: populated.comments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
