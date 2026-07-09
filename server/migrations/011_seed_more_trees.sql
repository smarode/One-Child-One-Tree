-- Seed: additional trees (with linked registrations) + enrich existing trees

UPDATE trees SET
    planted_date = '2026-06-01',
    planted_by = 'Rahul Sharma',
    latitude = 18.5362,
    longitude = 73.8937,
    tree_status = 'Planted'
WHERE tree_id = 1;

UPDATE trees SET
    planted_date = '2026-06-05',
    planted_by = 'Priya Deshmukh',
    latitude = 18.5196,
    longitude = 73.8553,
    tree_status = 'Planted'
WHERE tree_id = 2;

UPDATE trees SET
    planted_date = '2026-06-10',
    planted_by = 'Amit Patil',
    latitude = 18.5089,
    longitude = 73.8158,
    tree_status = 'Growing'
WHERE tree_id = 3;

UPDATE trees SET
    planted_date = '2026-06-15',
    planted_by = 'Sneha Kulkarni',
    latitude = 18.5128,
    longitude = 73.8745,
    tree_status = 'Healthy'
WHERE tree_id = 4;

UPDATE trees SET
    planted_date = '2026-06-20',
    planted_by = 'Vikram Joshi',
    latitude = 18.5074,
    longitude = 73.8077,
    tree_status = 'Growing'
WHERE tree_id = 5;

UPDATE child_registrations SET status = 'Tree Planted' WHERE registration_id IN (1, 2);

INSERT INTO child_registrations
    (hospital_id, date_of_birth, parent_name, phone, email, city, area, selected_tree_species, status, assigned_volunteer_id)
VALUES
    (1, '2026-01-22', 'Deepa Nair', '9876543220', 'deepa@example.com', 'Pune', 'Hadapsar', 'Ashoka', 'Tree Planted', 1),
    (2, '2026-02-14', 'Arjun Mehta', '9876543221', 'arjun@example.com', 'Pune', 'Kothrud', 'Jamun', 'Tree Planted', 2),
    (3, '2026-03-25', 'Pooja Reddy', '9876543222', 'pooja@example.com', 'Pune', 'Baner', 'Teak', 'Assigned', 3),
    (4, '2026-04-12', 'Nitin Gore', '9876543223', 'nitin@example.com', 'Pune', 'Shivajinagar', 'Mahogany', 'Assigned', 4),
    (5, '2026-05-30', 'Sunita Rao', '9876543224', 'sunita@example.com', 'Pune', 'Wakad', 'Neem', 'Pending', NULL);

INSERT INTO trees
    (registration_id, tree_species, planted_date, planted_by, location_name, latitude, longitude, tree_status)
VALUES
    (6, 'Ashoka', '2026-06-25', 'Rahul Sharma', 'Hadapsar Garden, Pune', 18.5083, 73.9260, 'Healthy'),
    (7, 'Jamun', '2026-06-28', 'Priya Deshmukh', 'Kothrud Park, Pune', 18.5074, 73.8077, 'Growing'),
    (8, 'Teak', NULL, NULL, 'Baner Hill, Pune', 18.5590, 73.7865, 'Planted'),
    (9, 'Mahogany', NULL, NULL, 'Shivajinagar Green Belt, Pune', 18.5300, 73.8478, 'Planted'),
    (10, 'Neem', NULL, NULL, 'Wakad Lake Side, Pune', 18.5997, 73.7647, 'Planted');
