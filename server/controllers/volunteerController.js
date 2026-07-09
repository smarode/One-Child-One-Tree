const Volunteer = require("../models/volunteerModel");

const handleDbError = (err, res) => {
  console.error(err.message);
  if (err.code === "23503") {
    return res.status(400).json({
      error: "Cannot delete volunteer assigned to registrations",
    });
  }
  return res.status(500).json({ error: "Volunteer operation failed" });
};

const getVolunteers = async (req, res) => {
  try {
    res.json(await Volunteer.getActiveVolunteers());
  } catch (err) {
    handleDbError(err, res);
  }
};

const getAllVolunteers = async (req, res) => {
  try {
    res.json(await Volunteer.getAllVolunteers());
  } catch (err) {
    handleDbError(err, res);
  }
};

const getVolunteer = async (req, res) => {
  try {
    const volunteer = await Volunteer.getVolunteerById(req.params.id);
    if (!volunteer) return res.status(404).json({ error: "Volunteer not found" });
    res.json(volunteer);
  } catch (err) {
    handleDbError(err, res);
  }
};

const addVolunteer = async (req, res) => {
  try {
    const { full_name } = req.body;
    if (!full_name || !full_name.trim()) {
      return res.status(400).json({ error: "full_name is required" });
    }
    const volunteer = await Volunteer.createVolunteer(req.body);
    res.status(201).json(volunteer);
  } catch (err) {
    handleDbError(err, res);
  }
};

const editVolunteer = async (req, res) => {
  try {
    const volunteer = await Volunteer.updateVolunteer(req.params.id, req.body);
    if (!volunteer) return res.status(404).json({ error: "Volunteer not found" });
    res.json(volunteer);
  } catch (err) {
    handleDbError(err, res);
  }
};

const removeVolunteer = async (req, res) => {
  try {
    const volunteer = await Volunteer.deleteVolunteer(req.params.id);
    if (!volunteer) return res.status(404).json({ error: "Volunteer not found" });
    res.json({ message: "Volunteer deleted", volunteer });
  } catch (err) {
    handleDbError(err, res);
  }
};

const getVolunteerAssignments = async (req, res) => {
  try {
    const volunteer = await Volunteer.getVolunteerById(req.params.id);
    if (!volunteer) return res.status(404).json({ error: "Volunteer not found" });
    const assignments = await Volunteer.getVolunteerAssignments(req.params.id);
    res.json({ volunteer, assignments });
  } catch (err) {
    handleDbError(err, res);
  }
};

module.exports = {
  getVolunteers,
  getAllVolunteers,
  getVolunteer,
  addVolunteer,
  editVolunteer,
  removeVolunteer,
  getVolunteerAssignments,
};
