const API_BASE = "/api";

const form = document.getElementById("registration-form");
const hospitalSelect = document.getElementById("hospital_id");
const alertBox = document.getElementById("alert");
const submitBtn = document.getElementById("submit-btn");
const formCard = document.getElementById("form-card");
const successCard = document.getElementById("success-card");
const successDetails = document.getElementById("success-details");
const treeSpeciesSelect = document.getElementById("selected_tree_species");
const registrationFeeEl = document.getElementById("registration-fee");
const paymentTestHintEl = document.getElementById("payment-test-hint");

let paymentConfig = { enabled: false, amount: 500, currency: "INR", keyId: null };

function showAlert(message, type = "error") {
  alertBox.textContent = message;
  alertBox.className = `alert alert-${type} show`;
}

function hideAlert() {
  alertBox.className = "alert";
  alertBox.textContent = "";
}

function formatCurrency(amount, currency = "INR") {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function showTestPaymentHint() {
  if (!paymentTestHintEl || !paymentConfig.keyId?.startsWith("rzp_test_")) return;

  paymentTestHintEl.hidden = false;
  paymentTestHintEl.innerHTML =
    "<strong>Test mode (desktop):</strong> UPI ID entry may not appear on this page. " +
    "Use <strong>Netbanking</strong> (pick any bank → click Success) or Indian test card " +
    "<code>5267 3181 8797 5449</code> (any future expiry, any CVV). " +
    "International cards are not supported.";
}

function formatPaymentError(message) {
  if (/international cards are not supported/i.test(message)) {
    return (
      "International cards are not supported. Use Netbanking or an Indian debit/credit card. " +
      "For live payments from abroad, enable International Cards in your Razorpay Dashboard."
    );
  }
  if (/no successful payment found/i.test(message)) {
    return "Payment was not completed. Registration was not saved.";
  }
  return message;
}

async function loadPaymentConfig() {
  try {
    const res = await fetch(`${API_BASE}/payments/config`);
    if (!res.ok) throw new Error("Could not load payment config");
    paymentConfig = await res.json();
    if (registrationFeeEl) {
      registrationFeeEl.textContent = formatCurrency(paymentConfig.amount, paymentConfig.currency);
    }
    showTestPaymentHint();
    if (!paymentConfig.enabled) {
      submitBtn.disabled = true;
      showAlert("Online payment is not available right now. Please try again later.");
    }
  } catch {
    if (registrationFeeEl) registrationFeeEl.textContent = formatCurrency(500);
    submitBtn.disabled = true;
    showAlert("Unable to load payment settings.");
  }
}

async function loadTreeSpecies() {
  const loadingEl = document.getElementById("tree-species-loading");
  try {
    const res = await fetch(`${API_BASE}/tree-species`);
    if (!res.ok) throw new Error("Could not load tree species");
    const speciesList = await res.json();

    treeSpeciesSelect.innerHTML =
      '<option value="">Select a tree species</option>';
    speciesList.forEach((species) => {
      const option = document.createElement("option");
      option.value = species.species_name;
      option.textContent = species.description
        ? `${species.species_name} — ${species.description}`
        : species.species_name;
      treeSpeciesSelect.appendChild(option);
    });

    if (speciesList.length === 0) {
      treeSpeciesSelect.innerHTML =
        '<option value="">No tree species available</option>';
      submitBtn.disabled = true;
      showAlert("No tree species found. Please add species in the database.");
    }
  } catch {
    treeSpeciesSelect.innerHTML =
      '<option value="">Failed to load tree species</option>';
    submitBtn.disabled = true;
    showAlert("Unable to load tree species. Make sure the server is running.");
  } finally {
    if (loadingEl) loadingEl.style.display = "none";
  }
}

async function loadHospitals() {
  const loadingEl = document.getElementById("hospital-loading");
  try {
    const res = await fetch(`${API_BASE}/hospitals`);
    if (!res.ok) throw new Error("Could not load hospitals");
    const hospitals = await res.json();

    hospitalSelect.innerHTML = '<option value="">Select a hospital</option>';
    hospitals.forEach((h) => {
      const option = document.createElement("option");
      option.value = h.hospital_id;
      const location = [h.city, h.state].filter(Boolean).join(", ");
      option.textContent = location
        ? `${h.hospital_name} — ${location}`
        : h.hospital_name;
      hospitalSelect.appendChild(option);
    });

    if (hospitals.length === 0) {
      hospitalSelect.innerHTML =
        '<option value="">No hospitals available</option>';
      submitBtn.disabled = true;
      showAlert("No hospitals found. Please add a hospital first.");
    }
  } catch {
    hospitalSelect.innerHTML =
      '<option value="">Failed to load hospitals</option>';
    submitBtn.disabled = true;
    showAlert("Unable to load hospitals. Make sure the server is running.");
  } finally {
    loadingEl.style.display = "none";
  }
}

function validateForm(data) {
  const required = [
    "hospital_id",
    "date_of_birth",
    "parent_name",
    "phone",
    "city",
    "selected_tree_species",
  ];
  for (const field of required) {
    if (!data[field]) {
      const el = document.getElementById(field);
      if (el) el.classList.add("invalid");
      return `${field.replace(/_/g, " ")} is required`;
    }
  }
  if (!/^\d{10,15}$/.test(data.phone.replace(/\s/g, ""))) {
    document.getElementById("phone").classList.add("invalid");
    return "Phone must be 10–15 digits";
  }
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    document.getElementById("email").classList.add("invalid");
    return "Please enter a valid email address";
  }
  return null;
}

