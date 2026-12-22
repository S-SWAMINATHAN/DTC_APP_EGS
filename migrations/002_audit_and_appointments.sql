CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
    patient_id UUID NOT NULL REFERENCES users(id),
    doctor_id UUID NOT NULL REFERENCES users(id),
    appointment_time TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hospital_id UUID NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    changes JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_appointments_hospital_time ON appointments(hospital_id, appointment_time);
CREATE INDEX idx_audit_logs_hospital_created ON audit_logs(hospital_id, created_at DESC);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY hospital_isolation_appointments ON appointments
    USING (hospital_id = current_setting('app.current_hospital_id', true)::UUID)
    WITH CHECK (hospital_id = current_setting('app.current_hospital_id', true)::UUID);

CREATE POLICY hospital_isolation_audit_logs ON audit_logs
    USING (hospital_id = current_setting('app.current_hospital_id', true)::UUID)
    WITH CHECK (hospital_id = current_setting('app.current_hospital_id', true)::UUID);
