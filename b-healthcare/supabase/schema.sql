-- B-Healthcare Database Schema
-- Run this in Supabase SQL Editor to set up the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table (Vaccines, Medicines, Supplies)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Barangays table (Location management)
CREATE TABLE barangays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  address TEXT,
  contact_number VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Medicines table (Main inventory)
CREATE TABLE medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(200) NOT NULL,
  generic_name VARCHAR(200),
  brand_name VARCHAR(200),
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  description TEXT,
  current_stock INTEGER DEFAULT 0,
  min_threshold INTEGER DEFAULT 10,
  max_capacity INTEGER DEFAULT 1000,
  unit VARCHAR(50) DEFAULT 'pcs',
  expiry_date DATE,
  batch_number VARCHAR(100),
  supplier VARCHAR(200),
  location VARCHAR(100),
  barcode VARCHAR(100),
  barangay_id UUID REFERENCES barangays(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Stock Movements table (Audit trail)
CREATE TABLE stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medicine_id UUID REFERENCES medicines(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  movement_type VARCHAR(20) NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment', 'transfer', 'expired', 'damaged')),
  notes TEXT,
  performed_by VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Alerts table
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medicine_id UUID REFERENCES medicines(id) ON DELETE CASCADE,
  alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('critical', 'high', 'medium', 'low')),
  message TEXT NOT NULL,
  is_resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'viewer' CHECK (role IN ('admin', 'bhw', 'pharmacist', 'viewer')),
  barangay_id UUID REFERENCES barangays(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications table
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  notification_type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_medicines_category ON medicines(category_id);
CREATE INDEX idx_medicines_barangay ON medicines(barangay_id);
CREATE INDEX idx_medicines_name ON medicines(name);
CREATE INDEX idx_stock_movements_medicine ON stock_movements(medicine_id);
CREATE INDEX idx_alerts_medicine ON alerts(medicine_id);
CREATE INDEX idx_alerts_resolved ON alerts(is_resolved);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- Insert default categories
INSERT INTO categories (name, description, icon, color) VALUES
  ('Vaccines', 'Vaccines and immunizations', 'Syringe', '#0F766E'),
  ('Medicines', 'Prescription and OTC medicines', 'Pill', '#6366F1'),
  ('Medical Supplies', 'Medical supplies and equipment', 'Bandage', '#F59E0B'),
  ('First Aid', 'First aid supplies', 'HeartPulse', '#EF4444')
ON CONFLICT (name) DO NOTHING;

-- Insert sample barangays
INSERT INTO barangays (name, code, address, contact_number) VALUES
  ('Poblacion', 'BRG001', 'Main Town Proper', '09123456789'),
  ('San Jose', 'BRG002', 'San Jose District', '09123456790'),
  ('San Roque', 'BRG003', 'San Roque Area', '09123456791'),
  ('Santo Niño', 'BRG004', 'Santo Niño District', '09123456792')
ON CONFLICT (code) DO NOTHING;

-- Insert sample medicines (for demo)
INSERT INTO medicines (name, generic_name, category_id, current_stock, min_threshold, max_capacity, unit, expiry_date, supplier, location) 
SELECT 
  m.name,
  m.generic_name,
  c.id,
  m.current_stock,
  m.min_threshold,
  m.max_capacity,
  m.unit,
  m.expiry_date,
  m.supplier,
  m.location
FROM (VALUES
  ('Paracetamol 500mg', 'Paracetamol', 10, 100, '500', '2026-12-31', 'PharmaCo Inc.', 'Shelf A-1'),
  ('Amoxicillin 250mg Caps', 'Amoxicillin', 50, 30, '200', '2026-06-30', 'MedSupply Corp.', 'Shelf B-2'),
  ('Ibuprofen 400mg', 'Ibuprofen', 75, 25, '300', '2027-01-31', 'HealthPlus Ltd.', 'Shelf A-2'),
  ('COVID-19 Vaccine', 'BNT162b2', 5, 20, '100', '2026-09-30', 'Gov Health Dept.', 'Cold Storage'),
  ('Influenza Vaccine', 'Influenza Vaccine', 8, 15, '50', '2026-08-31', 'Gov Health Dept.', 'Cold Storage'),
  ('Saline Solution 500ml', 'Sodium Chloride', 45, 20, '100', '2027-06-30', 'MedSupply Corp.', 'Shelf C-1'),
  ('Bandage Roll Large', 'Cotton Bandage', 100, 30, '200', NULL, 'FirstAid Co.', 'Drawer D-1'),
  ('Digital Thermometer', 'Thermometer', 15, 5, '30', NULL, 'MedTech Inc.', 'Equipment Room'),
  ('Syringe 3ml', 'Syringe', 200, 50, '500', '2027-12-31', 'MedSupply Corp.', 'Drawer E-1'),
  ('Surgical Gloves', 'Latex Gloves', 150, 40, '400', '2026-11-30', 'SafetyGear Inc.', 'Drawer E-2'),
  ('ORS Packet', 'Oral Rehydration Salt', 80, 25, '200', '2027-03-31', 'WHO/UNICEF', 'Shelf D-1'),
  ('Vitamin C 500mg', 'Ascorbic Acid', 60, 30, '250', '2026-10-31', 'PharmaCo Inc.', 'Shelf B-3'),
  ('Metronidazole 500mg', 'Metronidazole', 25, 20, '150', '2026-08-31', 'MedSupply Corp.', 'Shelf C-2'),
  ('Cotton Balls', 'Cotton', 200, 50, '500', NULL, 'FirstAid Co.', 'Drawer D-2'),
  ('Antiseptic Solution', 'Povidone Iodine', 30, 15, '80', '2027-02-28', 'SafetyGear Inc.', 'Shelf C-3')
) AS m(name, generic_name, current_stock, min_threshold, max_capacity, unit, expiry_date, supplier, location)
JOIN categories c ON c.name = CASE 
  WHEN m.name IN ('COVID-19 Vaccine', 'Influenza Vaccine') THEN 'Vaccines'
  WHEN m.name IN ('Bandage Roll Large', 'Cotton Balls', 'Antiseptic Solution', 'Surgical Gloves', 'Digital Thermometer', 'Syringe 3ml') THEN 'Medical Supplies'
  ELSE 'Medicines'
END;

-- Function to automatically create alerts when stock is low
CREATE OR REPLACE FUNCTION check_stock_levels()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete existing unresolved alerts for this medicine
  DELETE FROM alerts WHERE medicine_id = NEW.id AND is_resolved = false;
  
  -- Create new alert based on stock level
  IF NEW.current_stock = 0 THEN
    INSERT INTO alerts (medicine_id, alert_type, message)
    VALUES (NEW.id, 'critical', NEW.name || ' is out of stock! Immediate restock required.');
  ELSIF NEW.min_threshold > 0 AND NEW.current_stock <= NEW.min_threshold * 0.1 THEN
    INSERT INTO alerts (medicine_id, alert_type, message)
    VALUES (NEW.id, 'high', NEW.name || ' is critically low (' || NEW.current_stock || ' ' || NEW.unit || ' remaining).');
  ELSIF NEW.min_threshold > 0 AND NEW.current_stock <= NEW.min_threshold * 0.25 THEN
    INSERT INTO alerts (medicine_id, alert_type, message)
    VALUES (NEW.id, 'medium', NEW.name || ' stock is running low (' || NEW.current_stock || ' ' || NEW.unit || ').');
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for stock level checking
DROP TRIGGER IF EXISTS stock_level_check ON medicines;
CREATE TRIGGER stock_level_check
AFTER INSERT OR UPDATE OF current_stock ON medicines
FOR EACH ROW
EXECUTE FUNCTION check_stock_levels();

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at TRIGGER AS $$
BEGIN
  NEW()
RETURNS.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS medicines_updated_at ON medicines;
CREATE TRIGGER medicines_updated_at
BEFORE UPDATE ON medicines
FOR EACH ROW
EXECUTE FUNCTION update_updated_at();

-- Enable Row Level Security (RLS)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE barangays ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (allow all for demo - in production, customize based on user role)
CREATE POLICY "Allow all access to categories" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to medicines" ON medicines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to stock_movements" ON stock_movements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to barangays" ON barangays FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to notifications" ON notifications FOR ALL USING (true) WITH CHECK (true);
