-- Barangay Healthcare Inventory System
-- Run this in Supabase SQL Editor

-- Health Focus Table
CREATE TABLE IF NOT EXISTS health_focus (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    focus_type VARCHAR(100) NOT NULL,
    risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('green', 'yellow', 'red')),
    description TEXT,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Medicine Inventory Table
CREATE TABLE IF NOT EXISTS medicine_inventory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    medicine_name VARCHAR(200) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    expiry_date DATE,
    barangay VARCHAR(100),
    min_threshold INTEGER DEFAULT 20,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Barangay Medicine Stock Table
CREATE TABLE IF NOT EXISTS barangay_medicine_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    barangay_name VARCHAR(100) NOT NULL,
    medicine VARCHAR(200) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE health_focus ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE barangay_medicine_stock ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies (allow all for demo)
CREATE POLICY "Allow all access to health_focus" ON health_focus FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to medicine_inventory" ON medicine_inventory FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to barangay_medicine_stock" ON barangay_medicine_stock FOR ALL USING (true) WITH CHECK (true);

-- Insert sample health focus data
INSERT INTO health_focus (focus_type, risk_level, description, date) VALUES
    ('Vaccination', 'green', 'Routine immunization on track', '2026-03-01'),
    ('Dengue', 'yellow', 'Increased cases in 2 barangays', '2026-03-10'),
    ('Malnutrition', 'red', '5 children underweight in Poblacion', '2026-03-05')
ON CONFLICT DO NOTHING;

-- Insert sample medicine inventory
INSERT INTO medicine_inventory (medicine_name, quantity, expiry_date, barangay, min_threshold) VALUES
    ('Paracetamol 500mg', 150, '2026-12-31', 'Poblacion', 20),
    ('Amoxicillin 250mg', 45, '2026-06-30', 'San Jose', 20),
    ('ORS Packet', 80, '2027-03-31', 'Poblacion', 20),
    ('Ibuprofen 400mg', 25, '2027-01-31', 'San Roque', 20),
    ('Vitamin C', 12, '2026-10-31', 'Santo Nino', 20),
    ('Saline Solution', 8, '2027-06-30', 'Poblacion', 20)
ON CONFLICT DO NOTHING;

-- Insert sample barangay medicine stock
INSERT INTO barangay_medicine_stock (barangay_name, medicine, quantity) VALUES
    ('Poblacion', 'Paracetamol 500mg', 50),
    ('Poblacion', 'ORS Packet', 30),
    ('Poblacion', 'Saline Solution', 8),
    ('San Jose', 'Amoxicillin 250mg', 25),
    ('San Jose', 'Ibuprofen 400mg', 15),
    ('San Roque', 'Paracetamol 500mg', 40),
    ('San Roque', 'Vitamin C', 10),
    ('Santo Nino', 'ORS Packet', 20),
    ('Santo Nino', 'Ibuprofen 400mg', 5)
ON CONFLICT DO NOTHING;

-- Create function for low stock alert
CREATE OR REPLACE FUNCTION check_low_stock()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.quantity < 10 THEN
        INSERT INTO alerts (medicine_id, alert_type, message)
        VALUES (NEW.id, 'critical', NEW.medicine_name || ' CRITICAL: Only ' || NEW.quantity || ' left!');
    ELSIF NEW.quantity < 20 THEN
        INSERT INTO alerts (medicine_id, alert_type, message)
        VALUES (NEW.id, 'medium', NEW.medicine_name || ' LOW STOCK: ' || NEW.quantity || ' remaining');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
