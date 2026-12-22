CREATE TABLE IF NOT EXISTS hospitals (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name VARCHAR(255) NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());
CREATE TABLE IF NOT EXISTS users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), hospital_id UUID NOT NULL REFERENCES hospitals(id), email VARCHAR(255) UNIQUE NOT NULL, role VARCHAR(50) NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY hospital_isolation ON hospitals USING (id = current_setting('app.current_hospital_id', true)::uuid);
CREATE POLICY user_hospital_isolation ON users USING (hospital_id = current_setting('app.current_hospital_id', true)::uuid);
