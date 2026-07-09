const Hospital = require("../models/hospitalModel");

const getHospitals = async (req, res) => {
  try {
    const hospitals = await Hospital.getAllHospitals();
    res.json(hospitals);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch hospitals" });
  }
};

const getHospital = async (req, res) => {
  try {
    const hospital = await Hospital.getHospitalById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ error: "Hospital not found" });
    }
    res.json(hospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch hospital" });
  }
};

const addHospital = async (req, res) => {
  try {
    const { hospital_name } = req.body;
    if (!hospital_name || !hospital_name.trim()) {
      return res.status(400).json({ error: "hospital_name is required" });
    }
    const hospital = await Hospital.createHospital(req.body);
    res.status(201).json(hospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to create hospital" });
  }
};

const editHospital = async (req, res) => {
  try {
    const hospital = await Hospital.updateHospital(req.params.id, req.body);
    if (!hospital) {
      return res.status(404).json({ error: "Hospital not found" });
    }
    res.json(hospital);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to update hospital" });
  }
};

const removeHospital = async (req, res) => {
  try {
    const hospital = await Hospital.deleteHospital(req.params.id);
    if (!hospital) {
      return res.status(404).json({ error: "Hospital not found" });
    }
    res.json({ message: "Hospital deleted", hospital });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to delete hospital" });
  }
};

module.exports = {
  getHospitals,
  getHospital,
  addHospital,
  editHospital,
  removeHospital,
};
