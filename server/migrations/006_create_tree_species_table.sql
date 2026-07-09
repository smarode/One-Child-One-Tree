-- Migration: create tree_species table
-- Project: One Child One Tree
-- Master list of tree species available for child registration.

CREATE TABLE IF NOT EXISTS tree_species (
    species_id    SERIAL PRIMARY KEY,
    species_name  VARCHAR(100) NOT NULL UNIQUE,
    description   TEXT,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tree_species_is_active
    ON tree_species (is_active);

-- Initial species (managed in database, not hardcoded in frontend)
INSERT INTO tree_species (species_name, description) VALUES
    ('Neem', 'Medicinal tree, drought resistant'),
    ('Banyan', 'Large shade tree, long-lived'),
    ('Peepal', 'Sacred fig, air purifying'),
    ('Mango', 'Fruit-bearing tree'),
    ('Gulmohar', 'Ornamental flowering tree'),
    ('Ashoka', 'Evergreen ornamental tree'),
    ('Jamun', 'Fruit-bearing native tree'),
    ('Teak', 'Hardwood timber tree'),
    ('Mahogany', 'Premium hardwood tree')
ON CONFLICT (species_name) DO NOTHING;
