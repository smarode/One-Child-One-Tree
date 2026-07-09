const pool = require("../config/db");

const getAllTrees = async () => {
  const result = await pool.query(
    `SELECT t.*, cr.parent_name
     FROM trees t
     JOIN child_registrations cr ON cr.registration_id = t.registration_id
     WHERE t.tree_status = 'Planted'
     ORDER BY t.tree_id ASC`
  );
  return result.rows;
};

const getTreeById = async (id) => {
  const result = await pool.query("SELECT * FROM trees WHERE tree_id = $1", [id]);
  return result.rows[0];
};

const createTree = async ({
  registration_id,
  tree_species,
  planted_date,
  planted_by,
  location_name,
  latitude,
  longitude,
  photo_url,
  tree_status,
}) => {
  const result = await pool.query(
    `INSERT INTO trees
       (registration_id, tree_species, planted_date, planted_by, location_name, latitude, longitude, photo_url, tree_status)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9, 'Planted'))
     RETURNING *`,
    [registration_id, tree_species, planted_date, planted_by, location_name, latitude, longitude, photo_url, tree_status]
  );
  return result.rows[0];
};

const syncRegistrationStatus = async (registrationId, status, client) => {
  await client.query(
    `UPDATE child_registrations
     SET status = $2
     WHERE registration_id = $1`,
    [registrationId, status]
  );
};

const uploadPlantingPhoto = async (id, { plantedBy, photoUrl } = {}) => {
  const result = await pool.query(
    `UPDATE trees
     SET photo_url = $2,
         planted_by = COALESCE($3, planted_by),
         last_updated = CURRENT_TIMESTAMP
     WHERE tree_id = $1
     RETURNING *`,
    [id, photoUrl, plantedBy]
  );
  return result.rows[0];
};

const markSendMessagePending = async (registrationId) => {
  await pool.query(
    `UPDATE child_registrations SET status = 'Send Message' WHERE registration_id = $1`,
    [registrationId]
  );
};

const markWhatsAppSent = async (id) => {
  const result = await pool.query(
    `UPDATE trees
     SET whatsapp_sent_at = CURRENT_TIMESTAMP,
         last_updated = CURRENT_TIMESTAMP
     WHERE tree_id = $1
     RETURNING *`,
    [id]
  );
  return result.rows[0];
};

const markSendMessageComplete = async (id) => {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const treeResult = await client.query(
      `UPDATE trees
       SET planted_date = CURRENT_DATE,
           tree_status = 'Planted',
           last_updated = CURRENT_TIMESTAMP
       WHERE tree_id = $1
       RETURNING *`,
      [id]
    );
    const tree = treeResult.rows[0];
    if (!tree) {
      await client.query("ROLLBACK");
      return null;
    }

    await syncRegistrationStatus(tree.registration_id, "Tree Planted", client);
    await client.query("COMMIT");
    return tree;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

// Legacy helper kept for any callers that upload and advance status together.
const uploadPlantingPhotoAndAdvance = async (id, options) => {
  const tree = await uploadPlantingPhoto(id, options);
  if (!tree) return null;
  return markSendMessageComplete(id);
};

const updateTree = async (id, {
  registration_id,
  tree_species,
  planted_date,
  planted_by,
  location_name,
  latitude,
  longitude,
  photo_url,
  tree_status,
}) => {
  const result = await pool.query(
    `UPDATE trees
     SET registration_id = COALESCE($1, registration_id),
         tree_species    = COALESCE($2, tree_species),
         planted_date    = COALESCE($3, planted_date),
         planted_by      = COALESCE($4, planted_by),
         location_name   = COALESCE($5, location_name),
         latitude        = COALESCE($6, latitude),
         longitude       = COALESCE($7, longitude),
         photo_url       = COALESCE($8, photo_url),
         tree_status     = COALESCE($9, tree_status),
         last_updated    = CURRENT_TIMESTAMP
     WHERE tree_id = $10
     RETURNING *`,
    [registration_id, tree_species, planted_date, planted_by, location_name, latitude, longitude, photo_url, tree_status, id]
  );
  return result.rows[0];
};

const deleteTree = async (id) => {
  const result = await pool.query(
    "DELETE FROM trees WHERE tree_id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllTrees,
  getTreeById,
  createTree,
  updateTree,
  deleteTree,
  uploadPlantingPhoto,
  markSendMessagePending,
  markWhatsAppSent,
  markSendMessageComplete,
  uploadPlantingPhotoAndAdvance,
};
