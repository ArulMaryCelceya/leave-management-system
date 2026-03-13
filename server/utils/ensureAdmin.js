const bcrypt = require("bcryptjs");
const User = require("../models/User");

const DEFAULT_ADMIN_EMAIL = "admin@gmail.com";
const DEFAULT_ADMIN_PASSWORD = "admin@hod";

async function ensureDefaultAdmin() {
  const exists = await User.findOne({ email: DEFAULT_ADMIN_EMAIL });
  if (exists) return;

  const hashed = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
  await User.create({
    name: "HOD Admin",
    email: DEFAULT_ADMIN_EMAIL,
    password: hashed,
    role: "Admin",
  });

  // eslint-disable-next-line no-console
  console.log("Default admin created: admin@gmail.com / admin@hod");
}

module.exports = { ensureDefaultAdmin, DEFAULT_ADMIN_EMAIL };

