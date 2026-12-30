
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    // Common user details
    title: {
      type: String,
      enum: ["Dr.", "Mr.", "Ms.", "Mrs.", "Other", ""],
      default: "",
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    role: {
      type: String,
      enum: ["student", "faculty", "admin", "club"],
      required: true,
    },

    organizationDescription: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    college: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },

    // Account state
    isVerified: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["active", "pending", "blocked", "deactivated", "removed"],
      default: "active",
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    // Password reset fields
    resetPasswordToken: {
      type: String,
      default: undefined,
    },

    resetPasswordExpires: {
      type: Date,
      default: undefined,
    },

    // Student details
    studentId: {
      type: String,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    programme: {
      type: String,
      enum: ["Engineering (B.E / B.Tech)", "Diploma"],
    },

    year: {
      type: String,
      trim: true,
    },

    // Student and faculty details
    department: {
      type: String,
      trim: true,
    },

    // Faculty details
    designation: {
      type: String,
      trim: true,
    },

    // Profile details
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: /^@[a-z0-9._]{3,30}$/,
    },

    bio: {
      type: String,
      default: "",
      maxlength: 300,
    },

    photoUrl: {
      type: String,
      default: "",
    },

    photoPublicId: {
      type: String,
      default: "",
    },

    visibility: {
      type: String,
      enum: ["campus", "followers", "private"],
      default: "campus",
    },

    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Notification preferences
    notificationSettings: {
      likes: {
        type: Boolean,
        default: true,
      },
      comments: {
        type: Boolean,
        default: true,
      },
      follows: {
        type: Boolean,
        default: true,
      },
      mentions: {
        type: Boolean,
        default: true,
      },
      weeklyDigest: {
        type: Boolean,
        default: false,
      },
      emailNotifications: {
        type: Boolean,
        default: true,
      },
    },

    // Additional privacy preferences
    privacySettings: {
      showActivity: {
        type: Boolean,
        default: true,
      },
      hideFollowerCount: {
        type: Boolean,
        default: false,
      },
      allowTagging: {
        type: Boolean,
        default: true,
      },
      personalizedSuggestions: {
        type: Boolean,
        default: true,
      },
      activityLogVisible: {
        type: Boolean,
        default: false,
      },
    },

    // Security preferences
    securitySettings: {
      twoStepVerification: {
        type: Boolean,
        default: false,
      },
      loginAlerts: {
        type: Boolean,
        default: false,
      },
    },
  },
  {
    timestamps: true,

    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Keep every account's public Swish ID in the required @handle format.
// Existing accounts without a username receive a stable fallback on their next save.
userSchema.pre("validate", function () {
  if (this.username) {
    const cleaned = String(this.username).trim().toLowerCase().replace(/^@+/, "");
    this.username = `@${cleaned}`;
  } else if (this.fullName && this._id) {
    const base = String(this.fullName).toLowerCase()
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.+|\.+$/g, "")
      .slice(0, 20) || "user";
    this.username = `@${base}.${String(this._id).slice(-6)}`;
  }
});

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Compare entered password with stored password hash
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;