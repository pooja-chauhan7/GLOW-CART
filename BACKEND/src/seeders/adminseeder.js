import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import User from "../models/user.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = "";
    const existingAdmin = await User.findOne({ email });

    if (existingAdmin) {
      console.log("Admin already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash("Admin@123", 10);

    await User.create({
      name: "Glow Cart Admin",
      email,
      password: hashedPassword,
      role: "admin",
      isVerified:true,
    });

    console.log("Admin created successfully");
  } catch (error) {
    console.error("Seeder error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();