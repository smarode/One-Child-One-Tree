const pool = require("../config/db");

const getAllPayments = async () => {
  const result = await pool.query(
    "SELECT * FROM payments ORDER BY payment_id ASC"
  );
  return result.rows;
};

const getPaymentById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM payments WHERE payment_id = $1",
    [id]
  );
  return result.rows[0];
};

const getPaymentByRegistrationId = async (registrationId) => {
  const result = await pool.query(
    `SELECT * FROM payments
     WHERE registration_id = $1
     ORDER BY payment_id DESC
     LIMIT 1`,
    [registrationId]
  );
  return result.rows[0];
};

const getPaymentByTransactionId = async (transactionId) => {
  const result = await pool.query(
    "SELECT * FROM payments WHERE transaction_id = $1",
    [transactionId]
  );
  return result.rows[0];
};

const createPayment = async ({
  registration_id,
  amount,
  payment_method,
  transaction_id,
  gateway_name,
  payment_status,
}) => {
  const result = await pool.query(
    `INSERT INTO payments
       (registration_id, amount, payment_method, transaction_id, gateway_name, payment_status)
     VALUES ($1, $2, $3, $4, $5, COALESCE($6, 'Pending'))
     RETURNING *`,
    [registration_id, amount, payment_method, transaction_id, gateway_name, payment_status]
  );
  return result.rows[0];
};

const updatePayment = async (id, {
  registration_id,
  amount,
  payment_method,
  transaction_id,
  gateway_name,
  payment_status,
}) => {
  const result = await pool.query(
    `UPDATE payments
     SET registration_id = COALESCE($1, registration_id),
         amount          = COALESCE($2, amount),
         payment_method  = COALESCE($3, payment_method),
         transaction_id  = COALESCE($4, transaction_id),
         gateway_name    = COALESCE($5, gateway_name),
         payment_status  = COALESCE($6, payment_status)
     WHERE payment_id = $7
     RETURNING *`,
    [registration_id, amount, payment_method, transaction_id, gateway_name, payment_status, id]
  );
  return result.rows[0];
};

const deletePayment = async (id) => {
  const result = await pool.query(
    "DELETE FROM payments WHERE payment_id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllPayments,
  getPaymentById,
  getPaymentByRegistrationId,
  getPaymentByTransactionId,
  createPayment,
  updatePayment,
  deletePayment,
};
