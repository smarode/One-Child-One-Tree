const ChildRegistration = require("../models/childRegistrationModel");

const ALLOWED_STATUSES = [
  "Pending",
  "Assigned",
  "Send Message",
  "Rejected",
  "Tree Planted",
  "Completed",
];

const REQUIRED_FIELDS = [
  "hospital_id",
  "date_of_birth",
  "parent_name",
  "phone",
  "city",
  "selected_tree_species",
];

const getRegistrations = async (req, res) => {
  try {
    const registrations = await ChildRegistration.getAllRegistrations();
    res.json(registrations);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch registrations" });
  }
};

const getRegistration = async (req, res) => {
  try {
    const registration = await ChildRegistration.getRegistrationById(req.params.id);
    if (!registration) {
      return res.status(404).json({ error: "Registration not found" });
    }
    res.json(registration);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to fetch registration" });
  }
};

const addRegistration = async (req, res) => {
  try {
    const missing = REQUIRED_FIELDS.filter(
      (f) => req.body[f] === undefined || req.body[f] === null || req.body[f] === ""
    );
    if (missing.length > 0) {
      return res
        .status(400)
        .json({ error: `Missing required field(s): ${missing.join(", ")}` });
    }
    if (req.body.status && !ALLOWED_STATUSES.includes(req.body.status)) {
      return res
        .status(400)
        .json({ error: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });
    }

    const { registration, tree } =
      await ChildRegistration.createRegistrationWithTree(req.body);
    res.status(201).json({ ...registration, tree });
  } catch (err) {
    console.error(err.message);
    if (err.code === "23503") {
      return res.status(400).json({ error: "Invalid hospital_id: no such hospital" });
    }
    if (err.code === "23514") {
      return res.status(400).json({ error: "Value violates a database check constraint" });
    }
    res.status(500).json({ error: "Failed to create registration" });
  }
};

const editRegistration = async (req, res) => {
  try {
    if (req.body.status && !ALLOWED_STATUSES.includes(req.body.status)) {
      return res
        .status(400)
        .json({ error: `Invalid status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });
    }

    if (req.body.status === "Assigned" && !req.body.assigned_volunteer_id) {
      return res.status(400).json({
        error: "assigned_volunteer_id is required when assigning a volunteer",
      });
    }

    if (req.body.status === "Tree Planted") {
      const existing = await ChildRegistration.getRegistrationById(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Registration not found" });
      }
      if (existing.status !== "Send Message") {
        return res.status(400).json({
          error: "Registration must be in Send Message status before marking Tree Planted",
        });
      }
    }

    const registration = await ChildRegistration.updateRegistration(req.params.id, req.body);
    if (!registration) {
      return res.status(404).json({ error: "Registration not found" });
    }
    res.json(registration);
  } catch (err) {
    console.error(err.message);
    if (err.code === "23503") {
      return res.status(400).json({ error: "Invalid hospital_id: no such hospital" });
    }
    if (err.code === "23514") {
      return res.status(400).json({ error: "Value violates a database check constraint" });
    }
    res.status(500).json({ error: "Failed to update registration" });
  }
};

const removeRegistration = async (req, res) => {
  try {
    const registration = await ChildRegistration.deleteRegistration(req.params.id);
    if (!registration) {
      return res.status(404).json({ error: "Registration not found" });
    }
    res.json({ message: "Registration deleted", registration });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to delete registration" });
  }
};

module.exports = {
  getRegistrations,
  getRegistration,
  addRegistration,
  editRegistration,
  removeRegistration,
};
