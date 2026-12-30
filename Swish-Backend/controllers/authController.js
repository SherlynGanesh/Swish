import User from "../models/User.js";
import College from "../models/College.js";
import Club from "../models/Club.js";
import OTP from "../models/OTP.js";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";


import sendEmail from "../utils/sendEmail.js";

import {
  generateOTP,
  hashOTP,
  verifyOTP,
} from "../utils/generateOTP.js";

import generateToken from "../utils/generateToken.js";




export const registerUser = async (req, res) => {
  let session;

  try {
    const {
      title,
      fullName,
      username,
      email,
      password,
      role,
      studentId,
      phone,
      collegeName,
      collegeCode,
      programme,
      department,
      year,
      designation,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      country,
      organizationDescription,
    } = req.body;

    // Validate common fields
    if (!fullName || !email || !password || !role) {
      return res.status(400).json({
        message: "Please fill in all required fields.",
      });
    }

    if (!["student", "faculty", "admin", "club"].includes(role)) {
      return res.status(400).json({
        message: "Invalid registration role.",
      });
    }

    const normalizedUsername = String(username || "").trim().toLowerCase();
    if (!/^@[a-z0-9._]{3,30}$/.test(normalizedUsername)) {
      return res.status(400).json({ message: "Username is required and must start with @ (3-30 letters, numbers, dots or underscores after @)." });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const emailParts = normalizedEmail.split("@");

    if (
      emailParts.length !== 2 ||
      !emailParts[0] ||
      !emailParts[1]
    ) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    const domain = emailParts[1];

    // Validate role-specific fields
    if (role === "admin") {
      if (
        !collegeName ||
        !collegeCode ||
        !addressLine1 ||
        !city ||
        !state ||
        !pincode ||
        !country
      ) {
        return res.status(400).json({
          message: "Please provide all required college details.",
        });
      }
    } else if (role === "club") {
      if (!collegeName || !fullName.trim()) {
        return res.status(400).json({
          message: "Organization name and college name are required.",
        });
      }
    } else {
      if (!collegeName || !department) {
        return res.status(400).json({
          message: "College name and department are required.",
        });
      }

      if (
        role === "student" &&
        (!studentId || !phone || !programme || !year)
      ) {
        return res.status(400).json({
          message: "Please provide all required student details.",
        });
      }

      if (role === "faculty" && (!title || !designation)) {
        return res.status(400).json({
          message: "Please provide all required faculty details.",
        });
      }
    }

    // Start MongoDB transaction
    session = await mongoose.startSession();
    session.startTransaction();

    // Check duplicate user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    }).session(session);

    if (existingUser) {
      await session.abortTransaction();

      return res.status(409).json({
        message: "This email is already registered.",
      });
    }

    let college;

    // ADMIN REGISTRATION
    if (role === "admin") {
      const existingCollege = await College.findOne({
        $or: [
          { emailDomains: domain },
          { collegeCode: collegeCode.trim().toUpperCase() },
        ],
      }).session(session);

      if (existingCollege) {
        await session.abortTransaction();

        return res.status(409).json({
          message: "This college domain or college code is already registered.",
        });
      }

      const [newCollege] = await College.create(
        [{
          name: collegeName.trim(),
          collegeCode: collegeCode.trim().toUpperCase(),
          emailDomains: [domain],
          adminEmail: normalizedEmail,
          addressLine1: addressLine1.trim(),
          addressLine2: addressLine2?.trim() || "",
          city: city.trim(),
          state: state.trim(),
          pincode: pincode.trim(),
          country: country.trim(),
        }],
        { session }
      );

      college = newCollege;
    }

    // STUDENT / FACULTY REGISTRATION
    else {
      college = await College.findOne({
        emailDomains: domain,
        name: collegeName.trim(),
      }).session(session);

      if (!college) {
        await session.abortTransaction();

        return res.status(400).json({
          message: "Your college is not registered with Swish. Please contact your college Admin.",
        });
      }
    }

    // CREATE USER
    const [user] = await User.create(
      [{
        title: title || "",
        fullName: fullName.trim(),
        username: normalizedUsername,
        email: normalizedEmail,
        password,
        role,
        organizationDescription: role === "club" ? String(organizationDescription || "").trim() : "",
        studentId: role === "student" ? studentId : undefined,
        phone: role === "student" ? phone : undefined,
        programme: role === "student" ? programme : undefined,
        year: role === "student" ? year : undefined,
        department: ["student", "faculty"].includes(role)
          ? department.trim()
          : undefined,
        designation: role === "faculty" ? designation.trim() : undefined,
        college: college._id,
        isVerified: false,
      }],
      { session }
    );

    // GENERATE OTP
    const otp = generateOTP();
    const otpHash = await hashOTP(otp);

    await OTP.deleteMany({
      email: normalizedEmail,
      purpose: "email-verification",
    }).session(session);

    await OTP.create(
      [{
        email: normalizedEmail,
        otpHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        purpose: "email-verification",
      }],
      { session }
    );

    // SEND EMAIL BEFORE COMMITTING
    await sendEmail(
      normalizedEmail,
      "Verify Your Swish Account",
      `<h2>Welcome to Swish!</h2>
       <p>Your verification code is:</p>
       <h1>${otp}</h1>
       <p>This code expires in 5 minutes.</p>`
    );

    // Commit all database operations together
    await session.commitTransaction();

    return res.status(201).json({
      message: "Registration successful. Please verify your email using the OTP sent to you.",
      userId: user._id,
    });

  } catch (error) {
    console.error("Registration error:", error);

    // Roll back all database operations on failure
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];
      return res.status(409).json({
        message: duplicateField === "username"
          ? "This Swish username is already taken. Please choose another."
          : "This email, college domain, or college code is already registered.",
      });
    }

    return res.status(500).json({
      message: "Registration failed. No registration changes were saved. Please try again.",
    });

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};



