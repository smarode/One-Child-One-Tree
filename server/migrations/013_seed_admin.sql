-- Seed: default admin account

INSERT INTO admins (full_name, email, password_hash, role) VALUES
    (
        'OCT Admin',
        'admin@oct.org',
        '$2b$10$U5fosL0I4DqXvsISKKVe1u6O.468vKqdq6h0v7CZ4p8z6ZMtiqDQO',
        'admin'
    )
ON CONFLICT (email) DO NOTHING;
