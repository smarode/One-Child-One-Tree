-- Seed: 5 hospitals, 5 volunteers, 5 registrations + 5 trees
-- Project: One Child One Tree

INSERT INTO hospitals (hospital_name, address, city, state, phone) VALUES
    ('Ruby Hall Clinic', '40 Sassoon Road', 'Pune', 'Maharashtra', '02026123333'),
    ('Jehangir Hospital', '32 Sassoon Road', 'Pune', 'Maharashtra', '02066851000'),
    ('Sahyadri Hospital', 'Plot No. 30-C, Karve Road', 'Pune', 'Maharashtra', '02067212121'),
    ('KEM Hospital', 'Rasta Peth', 'Pune', 'Maharashtra', '02026123300'),
    ('Deenanath Mangeshkar Hospital', 'Erandwane', 'Pune', 'Maharashtra', '02040151500');

INSERT INTO volunteers (full_name, phone) VALUES
    ('Rahul Sharma', '9876500001'),
    ('Priya Deshmukh', '9876500002'),
    ('Amit Patil', '9876500003'),
    ('Sneha Kulkarni', '9876500004'),
    ('Vikram Joshi', '9876500005');

INSERT INTO child_registrations
    (hospital_id, date_of_birth, parent_name, phone, email, city, area, selected_tree_species, status, assigned_volunteer_id)
VALUES
    (1, '2026-01-15', 'Anita Desai', '9876543210', 'anita@example.com', 'Pune', 'Koregaon Park', 'Neem', 'Assigned', 1),
    (2, '2026-02-20', 'Rajesh Kumar', '9876543211', 'rajesh@example.com', 'Pune', 'Camp', 'Banyan', 'Assigned', 2),
    (3, '2026-03-10', 'Meera Joshi', '9876543212', 'meera@example.com', 'Pune', 'Karve Nagar', 'Peepal', 'Pending', NULL),
    (4, '2026-04-05', 'Suresh Patil', '9876543213', 'suresh@example.com', 'Pune', 'Rasta Peth', 'Mango', 'Assigned', 3),
    (5, '2026-05-18', 'Kavita Shah', '9876543214', 'kavita@example.com', 'Pune', 'Erandwane', 'Gulmohar', 'Assigned', 4);

INSERT INTO trees (registration_id, tree_species, location_name, tree_status) VALUES
    (1, 'Neem', 'Koregaon Park, Pune', 'Planted'),
    (2, 'Banyan', 'Camp Area, Pune', 'Planted'),
    (3, 'Peepal', 'Karve Nagar, Pune', 'Growing'),
    (4, 'Mango', 'Rasta Peth, Pune', 'Healthy'),
    (5, 'Gulmohar', 'Erandwane, Pune', 'Growing');
