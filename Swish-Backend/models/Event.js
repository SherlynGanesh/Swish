
import mongoose from "mongoose";

const eventCommentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

const eventSchema = new mongoose.Schema(
  {
    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Club",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },

    category: {
      type: String,
      enum: ["Hackathon", "Event", "Workshop"],
      default: "Event",
      index: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    venue: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    startAt: {
      type: Date,
      required: true,
      index: true,
    },

    endAt: {
      type: Date,
      default: null,
    },

    registrationUrl: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    registrationLabel: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "Register now",
    },

    capacity: {
      type: Number,
      min: 1,
      default: null,
    },

    highlights: [
      {
        type: String,
        trim: true,
        maxlength: 80,
      },
    ],

    showCountdown: {
      type: Boolean,
      default: true,
    },

    coverImageUrl: {
      type: String,
      default: "",
    },

    coverImagePublicId: {
      type: String,
      default: "",
    },

    rulebookUrl: {
      type: String,
      default: "",
    },

    rulebookPublicId: {
      type: String,
      default: "",
    },

    rulebookFileName: {
      type: String,
      default: "",
    },

    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    comments: [eventCommentSchema],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ college: 1, startAt: 1 });

export default mongoose.model("Event", eventSchema);
