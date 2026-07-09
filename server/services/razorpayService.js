const Razorpay = require("razorpay");
const crypto = require("crypto");

const getConfig = () => ({
  keyId: process.env.RAZORPAY_KEY_ID,
  keySecret: process.env.RAZORPAY_KEY_SECRET,
  registrationFee: Number(process.env.REGISTRATION_FEE || 500),
  currency: process.env.PAYMENT_CURRENCY || "INR",
});

const isConfigured = () => {
  const { keyId, keySecret } = getConfig();
  return Boolean(keyId && keySecret);
};

const getPublicConfig = () => {
  const { keyId, registrationFee, currency } = getConfig();
  return {
    enabled: isConfigured(),
    keyId: keyId || null,
    amount: registrationFee,
    currency,
  };
};

const getClient = () => {
  if (!isConfigured()) {
    throw new Error(
      "Payment gateway is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to server/.env"
    );
  }
  const { keyId, keySecret } = getConfig();
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const formatContact = (phone) => {
  const digits = String(phone).replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return digits ? `+${digits}` : undefined;
};

const createRegistrationOrder = async ({ parentName, phone, email, registrationNotes = {} }) => {
  const { registrationFee, currency } = getConfig();
  const client = getClient();
  const amountPaise = Math.round(registrationFee * 100);

  const order = await client.orders.create({
    amount: amountPaise,
    currency,
    receipt: `oct_${Date.now()}`,
    notes: {
      parent_name: parentName,
      phone: String(phone),
      ...registrationNotes,
    },
  });

  return {
    orderId: order.id,
    amount: registrationFee,
    amountPaise,
    currency: order.currency,
    keyId: getConfig().keyId,
    prefill: {
      name: parentName,
      contact: formatContact(phone),
      email: email || undefined,
    },
  };
};

const verifyPaymentSignature = ({ orderId, paymentId, signature }) => {
  const { keySecret } = getConfig();
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
};

const mapPaymentMethod = (method) => {
  const map = {
    upi: "UPI",
    netbanking: "Net Banking",
    card: "Credit Card",
    wallet: "UPI",
    emi: "Credit Card",
  };
  return map[method] || "UPI";
};

const fetchPaymentDetails = async (paymentId) => {
  const client = getClient();
  return client.payments.fetch(paymentId);
};

const getSuccessfulPaymentForOrder = async (orderId) => {
  const client = getClient();
  const result = await client.orders.fetchPayments(orderId);
  return (
    result.items.find(
      (payment) => payment.status === "captured" || payment.status === "authorized"
    ) || null
  );
};

module.exports = {
  isConfigured,
  getPublicConfig,
  createRegistrationOrder,
  verifyPaymentSignature,
  mapPaymentMethod,
  fetchPaymentDetails,
  getSuccessfulPaymentForOrder,
};
