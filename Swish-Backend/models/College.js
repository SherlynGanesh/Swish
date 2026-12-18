
import mongoose from "mongoose";

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    collegeCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    emailDomains: {
      type: [String],
      required: true,
    },

    adminEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    addressLine1: {
      type: String,
      required: true,
      trim: true,
    },

    addressLine2: {
      type: String,
      trim: true,
      default: "",
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true }
);

collegeSchema.pre("save", function () {
  this.emailDomains = this.emailDomains.map((domain) =>
    domain.toLowerCase().trim().replace(/^@/, "")
  );
});

const College = mongoose.model("College", collegeSchema);

export default College;
