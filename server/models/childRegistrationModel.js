const pool = require("../config/db");

const buildLocationName = (city, area) => {
  const parts = [area, city].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "To be assigned";
};

const getAllRegistrations = async () => {
  const result = await pool.query(
    `SELECT cr.*,
            v.full_name AS volunteer_name,
            t.tree_id,
            t.photo_url AS tree_photo_url,
            t.whatsapp_sent_at
     FROM child_registrations cr
     LEFT JOIN volunteers v ON cr.assigned_volunteer_id = v.volunteer_id
     LEFT JOIN LATERAL (
       SELECT tree_id, photo_url, whatsapp_sent_at
       FROM trees
       WHERE registration_id = cr.registration_id
       ORDER BY tree_id ASC
       LIMIT 1
     ) t ON TRUE
     ORDER BY cr.registration_id ASC`
  );
  return result.rows;
};

const getRegistrationById = async (id) => {
  const result = await pool.query(
    `SELECT cr.*,
            v.full_name AS volunteer_name,
            t.tree_id,
            t.photo_url AS tree_photo_url,
            t.whatsapp_sent_at
     FROM child_registrations cr
     LEFT JOIN volunteers v ON cr.assigned_volunteer_id = v.volunteer_id
     LEFT JOIN LATERAL (
       SELECT tree_id, photo_url, whatsapp_sent_at
       FROM trees
       WHERE registration_id = cr.registration_id
       ORDER BY tree_id ASC
       LIMIT 1
     ) t ON TRUE
     WHERE cr.registration_id = $1`,
    [id]
  );
  return result.rows[0];
};

const createRegistration = async ({
  hospital_id,
  date_of_birth,
  parent_name,
  phone,
  email,
  city,
  area,
  selected_tree_species,
  status,
}) => {
  const result = await pool.query(
    `INSERT INTO child_registrations
       (hospital_id, date_of_birth, parent_name, phone, email, city, area, selected_tree_species, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, 'Pending'))
     RETURNING *`,
    [
      hospital_id,
      date_of_birth,
      parent_name,
      phone,
      email,
      city,
      area,
      selected_tree_species,
      status,
    ]
  );
  return result.rows[0];
};

const createRegistrationWithTree = async (data) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const registrationResult = await client.query(
      `INSERT INTO child_registrations
         (hospital_id, date_of_birth, parent_name, phone, email, city, area, selected_tree_species, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, 'Pending'))
       RETURNING *`,
      [
        data.hospital_id,
        data.date_of_birth,
        data.parent_name,
        data.phone,
        data.email,
        data.city,
        data.area,
        data.selected_tree_species,
        data.status,
      ]
    );
    const registration = registrationResult.rows[0];

    const treeResult = await client.query(
      `INSERT INTO trees
         (registration_id, tree_species, location_name, tree_status)
       VALUES ($1, $2, $3, 'Growing')
       RETURNING *`,
      [
        registration.registration_id,
        registration.selected_tree_species,
        buildLocationName(registration.city, registration.area),
      ]
    );
    const tree = treeResult.rows[0];

    await client.query("COMMIT");
    return { registration, tree };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

const updateRegistration = async (id, {
  hospital_id,
  date_of_birth,
  parent_name,
  phone,
  email,
  city,
  area,
  selected_tree_species,
  status,
  assigned_volunteer_id,
}) => {
  const result = await pool.query(
    `UPDATE child_registrations
     SET hospital_id           = COALESCE($1, hospital_id),
         date_of_birth         = COALESCE($2, date_of_birth),
         parent_name           = COALESCE($3, parent_name),
         phone                 = COALESCE($4, phone),
         email                 = COALESCE($5, email),
         city                  = COALESCE($6, city),
         area                  = COALESCE($7, area),
         selected_tree_species = COALESCE($8, selected_tree_species),
         status                = COALESCE($9, status),
         assigned_volunteer_id = COALESCE($10, assigned_volunteer_id)
     WHERE registration_id = $11
     RETURNING *`,
    [
      hospital_id,
      date_of_birth,
      parent_name,
      phone,
      email,
      city,
      area,
      selected_tree_species,
      status,
      assigned_volunteer_id,
      id,
    ]
  );
  return result.rows[0];
};

const deleteRegistration = async (id) => {
  const result = await pool.query(
    "DELETE FROM child_registrations WHERE registration_id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllRegistrations,
  getRegistrationById,
  createRegistration,
  createRegistrationWithTree,
  updateRegistration,
  deleteRegistration,
};
