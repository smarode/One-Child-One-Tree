-- Seed: 5 tree species for child registration dropdown

INSERT INTO tree_species (species_name, description) VALUES
    ('Neem', 'Medicinal tree, drought resistant'),
    ('Banyan', 'Large shade tree, long-lived'),
    ('Peepal', 'Sacred fig, air purifying'),
    ('Mango', 'Fruit-bearing tree'),
    ('Gulmohar', 'Ornamental flowering tree')
ON CONFLICT (species_name) DO NOTHING;
