const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

function signToken(user) {
  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
      studentId: user.studentId || "",
      department: user.department || "",
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

async function register(req, res) {
  const { name, email, password, studentId, department } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  // Only students can register in this system.
  if (!studentId || !department) {
    return res.status(400).json({ message: "Student ID and department are required" });
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) return res.status(409).json({ message: "Email already registered" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hashed,
    role: "Student",
    studentId,
    department,
  });

  const token = signToken(user);
  return res.status(201).json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId, department: user.department },
  });
}

async function login(req, res) {
  const { email, password, role } = req.body || {};
  if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  // If a role was explicitly chosen on the login form, enforce it.
  if (role === "Admin" && user.role !== "Admin") {
    return res.status(403).json({ message: "You are not an admin. Please choose Student to login." });
  }
  if (role === "Student" && user.role !== "Student") {
    return res.status(403).json({ message: "Please choose Admin to login with these credentials." });
  }

  const token = signToken(user);
  return res.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role, studentId: user.studentId, department: user.department },
  });
}

module.exports = { register, login };

