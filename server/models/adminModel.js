const pool = require("../config/db");

const SAFE_COLUMNS = "admin_id, full_name, email, role, created_at";

const getAllAdmins = async () => {
  const result = await pool.query(
    `SELECT ${SAFE_COLUMNS} FROM admins ORDER BY admin_id ASC`
  );
  return result.rows;
};

const getAdminById = async (id) => {
  const result = await pool.query(
    `SELECT ${SAFE_COLUMNS} FROM admins WHERE admin_id = $1`,
    [id]
  );
  return result.rows[0];
};

// Includes password_hash; used only for authentication.
const getAdminByEmail = async (email) => {
  const result = await pool.query("SELECT * FROM admins WHERE email = $1", [email]);
  return result.rows[0];
};

const createAdmin = async ({ full_name, email, password_hash, role }) => {
  const result = await pool.query(
    `INSERT INTO admins (full_name, email, password_hash, role)
     VALUES ($1, $2, $3, COALESCE($4, 'admin'))
     RETURNING ${SAFE_COLUMNS}`,
    [full_name, email, password_hash, role]
  );
  return result.rows[0];
};

const updateAdmin = async (id, { full_name, email, password_hash, role }) => {
  const result = await pool.query(
    `UPDATE admins
     SET full_name     = COALESCE($1, full_name),
         email         = COALESCE($2, email),
         password_hash = COALESCE($3, password_hash),
         role          = COALESCE($4, role)
     WHERE admin_id = $5
     RETURNING ${SAFE_COLUMNS}`,
    [full_name, email, password_hash, role, id]
  );
  return result.rows[0];
};

const deleteAdmin = async (id) => {
  const result = await pool.query(
    `DELETE FROM admins WHERE admin_id = $1 RETURNING ${SAFE_COLUMNS}`,
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllAdmins,
  getAdminById,
  getAdminByEmail,
  createAdmin,
  updateAdmin,
  deleteAdmin,
};
