const express = require("express");

const multer = require("multer");

const router = express.Router();

const { uploadTreePhoto } = require("../middleware/upload");

const {

  getTrees,

  getTree,

  addTree,

  editTree,

  removeTree,

  uploadPlantingPhotoHandler,

  sendPlantingMessage,
} = require("../controllers/treeController");



const handlePhotoUpload = (req, res, next) => {

  uploadTreePhoto.single("photo")(req, res, (err) => {

    if (!err) return next();

    if (err instanceof multer.MulterError) {

      const message =

        err.code === "LIMIT_FILE_SIZE"

          ? "Image must be 5 MB or smaller"

          : err.message;

      return res.status(400).json({ error: message });

    }

    return res.status(400).json({ error: err.message || "Invalid image upload" });

  });

};



router.get("/", getTrees);

router.put("/:id/photo", handlePhotoUpload, uploadPlantingPhotoHandler);

router.put("/:id/send-message", sendPlantingMessage);

router.get("/:id", getTree);

router.post("/", addTree);

router.put("/:id", editTree);

router.delete("/:id", removeTree);



module.exports = router;


