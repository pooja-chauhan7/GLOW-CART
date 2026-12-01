import { randomInt, createHash } from "node:crypto";
import User from "../models/user.js";
import sendEmail from "../utils/mailer.js";

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Please enter your email address.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
      isVerified: true,
    });

    const message =
      "If a verified account exists, a password reset OTP will be sent to its email.";

    if (!user) {
      return res.status(200).json({ message });
    }

    const otp = randomInt(100000, 1000000).toString();

    user.resetOtpHash = createHash("sha256")
      .update(otp)
      .digest("hex");

    user.resetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await user.save();

    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "Glow Cart - Password Reset OTP",
        text: `Your Glow Cart password reset OTP is ${otp}. It expires in 10 minutes. Do not share this code with anyone.`,
        html: `
          <div style="font-family:Arial,sans-serif;padding:24px;color:#333">
            <h2 style="color:#e91e63">Glow Cart</h2>
            <p>Use this OTP to reset your password.</p>
            <h1 style="letter-spacing:8px;color:#e91e63">${otp}</h1>
            <p>This OTP expires in 10 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      user.resetOtpHash = null;
      user.resetOtpExpiresAt = null;
      await user.save();

      console.error("Reset OTP email error:", emailError.message);

      return res.status(502).json({
        message: "OTP email could not be sent. Please try again.",
      });
    }

    return res.status(200).json({ message });
  } catch (error) {
    console.error("Forgot password error:", error.message);

    return res.status(500).json({
      message: "Could not process password reset request.",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      typeof newPassword !== "string" ||
      !email.trim() ||
      !/^\d{6}$/.test(otp) ||
      newPassword.length < 8
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email, 6-digit OTP and password (minimum 8 characters) are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
      isVerified: true,
    });

    if (
      !user ||
      !user.resetOtpHash ||
      !user.resetOtpExpiresAt ||
      user.resetOtpExpiresAt < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Please request a new one.",
      });
    }

    const submittedHash = createHash("sha256")
      .update(otp)
      .digest("hex");

    if (submittedHash !== user.resetOtpHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP.",
      });
    }

    const bcrypt = await import("bcrypt");
    user.password = await bcrypt.default.hash(newPassword, 10);

    user.resetOtpHash = null;
    user.resetOtpExpiresAt = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successfully. Please login.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not reset password.",
    });
  }
};

export { forgotPassword, resetPassword };