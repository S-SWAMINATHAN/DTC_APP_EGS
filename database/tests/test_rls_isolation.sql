-- 1. Insert 2 Sample Hospitals with UNIQUE domains
INSERT INTO hospitals (id, name, domain) VALUES 
('11111111-1111-1111-1111-111111111111', 'Apollo Clinic', 'apollo.hms.local'),
('22222222-2222-2222-2222-222222222222', 'Kauvery Hospital', 'kauvery.hms.local')
ON CONFLICT (id) DO NOTHING;

-- 2. Insert Users into Each Hospital
INSERT INTO users (hospital_id, email, password_hash, role) VALUES 
('11111111-1111-1111-1111-111111111111', 'doctor@apollo.com', 'hashed_pw_1', 'DOCTOR'),
('11111111-1111-1111-1111-111111111111', 'admin@apollo.com', 'hashed_pw_2', 'HOSPITAL_ADMIN'),
('22222222-2222-2222-2222-222222222222', 'doctor@kauvery.com', 'hashed_pw_3', 'DOCTOR')
ON CONFLICT (hospital_id, email) DO NOTHING;

-- 3. Create a Non-Superuser App Role
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'app_user') THEN
        CREATE ROLE app_user LOGIN PASSWORD 'password123';
    END IF;
END
$$;

GRANT CONNECT ON DATABASE hospital_db TO app_user;
GRANT USAGE ON SCHEMA public TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app_user;

-- 4. Switch to app_user role to test RLS
SET ROLE app_user;

-- TEST CASE A: Apollo Hospital ID (Apollo users mattum varuvanga)
SET app.current_hospital_id = '11111111-1111-1111-1111-111111111111';
SELECT * FROM users;

-- Reset role back to superuser
RESET ROLE;