function clearInvalidMarks() {
  form.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
}

function showSuccess(registration, payment) {
  formCard.style.display = "none";
  successCard.style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });

  const plantingLocation =
    registration.tree?.location_name || "To be assigned";

  successDetails.innerHTML = `
    <dl>
      <dt>Registration ID</dt>
      <dd>#${registration.registration_id}</dd>
      <dt>Parent Name</dt>
      <dd>${registration.parent_name}</dd>
      <dt>Tree Species</dt>
      <dd>${registration.selected_tree_species}</dd>
      <dt>Planting Location</dt>
      <dd>${plantingLocation}</dd>
      <dt>Payment</dt>
      <dd>${formatCurrency(payment.amount, paymentConfig.currency)} — ${payment.payment_status}</dd>
      <dt>Transaction ID</dt>
      <dd>${payment.transaction_id}</dd>
    </dl>
  `;
}

async function createPaymentOrder(registration) {
  const res = await fetch(`${API_BASE}/payments/razorpay/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ registration }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Failed to create payment order");
  return data;
}

async function verifyPayment(registration, paymentResponse) {
  const res = await fetch(`${API_BASE}/payments/razorpay/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      registration,
      razorpay_order_id: paymentResponse.razorpay_order_id,
      razorpay_payment_id: paymentResponse.razorpay_payment_id,
      razorpay_signature: paymentResponse.razorpay_signature,
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Payment verification failed");
  return data;
}

async function verifyPaymentByOrder(registration, orderId) {
  const res = await fetch(`${API_BASE}/payments/razorpay/verify-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ registration, razorpay_order_id: orderId }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Payment verification failed");
  return data;
}

async function verifyPaymentByOrderWithRetry(registration, orderId, attempts = 4) {
  let lastError = new Error("Payment verification failed");
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    try {
      return await verifyPaymentByOrder(registration, orderId);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError;
}

async function finalizeRegistration(payload, paymentResponse, orderId) {
  submitBtn.textContent = "Verifying payment…";

  if (paymentResponse.razorpay_payment_id && paymentResponse.razorpay_signature) {
    try {
      return await verifyPayment(payload, paymentResponse);
    } catch {
      return verifyPaymentByOrderWithRetry(payload, orderId);
    }
  }

  return verifyPaymentByOrderWithRetry(payload, orderId);
}

function openRazorpayCheckout(order) {
  if (typeof window.Razorpay !== "function") {
    return Promise.reject(
      new Error(
        "Payment library failed to load. Open this page at http://localhost:5000/child-registration.html and check your internet connection."
      )
    );
  }

  return new Promise((resolve, reject) => {
    let paymentCompleted = false;

    const options = {
      key: order.keyId,
      order_id: order.orderId,
      name: "One Child One Tree",
      description: "Child tree registration",
      prefill: order.prefill,
      theme: { color: "#2d6a4f" },
      handler(response) {
        paymentCompleted = true;
        resolve(response);
      },
      modal: {
        ondismiss() {
          if (!paymentCompleted) {
            resolve({ razorpay_order_id: order.orderId });
          }
        },
      },
    };

    const razorpay = new window.Razorpay(options);
    razorpay.on("payment.failed", (response) => {
      paymentCompleted = true;
      const reason =
        response.error?.description ||
        response.error?.reason ||
        "Payment failed. Registration was not completed.";
      reject(new Error(formatPaymentError(reason)));
    });
    razorpay.open();
  });
}

async function processPaymentAndRegister(payload) {
  if (!paymentConfig.enabled) {
    throw new Error("Payment gateway is not configured. Registration cannot be completed.");
  }

  const order = await createPaymentOrder(payload);
  submitBtn.textContent = "Complete payment…";

  const paymentResponse = await openRazorpayCheckout(order);
  const verified = await finalizeRegistration(payload, paymentResponse, order.orderId);

  showSuccess(verified.registration, verified.payment);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideAlert();
  clearInvalidMarks();

  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  const error = validateForm(payload);
  if (error) {
    showAlert(error);
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Processing…";

  try {
    await processPaymentAndRegister(payload);
  } catch (err) {
    showAlert(formatPaymentError(err.message));
    submitBtn.disabled = paymentConfig.enabled;
    submitBtn.textContent = "Pay";
  }
});

loadPaymentConfig();
loadHospitals();
loadTreeSpecies();
