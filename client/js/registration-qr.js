const API_BASE = "/api";

const alertBox = document.getElementById("alert");
const qrCard = document.getElementById("qr-card");
const qrImageEl = document.getElementById("qr-image");
const printBtn = document.getElementById("print-btn");

function showAlert(message, type = "error") {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type} show`;
}

async function loadRegistrationQr() {
  try {
    const res = await fetch(`${API_BASE}/qr/registration`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to load QR code");

    qrImageEl.src = data.qrCodePath;
    qrCard.style.display = "block";
  } catch (err) {
    showAlert(err.message);
  }
}

printBtn.addEventListener("click", () => window.print());

loadRegistrationQr();
