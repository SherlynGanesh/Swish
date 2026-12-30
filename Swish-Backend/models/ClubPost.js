import mongoose from "mongoose";

const clubPostCommentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: true }
);

const clubPostSchema = new mongoose.Schema(
  {
    college: { type: mongoose.Schema.Types.ObjectId, ref: "College", required: true, index: true },
    club: { type: mongoose.Schema.Types.ObjectId, ref: "Club", required: true, index: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
    imageUrl: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [clubPostCommentSchema],
  },
  { timestamps: true }
);

export default mongoose.model("ClubPost", clubPostSchema);
