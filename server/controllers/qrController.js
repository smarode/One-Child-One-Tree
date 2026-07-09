const { getRegistrationQr, generateRegistrationQr } = require("../services/qrCodeService");

const getQr = async (_req, res) => {
  try {
    const qr = await getRegistrationQr();
    res.json(qr);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to load registration QR code" });
  }
};

const regenerateQr = async (_req, res) => {
  try {
    const qr = await generateRegistrationQr();
    res.json({ message: "Registration QR code regenerated", ...qr });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to regenerate QR code" });
  }
};

module.exports = { getQr, regenerateQr };