export const verifyEmailOTP = async (req, res) => {
  let session;
  try {
    const { email, otp } = req.body;
    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    session = await mongoose.startSession();
    session.startTransaction();

    const otpRecord = await OTP.findOne({
      email: normalizedEmail,
      purpose: "email-verification",
    }).session(session);

    if (!otpRecord) {
      await session.abortTransaction();
      return res.status(400).json({ message: "OTP not found. Please request a new one." });
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.deleteOne({ _id: otpRecord._id }).session(session);
      await session.commitTransaction();
      return res.status(400).json({ message: "OTP has expired." });
    }

    const isValid = await verifyOTP(otp, otpRecord.otpHash);
    if (!isValid) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Invalid OTP." });
    }

    const user = await User.findOne({ email: normalizedEmail }).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role === "club") {
      const existingClub = await Club.findOne({
        college: user.college,
        name: user.fullName.trim(),
      }).session(session);

      if (!existingClub) {
        const shortName = user.fullName
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase()
          .slice(0, 8);

        await Club.create([{
          college: user.college,
          name: user.fullName.trim(),
          shortName,
          description: user.organizationDescription || "",
          admins: [user._id],
          members: [user._id],
        }], { session });
      }
    }

    user.isVerified = true;
    await user.save({ session });
    await OTP.deleteOne({ _id: otpRecord._id }).session(session);
    await session.commitTransaction();

    const token = generateToken(user);
    const safeUser = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      college: user.college,
      department: user.department,
      programme: user.programme,
      year: user.year,
      designation: user.designation,
      photoUrl: user.photoUrl,
      isVerified: user.isVerified,
      status: user.status,
    };

    return res.status(200).json({
      message: "Registration and email verification successful!",
      token,
      user: safeUser,
    });
  } catch (error) {
    if (session?.inTransaction()) await session.abortTransaction();
    console.error("OTP verification error:", error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "A club with this organization name already exists in your college." });
    }
    return res.status(500).json({ message: "Email verification failed." });
  } finally {
    if (session) await session.endSession();
  }
};

// Resend Email Verification OTP
export const resendOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Please provide your email address.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
      isVerified: false,
    });

    if (!user) {
      return res.status(404).json({
        message: "No pending email verification found.",
      });
    }

    const otp = generateOTP();
    const otpHash = await hashOTP(otp);

    await OTP.deleteMany({
      email: normalizedEmail,
      purpose: "email-verification",
    });

    await OTP.create({
      email: normalizedEmail,
      otpHash,
      purpose: "email-verification",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    await sendEmail(
      normalizedEmail,
      "Swish Email Verification OTP",
      `<h2>Your Swish verification code is ${otp}</h2>
       <p>This code expires in 5 minutes.</p>`
    );

    return res.status(200).json({
      message: "A new verification OTP has been sent.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    return res.status(500).json({
      message: "Unable to resend OTP. Please try again.",
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Find user and include password for comparison
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    // Check email verification
    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in.",
      });
    }

    
    // Check account status
      if (user.status === "blocked") {
        return res.status(403).json({
          message: "Your account has been blocked. Please contact your college Admin.",
        });
    }

      // Reactivate voluntarily deactivated accounts after successful password verification
        if (user.status === "deactivated") {
              user.status = "active";
    } else if (user.status !== "active") {
            return res.status(403).json({
                message: "Your account is not active.",
              });
    }


    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate JWT
    const token = generateToken(user);

    const safeUser = {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    college: user.college,
    department: user.department,
    programme: user.programme,
    year: user.year,
    designation: user.designation,
    photoUrl: user.photoUrl,
    isVerified: user.isVerified,
    status: user.status,
    };

    return res.status(200).json({
    message: "Login successful!",
    token,
    user: safeUser,
    });

  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Login failed. Please try again.",
    });
  }
};


