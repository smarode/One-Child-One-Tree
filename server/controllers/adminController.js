const bcrypt = require("bcryptjs");
const Admin = require("../models/adminModel");

const SALT_ROUNDS = 10;

const handleDbError = (err, res) => {
  console.error(err.message);
  if (err.code === "23505") {
    return res.status(409).json({ error: "email already exists" });
  }
  return res.status(500).json({ error: "Admin operation failed" });
};

const getAdmins = async (req, res) => {
  try {
    res.json(await Admin.getAllAdmins());
  } catch (err) {
    handleDbError(err, res);
  }
};

const getAdmin = async (req, res) => {
  try {
    const admin = await Admin.getAdminById(req.params.id);
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json(admin);
  } catch (err) {
    handleDbError(err, res);
  }
};

const addAdmin = async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;
    if (!full_name || !email || !password) {
      return res.status(400).json({ error: "full_name, email and password are required" });
    }
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const admin = await Admin.createAdmin({ full_name, email, password_hash, role });
    res.status(201).json(admin);
  } catch (err) {
    handleDbError(err, res);
  }
};

const editAdmin = async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;
    let password_hash;
    if (password) {
      password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    }
    const admin = await Admin.updateAdmin(req.params.id, { full_name, email, password_hash, role });
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json(admin);
  } catch (err) {
    handleDbError(err, res);
  }
};

const removeAdmin = async (req, res) => {
  try {
    const admin = await Admin.deleteAdmin(req.params.id);
    if (!admin) return res.status(404).json({ error: "Admin not found" });
    res.json({ message: "Admin deleted", admin });
  } catch (err) {
    handleDbError(err, res);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email and password are required" });
    }
    const admin = await Admin.getAdminByEmail(email);
    if (!admin) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const match = await bcrypt.compare(password, admin.password_hash);
    if (!match) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    res.json({
      message: "Login successful",
      admin: {
        admin_id: admin.admin_id,
        full_name: admin.full_name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    handleDbError(err, res);
  }
};

module.exports = { getAdmins, getAdmin, addAdmin, editAdmin, removeAdmin, login };
