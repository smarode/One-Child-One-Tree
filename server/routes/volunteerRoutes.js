const express = require("express");
const router = express.Router();
const {
  getVolunteers,
  getAllVolunteers,
  getVolunteer,
  addVolunteer,
  editVolunteer,
  removeVolunteer,
  getVolunteerAssignments,
} = require("../controllers/volunteerController");

router.get("/", getVolunteers);
router.get("/all", getAllVolunteers);
router.get("/:id/assignments", getVolunteerAssignments);
router.get("/:id", getVolunteer);
router.post("/", addVolunteer);
router.put("/:id", editVolunteer);
router.delete("/:id", removeVolunteer);

module.exports = router;
