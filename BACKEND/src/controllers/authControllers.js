
import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomInt, createHash } from "node:crypto";
import {
  sendOtpEmail,
  sendWelcomeEmail,
  sendLoginEmail,
} from "../utils/emailService.js";

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: existingUser.isVerified
          ? "Email already registered. Please login."
          : "Email already registered but not verified. Please resend OTP.",
      });
    }

    const otp = randomInt(100000, 1000000).toString();

    const otpHash = createHash("sha256")
      .update(otp)
      .digest("hex");

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      isVerified: false,
      otpHash,
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      role: "user",
    });

    try {
      await sendOtpEmail(normalizedEmail, otp);
    } catch (emailError) {
      await User.deleteOne({ _id: user._id });

      console.error("OTP email error:", emailError.message);

      return res.status(502).json({
        success: false,
        message: "OTP email could not be sent. Please try again.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "OTP sent successfully. Please verify your email.",
      email: normalizedEmail,
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};


// ================= LOGIN USER =================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Server authentication configuration is missing",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    // Temporary login debugging
    console.log("LOGIN DEBUG:", {
      emailFound: Boolean(user),
      isVerified: user?.isVerified,
      hasPassword: Boolean(user?.password),
      role: user?.role,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    console.log("PASSWORD MATCH:", isPasswordCorrect);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.role) {
      return res.status(403).json({
        success: false,
        message: "User role is not configured",
      });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    try {
      await sendLoginEmail(user);
    } catch (emailError) {
      console.error("Login email error:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};


// ================= VERIFY OTP =================

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (
      typeof email !== "string" ||
      typeof otp !== "string" ||
      !email.trim() ||
      !/^\d{6}$/.test(otp)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid email and 6-digit OTP are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found. Please register again.",
      });
    }

    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: "Email is already verified. Please login.",
      });
    }

    if (
      !user.otpHash ||
      !user.otpExpiresAt ||
      user.otpExpiresAt < new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP.",
      });
    }

    const submittedOtpHash = createHash("sha256")
      .update(otp)
      .digest("hex");

    if (submittedOtpHash !== user.otpHash) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;

    await user.save();

    try {
      await sendWelcomeEmail(user);
    } catch (emailError) {
      console.error("Welcome email error:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      message: "Email verified successfully! Please login.",
    });

  } catch (error) {
    console.error("OTP verification error:", error.message);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

const getAllCustomers = async (req, res) => {
  try {
    const customers = await User.aggregate([
      {
        $match: { role: "user" },
      },
      {
        $lookup: {
          from: "orders",
          localField: "_id",
          foreignField: "user",
          as: "orders",
        },
      },
      {
        $addFields: {
          totalOrders: { $size: "$orders" },
          totalSpent: {
            $sum: "$orders.total",
          },
        },
      },
      {
        $project: {
          password: 0,
          otpHash: 0,
          otpExpiresAt: 0,
          orders: 0,
        },
      },
      {
        $sort: { createdAt: -1 },
      },
    ]);

    return res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error) {
    console.error("Get customers error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers",
    });
  }
};
export {
  registerUser,
  loginUser,
  verifyOtp,
  getAllCustomers,
};