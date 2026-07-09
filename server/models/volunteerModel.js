const pool = require("../config/db");

const getActiveVolunteers = async () => {
  const result = await pool.query(
    `SELECT volunteer_id, full_name, phone
     FROM volunteers
     WHERE is_active = TRUE
     ORDER BY full_name ASC`
  );
  return result.rows;
};

const getAllVolunteers = async () => {
  const result = await pool.query(
    "SELECT * FROM volunteers ORDER BY full_name ASC"
  );
  return result.rows;
};

const getVolunteerById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM volunteers WHERE volunteer_id = $1",
    [id]
  );
  return result.rows[0];
};

const createVolunteer = async ({ full_name, phone, is_active }) => {
  const result = await pool.query(
    `INSERT INTO volunteers (full_name, phone, is_active)
     VALUES ($1, $2, COALESCE($3, TRUE))
     RETURNING *`,
    [full_name, phone, is_active]
  );
  return result.rows[0];
};

const updateVolunteer = async (id, { full_name, phone, is_active }) => {
  const result = await pool.query(
    `UPDATE volunteers
     SET full_name = COALESCE($1, full_name),
         phone     = COALESCE($2, phone),
         is_active = COALESCE($3, is_active)
     WHERE volunteer_id = $4
     RETURNING *`,
    [full_name, phone, is_active, id]
  );
  return result.rows[0];
};

const deleteVolunteer = async (id) => {
  const result = await pool.query(
    "DELETE FROM volunteers WHERE volunteer_id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

const getVolunteerAssignments = async (volunteerId) => {
  const result = await pool.query(
    `SELECT cr.registration_id,
            cr.parent_name,
            cr.phone,
            cr.city,
            cr.area,
            cr.selected_tree_species,
            cr.status,
            t.tree_id,
            t.tree_species,
            t.location_name,
            t.tree_status,
            t.planted_date
     FROM child_registrations cr
     LEFT JOIN trees t ON t.registration_id = cr.registration_id
     WHERE cr.assigned_volunteer_id = $1
     ORDER BY cr.registration_id DESC`,
    [volunteerId]
  );
  return result.rows;
};

module.exports = {
  getActiveVolunteers,
  getAllVolunteers,
  getVolunteerById,
  createVolunteer,
  updateVolunteer,
  deleteVolunteer,
  getVolunteerAssignments,
};
