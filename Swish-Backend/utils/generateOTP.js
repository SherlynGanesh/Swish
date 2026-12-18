
import crypto from "crypto";
import bcrypt from "bcryptjs";

const generateOTP = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

const hashOTP = async (otp) => {
  return bcrypt.hash(otp, 10);
};

const verifyOTP = async (otp, otpHash) => {
  return bcrypt.compare(otp, otpHash);
};

export { generateOTP, hashOTP, verifyOTP };
