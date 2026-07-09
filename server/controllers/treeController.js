const path = require("path");

const fs = require("fs");

const Tree = require("../models/treeModel");

const ChildRegistration = require("../models/childRegistrationModel");

const WhatsApp = require("../services/whatsappService");

const ALLOWED_STATUSES = ["Planted", "Growing", "Healthy", "Needs Attention", "Dead"];

const REQUIRED_FIELDS = ["registration_id", "tree_species", "location_name"];



const clientDir = path.join(__dirname, "..", "..", "client");



const photoPathFromUrl = (photoUrl) => {

  if (!photoUrl) return null;

  const relativePath = photoUrl.replace(/^\//, "");

  return path.join(clientDir, relativePath);

};



const handleDbError = (err, res) => {

  console.error(err.message);

  if (err.code === "23503") {

    return res.status(400).json({ error: "Invalid registration_id: no such registration" });

  }

  if (err.code === "23514") {

    return res.status(400).json({ error: "Value violates a database check constraint" });

  }

  return res.status(500).json({ error: "Tree operation failed" });

};



const getTrees = async (req, res) => {

  try {

    res.json(await Tree.getAllTrees());

  } catch (err) {

    handleDbError(err, res);

  }

};



const getTree = async (req, res) => {

  try {

    const tree = await Tree.getTreeById(req.params.id);

    if (!tree) return res.status(404).json({ error: "Tree not found" });

    res.json(tree);

  } catch (err) {

    handleDbError(err, res);

  }

};



const addTree = async (req, res) => {

  try {

    const missing = REQUIRED_FIELDS.filter(

      (f) => req.body[f] === undefined || req.body[f] === null || req.body[f] === ""

    );

    if (missing.length > 0) {

      return res.status(400).json({ error: `Missing required field(s): ${missing.join(", ")}` });

    }

    if (req.body.tree_status && !ALLOWED_STATUSES.includes(req.body.tree_status)) {

      return res.status(400).json({ error: `Invalid tree_status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });

    }

    const tree = await Tree.createTree(req.body);

    res.status(201).json(tree);

  } catch (err) {

    handleDbError(err, res);

  }

};



const editTree = async (req, res) => {

  try {

    if (req.body.tree_status && !ALLOWED_STATUSES.includes(req.body.tree_status)) {

      return res.status(400).json({ error: `Invalid tree_status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });

    }

    const tree = await Tree.updateTree(req.params.id, req.body);

    if (!tree) return res.status(404).json({ error: "Tree not found" });

    res.json(tree);

  } catch (err) {

    handleDbError(err, res);

  }

};



const removeTree = async (req, res) => {

  try {

    const tree = await Tree.deleteTree(req.params.id);

    if (!tree) return res.status(404).json({ error: "Tree not found" });

    res.json({ message: "Tree deleted", tree });

  } catch (err) {

    handleDbError(err, res);

  }

};



const uploadPlantingPhotoHandler = async (req, res) => {

  try {

    if (!req.file) {

      return res.status(400).json({ error: "Planting photo is required" });

    }



    const tree = await Tree.getTreeById(req.params.id);

    if (!tree) return res.status(404).json({ error: "Tree not found" });



    const registration = await ChildRegistration.getRegistrationById(tree.registration_id);

    if (!registration) {

      return res.status(404).json({ error: "Registration not found" });

    }

    if (registration.status !== "Assigned") {

      return res.status(400).json({

        error: "Photo can only be uploaded for assigned registrations",

      });

    }



    const photoUrl = `/uploads/trees/${req.file.filename}`;

    await Tree.uploadPlantingPhoto(req.params.id, {
      plantedBy: req.body.planted_by,
      photoUrl,
    });

    const updatedTree = await Tree.markSendMessageComplete(req.params.id);

    res.json({
      message: "Planting photo uploaded. Registration marked as Tree Planted.",
      tree: updatedTree,
      registration_status: "Tree Planted",
    });

  } catch (err) {

    console.error(err.message);

    res.status(500).json({ error: err.message || "Failed to upload planting photo" });

  }

};



const sendPlantingMessage = async (req, res) => {
  try {
    const tree = await Tree.getTreeById(req.params.id);
    if (!tree) return res.status(404).json({ error: "Tree not found" });

    const registration = await ChildRegistration.getRegistrationById(tree.registration_id);
    if (!registration) {
      return res.status(404).json({ error: "Registration not found" });
    }
    if (!["Assigned", "Send Message", "Tree Planted"].includes(registration.status)) {
      return res.status(400).json({
        error: "WhatsApp message can only be sent after a tree is assigned",
      });
    }
    if (!tree.photo_url) {
      return res.status(400).json({ error: "Upload a planting photo before sending the message" });
    }

    if (!WhatsApp.isConfigured()) {
      return res.status(500).json({
        error:
          "WhatsApp is not configured. Add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID to server/.env",
      });
    }

    const whatsappResult = await WhatsApp.sendTreePlantedMessage({
      phone: registration.phone,
      parentName: registration.parent_name,
    });

    const updatedTree = await Tree.markWhatsAppSent(req.params.id);

    res.json({
      message: `Tree planted message sent to ${registration.phone}`,
      tree: updatedTree,
      registration_status: registration.status,
      whatsapp_sent: true,
      whatsapp: whatsappResult,
      notification: {
        parent_name: registration.parent_name,
        phone: registration.phone,
      },
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message || "Failed to send WhatsApp message" });
  }
};

module.exports = {
  getTrees,
  getTree,
  addTree,
  editTree,
  removeTree,
  uploadPlantingPhotoHandler,
  sendPlantingMessage,
};


