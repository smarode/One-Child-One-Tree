const Payment = require("../models/paymentModel");
const ChildRegistration = require("../models/childRegistrationModel");
const RazorpayService = require("../services/razorpayService");

const ALLOWED_METHODS = ["UPI", "Credit Card", "Debit Card", "Net Banking", "Cash"];
const ALLOWED_STATUSES = ["Pending", "Paid", "Failed", "Refunded"];
const REQUIRED_FIELDS = ["registration_id", "amount", "payment_method", "transaction_id"];

const handleDbError = (err, res) => {
  console.error(err.message);
  if (err.code === "23503") {
    return res.status(400).json({ error: "Invalid registration_id: no such registration" });
  }
  if (err.code === "23505") {
    return res.status(409).json({ error: "transaction_id already exists" });
  }
  if (err.code === "23514") {
    return res.status(400).json({ error: "Value violates a database check constraint" });
  }
  return res.status(500).json({ error: "Payment operation failed" });
};

const getPayments = async (req, res) => {
  try {
    res.json(await Payment.getAllPayments());
  } catch (err) {
    handleDbError(err, res);
  }
};

const getPayment = async (req, res) => {
  try {
    const payment = await Payment.getPaymentById(req.params.id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(payment);
  } catch (err) {
    handleDbError(err, res);
  }
};

const addPayment = async (req, res) => {
  try {
    const missing = REQUIRED_FIELDS.filter(
      (f) => req.body[f] === undefined || req.body[f] === null || req.body[f] === ""
    );
    if (missing.length > 0) {
      return res.status(400).json({ error: `Missing required field(s): ${missing.join(", ")}` });
    }
    if (!ALLOWED_METHODS.includes(req.body.payment_method)) {
      return res.status(400).json({ error: `Invalid payment_method. Allowed: ${ALLOWED_METHODS.join(", ")}` });
    }
    if (req.body.payment_status && !ALLOWED_STATUSES.includes(req.body.payment_status)) {
      return res.status(400).json({ error: `Invalid payment_status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });
    }
    if (Number(req.body.amount) <= 0) {
      return res.status(400).json({ error: "amount must be greater than 0" });
    }
    const payment = await Payment.createPayment(req.body);
    res.status(201).json(payment);
  } catch (err) {
    handleDbError(err, res);
  }
};

const editPayment = async (req, res) => {
  try {
    if (req.body.payment_method && !ALLOWED_METHODS.includes(req.body.payment_method)) {
      return res.status(400).json({ error: `Invalid payment_method. Allowed: ${ALLOWED_METHODS.join(", ")}` });
    }
    if (req.body.payment_status && !ALLOWED_STATUSES.includes(req.body.payment_status)) {
      return res.status(400).json({ error: `Invalid payment_status. Allowed: ${ALLOWED_STATUSES.join(", ")}` });
    }
    if (req.body.amount !== undefined && Number(req.body.amount) <= 0) {
      return res.status(400).json({ error: "amount must be greater than 0" });
    }
    const payment = await Payment.updatePayment(req.params.id, req.body);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json(payment);
  } catch (err) {
    handleDbError(err, res);
  }
};

const removePayment = async (req, res) => {
  try {
    const payment = await Payment.deletePayment(req.params.id);
    if (!payment) return res.status(404).json({ error: "Payment not found" });
    res.json({ message: "Payment deleted", payment });
  } catch (err) {
    handleDbError(err, res);
  }
};

const getPublicConfig = async (_req, res) => {
  try {
    res.json(RazorpayService.getPublicConfig());
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Failed to load payment config" });
  }
};

const REGISTRATION_FIELDS = [
  "hospital_id",
  "date_of_birth",
  "parent_name",
  "phone",
  "city",
  "selected_tree_species",
];

const validateRegistrationPayload = (registration) => {
  const missing = REGISTRATION_FIELDS.filter(
    (f) => registration[f] === undefined || registration[f] === null || registration[f] === ""
  );
  if (missing.length) {
    return `Missing required field(s): ${missing.join(", ")}`;
  }
  return null;
};

const completePaidRegistration = async (registration, paymentDetails) => {
  const paymentId = paymentDetails.id;
  const existingPayment = await Payment.getPaymentByTransactionId(paymentId);
  if (existingPayment?.payment_status === "Paid") {
    const registrationRecord = await ChildRegistration.getRegistrationById(
      existingPayment.registration_id
    );
    return { payment: existingPayment, registration: registrationRecord };
  }

  const paymentMethod = RazorpayService.mapPaymentMethod(paymentDetails.method);
  const amount = Number(paymentDetails.amount) / 100;

  const { registration: newRegistration, tree } =
    await ChildRegistration.createRegistrationWithTree(registration);

  const payment = await Payment.createPayment({
    registration_id: newRegistration.registration_id,
    amount,
    payment_method: paymentMethod,
    transaction_id: paymentId,
    gateway_name: "Razorpay",
    payment_status: "Paid",
  });

  return {
    payment,
    registration: { ...newRegistration, tree },
  };
};

const handleVerificationError = (err, res) => {
  console.error(err.message);
  if (err.code === "23503") {
    return res.status(400).json({ error: "Invalid hospital_id: no such hospital" });
  }
  return res.status(500).json({ error: err.message || "Payment verification failed" });
};

const createRazorpayOrder = async (req, res) => {
  try {
    const { registration } = req.body;
    if (!registration) {
      return res.status(400).json({ error: "registration details are required" });
    }

    const validationError = validateRegistrationPayload(registration);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const order = await RazorpayService.createRegistrationOrder({
      parentName: registration.parent_name,
      phone: registration.phone,
      email: registration.email,
      registrationNotes: {
        hospital_id: String(registration.hospital_id),
        date_of_birth: registration.date_of_birth,
        city: registration.city,
        selected_tree_species: registration.selected_tree_species,
        email: registration.email || "",
      },
    });

    res.json(order);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message || "Failed to create payment order" });
  }
};

const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      registration,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!registration || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment verification fields" });
    }

    const validationError = validateRegistrationPayload(registration);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const existingPayment = await Payment.getPaymentByTransactionId(razorpay_payment_id);
    if (existingPayment?.payment_status === "Paid") {
      const registrationRecord = await ChildRegistration.getRegistrationById(
        existingPayment.registration_id
      );
      return res.json({
        message: "Payment already processed",
        payment: existingPayment,
        registration: registrationRecord,
      });
    }

    const isValid = RazorpayService.verifyPaymentSignature({
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature,
    });

    if (!isValid) {
      return res.status(400).json({ error: "Invalid payment signature" });
    }

    const paymentDetails = await RazorpayService.fetchPaymentDetails(razorpay_payment_id);
    if (paymentDetails.status !== "captured" && paymentDetails.status !== "authorized") {
      return res.status(400).json({ error: "Payment was not successful" });
    }

    const result = await completePaidRegistration(registration, paymentDetails);

    res.json({
      message: "Payment verified and registration completed",
      ...result,
    });
  } catch (err) {
    return handleVerificationError(err, res);
  }
};

const verifyRazorpayOrder = async (req, res) => {
  try {
    const { registration, razorpay_order_id } = req.body;

    if (!registration || !razorpay_order_id) {
      return res.status(400).json({ error: "registration and razorpay_order_id are required" });
    }

    const validationError = validateRegistrationPayload(registration);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const paymentDetails = await RazorpayService.getSuccessfulPaymentForOrder(razorpay_order_id);
    if (!paymentDetails) {
      return res.status(400).json({ error: "No successful payment found for this order yet" });
    }

    const result = await completePaidRegistration(registration, paymentDetails);

    res.json({
      message: "Payment verified and registration completed",
      ...result,
    });
  } catch (err) {
    return handleVerificationError(err, res);
  }
};

module.exports = {
  getPayments,
  getPayment,
  addPayment,
  editPayment,
  removePayment,
  getPublicConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  verifyRazorpayOrder,
};