export const getMe = async (req, res) => {
  try {
    if (!/^@[a-z0-9._]{3,30}$/i.test(req.user.username || "")) {
      await req.user.save();
    }
    res.status(200).json({
      message: "User details fetched successfully.",
      user: req.user,
    });
  } catch (error) {
    console.error("Get user error:", error);

    res.status(500).json({
      message: "Unable to fetch user details.",
    });
  }
};

export const updateMe = async (req, res) => {
  try {
    const { fullName, programme, department, year, bio, username } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (fullName !== undefined) user.fullName = fullName.trim();
    if (programme !== undefined) user.programme = programme;
    if (department !== undefined) user.department = department.trim();
    if (year !== undefined) user.year = year.trim();
    if (bio !== undefined) user.bio = bio.trim();
    if (username !== undefined) {
      const normalizedUsername = String(username).trim().toLowerCase();
      if (!/^@[a-z0-9._]{3,30}$/.test(normalizedUsername)) {
        return res.status(400).json({ message: "Username must start with @ and contain 3-30 letters, numbers, dots or underscores after it." });
      }
      user.username = normalizedUsername;
    }

    await user.save();

    const safeUser = {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      programme: user.programme,
      department: user.department,
      year: user.year,
      designation: user.designation,
      bio: user.bio,
      username: user.username,
      college: user.college,
      isVerified: user.isVerified,
      status: user.status,
    };

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: safeUser,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "This username is already taken.",
      });
    }

    return res.status(500).json({
      message: "Unable to update profile.",
    });
  }
};


export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const user = await User.findOne({
      email: normalizedEmail,
      isVerified: true,
    });

    const message =
      "If this email is registered, a password reset OTP will be sent.";

    if (!user) {
      return res.status(200).json({ message });
    }

    // Generate a secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // Hash the OTP before storing it
    const otpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    // Remove any previous password-reset OTP
    await OTP.deleteMany({
      email: normalizedEmail,
      purpose: "password-reset",
    });

    // Store the new OTP with a 10-minute expiry
    await OTP.create({
      email: normalizedEmail,
      otpHash,
      purpose: "password-reset",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    // Send OTP to the registered email
    await sendEmail(
      normalizedEmail,
      "Swish Password Reset OTP",
      `<h2>Password Reset Request</h2>
       <p>Your Swish password reset OTP is:</p>
       <h1>${otp}</h1>
       <p>This OTP expires in 10 minutes.</p>
       <p>If you did not request this, ignore this email.</p>`
    );

    return res.status(200).json({ message });

  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Unable to process your request.",
    });
  }
};

export const verifyPasswordResetOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required.",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        message: "Please enter a valid 6-digit OTP.",
      });
    }

    // Find the password-reset OTP
    const otpRecord = await OTP.findOne({
      email: normalizedEmail,
      purpose: "password-reset",
    });

    if (!otpRecord || otpRecord.expiresAt <= new Date()) {
      return res.status(400).json({
        message: "OTP is invalid or has expired.",
      });
    }

    // Hash the entered OTP and compare it
    const enteredOtpHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    if (enteredOtpHash !== otpRecord.otpHash) {
      return res.status(400).json({
        message: "Incorrect OTP. Please try again.",
      });
    }

    // Find the verified account
    const user = await User.findOne({
      email: normalizedEmail,
      isVerified: true,
    });

    if (!user) {
      return res.status(400).json({
        message: "Unable to verify this account.",
      });
    }

    // Generate a temporary password-reset token
    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    // Delete the OTP after successful verification
    await OTP.deleteOne({ _id: otpRecord._id });

    return res.status(200).json({
      message: "OTP verified successfully.",
      resetToken,
    });

  } catch (error) {
    console.error("Password reset OTP verification error:", error);

    return res.status(500).json({
      message: "Unable to verify OTP. Please try again.",
    });
  }
};


// Reset Password

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.body;
    const { password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Reset token and new password are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long.",
      });
    }

    // Hash the reset token
    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    // Find account with a valid reset token
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() },
    }).select("+password");

    if (!user) {
      return res.status(400).json({
        message: "Reset session is invalid or has expired. Please verify your OTP again.",
      });
    }

    // Check whether the new password is the same as the old password
    const isSamePassword = await bcrypt.compare(
      password,
      user.password
    );

    if (isSamePassword) {
      return res.status(400).json({
        message: "Your new password must be different from your current password.",
      });
    }

    // Update password (User model pre-save middleware hashes it)
    user.password = password;

    // Clear reset token after successful use
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Password reset successfully. Please log in.",
    });

  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
};

