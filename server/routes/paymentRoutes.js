const express = require("express");
const router = express.Router();
const {
  getPayments,
  getPayment,
  addPayment,
  editPayment,
  removePayment,
  getPublicConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  verifyRazorpayOrder,
} = require("../controllers/paymentController");

router.get("/config", getPublicConfig);
router.post("/razorpay/create-order", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPayment);
router.post("/razorpay/verify-order", verifyRazorpayOrder);
router.get("/", getPayments);
router.get("/:id", getPayment);
router.post("/", addPayment);
router.put("/:id", editPayment);
router.delete("/:id", removePayment);

module.exports = router;
