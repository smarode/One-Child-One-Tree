const express = require("express");
const router = express.Router();
const {
  getSpeciesList,
  getAllSpecies,
  getSpecies,
  addSpecies,
  editSpecies,
  removeSpecies,
} = require("../controllers/treeSpeciesController");

router.get("/", getSpeciesList);
router.get("/all", getAllSpecies);
router.get("/:id", getSpecies);
router.post("/", addSpecies);
router.put("/:id", editSpecies);
router.delete("/:id", removeSpecies);

module.exports = router;
