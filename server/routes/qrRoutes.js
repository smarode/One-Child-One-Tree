const express = require("express");
const router = express.Router();
const { getQr, regenerateQr } = require("../controllers/qrController");

router.get("/registration", getQr);
router.post("/registration/regenerate", regenerateQr);

module.exports = router;
