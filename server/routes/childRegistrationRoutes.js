const express = require("express");
const router = express.Router();
const {
  getRegistrations,
  getRegistration,
  addRegistration,
  editRegistration,
  removeRegistration,
} = require("../controllers/childRegistrationController");

router.get("/", getRegistrations);
router.get("/:id", getRegistration);
router.post("/", addRegistration);
router.put("/:id", editRegistration);
router.delete("/:id", removeRegistration);

module.exports = router;
