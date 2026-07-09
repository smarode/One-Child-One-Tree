const pool = require("../config/db");

const getAllHospitals = async () => {
  const result = await pool.query(
    "SELECT * FROM hospitals ORDER BY hospital_id ASC"
  );
  return result.rows;
};

const getHospitalById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM hospitals WHERE hospital_id = $1",
    [id]
  );
  return result.rows[0];
};

const createHospital = async ({ hospital_name, address, city, state, phone, qr_code }) => {
  const result = await pool.query(
    `INSERT INTO hospitals (hospital_name, address, city, state, phone, qr_code)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [hospital_name, address, city, state, phone, qr_code]
  );
  return result.rows[0];
};

const updateHospital = async (id, { hospital_name, address, city, state, phone, qr_code }) => {
  const result = await pool.query(
    `UPDATE hospitals
     SET hospital_name = COALESCE($1, hospital_name),
         address       = COALESCE($2, address),
         city          = COALESCE($3, city),
         state         = COALESCE($4, state),
         phone         = COALESCE($5, phone),
         qr_code       = COALESCE($6, qr_code)
     WHERE hospital_id = $7
     RETURNING *`,
    [hospital_name, address, city, state, phone, qr_code, id]
  );
  return result.rows[0];
};

const deleteHospital = async (id) => {
  const result = await pool.query(
    "DELETE FROM hospitals WHERE hospital_id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllHospitals,
  getHospitalById,
  createHospital,
  updateHospital,
  deleteHospital,
};
