const pool = require("../config/db");

const getActiveSpecies = async () => {
  const result = await pool.query(
    `SELECT species_id, species_name, description
     FROM tree_species
     WHERE is_active = TRUE
     ORDER BY species_name ASC`
  );
  return result.rows;
};

const getAllSpecies = async () => {
  const result = await pool.query(
    "SELECT * FROM tree_species ORDER BY species_name ASC"
  );
  return result.rows;
};

const getSpeciesById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM tree_species WHERE species_id = $1",
    [id]
  );
  return result.rows[0];
};

const createSpecies = async ({ species_name, description, is_active }) => {
  const result = await pool.query(
    `INSERT INTO tree_species (species_name, description, is_active)
     VALUES ($1, $2, COALESCE($3, TRUE))
     RETURNING *`,
    [species_name, description, is_active]
  );
  return result.rows[0];
};

const updateSpecies = async (id, { species_name, description, is_active }) => {
  const result = await pool.query(
    `UPDATE tree_species
     SET species_name = COALESCE($1, species_name),
         description  = COALESCE($2, description),
         is_active    = COALESCE($3, is_active)
     WHERE species_id = $4
     RETURNING *`,
    [species_name, description, is_active, id]
  );
  return result.rows[0];
};

const deleteSpecies = async (id) => {
  const result = await pool.query(
    "DELETE FROM tree_species WHERE species_id = $1 RETURNING *",
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getActiveSpecies,
  getAllSpecies,
  getSpeciesById,
  createSpecies,
  updateSpecies,
  deleteSpecies,
};
