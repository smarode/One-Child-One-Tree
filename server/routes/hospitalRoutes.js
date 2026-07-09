const express = require("express");
const router = express.Router();
const {
  getHospitals,
  getHospital,
  addHospital,
  editHospital,
  removeHospital,
} = require("../controllers/hospitalController");

router.get("/", getHospitals);
router.get("/:id", getHospital);
router.post("/", addHospital);
router.put("/:id", editHospital);
router.delete("/:id", removeHospital);

module.exports = router;
