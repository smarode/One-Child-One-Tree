const express = require("express");
const router = express.Router();
const {
  getAdmins,
  getAdmin,
  addAdmin,
  editAdmin,
  removeAdmin,
  login,
} = require("../controllers/adminController");

router.post("/login", login);
router.get("/", getAdmins);
router.get("/:id", getAdmin);
router.post("/", addAdmin);
router.put("/:id", editAdmin);
router.delete("/:id", removeAdmin);

module.exports = router;
