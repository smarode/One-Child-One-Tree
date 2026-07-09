const fs = require("fs");
const path = require("path");
const QRCode = require("qrcode");

const qrDir = path.join(__dirname, "..", "..", "client", "uploads", "qr-codes");
const qrFileName = "registration-qr.png";
const qrFilePath = path.join(qrDir, "registration-qr.png");
const qrPublicPath = `/uploads/qr-codes/${qrFileName}`;

fs.mkdirSync(qrDir, { recursive: true });

const getPublicBaseUrl = () => {
  const base = process.env.APP_PUBLIC_URL || `http://localhost:${process.env.PORT || 5000}`;
  return base.replace(/\/$/, "");
};

const buildRegistrationUrl = () => `${getPublicBaseUrl()}/child-registration.html`;

const generateRegistrationQr = async () => {
  const registrationUrl = buildRegistrationUrl();

  await QRCode.toFile(qrFilePath, registrationUrl, {
    type: "png",
    width: 512,
    margin: 2,
    color: { dark: "#1b4332", light: "#ffffff" },
  });

  return {
    registrationUrl,
    qrCodePath: qrPublicPath,
  };
};

const getRegistrationQr = async () => {
  if (!fs.existsSync(qrFilePath)) {
    return generateRegistrationQr();
  }

  return {
    registrationUrl: buildRegistrationUrl(),
    qrCodePath: qrPublicPath,
  };
};

module.exports = {
  buildRegistrationUrl,
  generateRegistrationQr,
  getRegistrationQr,
};
