const TreeSpecies = require("../models/treeSpeciesModel");

const handleDbError = (err, res) => {
  console.error(err.message);
  if (err.code === "23505") {
    return res.status(409).json({ error: "species_name already exists" });
  }
  return res.status(500).json({ error: "Tree species operation failed" });
};

const getSpeciesList = async (req, res) => {
  try {
    const species = await TreeSpecies.getActiveSpecies();
    res.json(species);
  } catch (err) {
    handleDbError(err, res);
  }
};

const getAllSpecies = async (req, res) => {
  try {
    res.json(await TreeSpecies.getAllSpecies());
  } catch (err) {
    handleDbError(err, res);
  }
};

const getSpecies = async (req, res) => {
  try {
    const species = await TreeSpecies.getSpeciesById(req.params.id);
    if (!species) return res.status(404).json({ error: "Tree species not found" });
    res.json(species);
  } catch (err) {
    handleDbError(err, res);
  }
};

const addSpecies = async (req, res) => {
  try {
    const { species_name } = req.body;
    if (!species_name || !species_name.trim()) {
      return res.status(400).json({ error: "species_name is required" });
    }
    const species = await TreeSpecies.createSpecies(req.body);
    res.status(201).json(species);
  } catch (err) {
    handleDbError(err, res);
  }
};

const editSpecies = async (req, res) => {
  try {
    const species = await TreeSpecies.updateSpecies(req.params.id, req.body);
    if (!species) return res.status(404).json({ error: "Tree species not found" });
    res.json(species);
  } catch (err) {
    handleDbError(err, res);
  }
};

const removeSpecies = async (req, res) => {
  try {
    const species = await TreeSpecies.deleteSpecies(req.params.id);
    if (!species) return res.status(404).json({ error: "Tree species not found" });
    res.json({ message: "Tree species deleted", species });
  } catch (err) {
    handleDbError(err, res);
  }
};

module.exports = {
  getSpeciesList,
  getAllSpecies,
  getSpecies,
  addSpecies,
  editSpecies,
  removeSpecies,
};
