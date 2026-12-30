import mongoose from "mongoose";

const clubSchema = new mongoose.Schema(
  {
    college: { type: mongoose.Schema.Types.ObjectId, ref: "College", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    shortName: { type: String, trim: true, maxlength: 8, default: "" },
    description: { type: String, trim: true, maxlength: 500, default: "" },
    logoUrl: { type: String, default: "" },
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

clubSchema.index({ college: 1, name: 1 }, { unique: true });

export default mongoose.model("Club", clubSchema);
