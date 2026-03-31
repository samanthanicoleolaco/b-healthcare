-- Quick Setup Script for B-Healthcare
-- Run this in your Supabase SQL Editor to set up the database

-- 1. Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create Categories Table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create Barangays Table
CREATE TABLE IF NOT EXISTS barangays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(20) NOT NULL UNIQUE,
  address TEXT,
  contact_number VARCHAR(20),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Create Users Table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(100),
  role VARCHAR(20) DEFAULT 'viewer',
  barangay_id UUID REFERENCES barangays(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Create Medicines Table
CREATE TABLE IF NOT EXISTS medicines (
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

-- 6. Create Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  medicine_id UUID REFERENCES medicines(id) ON DELETE CASCADE,
  alert_type VARCHAR(20) NOT NULL CHECK (alert_type IN ('critical', 'high', 'medium', 'low')),
  message TEXT NOT NULL,
  is_resolved BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- 7. Create Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  notification_type VARCHAR(50) DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE barangays ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- 9. Create Policies (allow all for demo)
CREATE POLICY "Allow all access to categories" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to barangays" ON barangays FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to medicines" ON medicines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to notifications" ON notifications FOR ALL USING (true) WITH CHECK (true);

-- 8. Insert Default Categories
INSERT INTO categories (name, description, icon, color) VALUES
  ('Vaccines', 'Vaccines and immunizations', 'Syringe', '#0F766E'),
  ('Medicines', 'Prescription and OTC medicines', 'Pill', '#6366F1'),
  ('Medical Supplies', 'Medical supplies and equipment', 'Bandage', '#F59E0B'),
  ('First Aid', 'First aid supplies', 'HeartPulse', '#EF4444')
ON CONFLICT (name) DO NOTHING;

-- 9. Insert Sample Barangays
INSERT INTO barangays (name, code, address, contact_number) VALUES
  ('Poblacion', 'BRG001', 'Main Town Proper', '09123456789'),
  ('San Jose', 'BRG002', 'San Jose District', '09123456790'),
  ('San Roque', 'BRG003', 'San Roque Area', '09123456791'),
  ('Santo Nino', 'BRG004', 'Santo Nino District', '09123456792')
ON CONFLICT (code) DO NOTHING;

-- 10. Insert Sample Users
INSERT INTO users (email, full_name, role) VALUES
  ('admin@bhealth.com', 'Admin User', 'admin'),
  ('jane.doe@bhealth.com', 'Jane Doe', 'bhw'),
  ('john.smith@bhealth.com', 'John Smith', 'pharmacist')
ON CONFLICT (email) DO NOTHING;

-- 11. Insert Sample Medicines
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
  ('Paracetamol 500mg', 'Paracetamol', 100, 10, '500', '2026-12-31', 'PharmaCo Inc.', 'Shelf A-1'),
  ('Amoxicillin 250mg Caps', 'Amoxicillin', 50, 30, '200', '2026-06-30', 'MedSupply Corp.', 'Shelf B-2'),
  ('Ibuprofen 400mg', 'Ibuprofen', 75, 25, '300', '2027-01-31', 'HealthPlus Ltd.', 'Shelf A-2'),
  ('COVID-19 Vaccine', 'BNT162b2', 5, 20, '100', '2026-09-30', 'Gov Health Dept.', 'Cold Storage'),
  ('Influenza Vaccine', 'Influenza Vaccine', 8, 15, '50', '2026-08-31', 'Gov Health Dept.', 'Cold Storage'),
  ('Saline Solution 500ml', 'Sodium Chloride', 45, 20, '100', '2027-06-30', 'MedSupply Corp.', 'Shelf C-1'),
  ('Bandage Roll Large', 'Cotton Bandage', 100, 30, '200', NULL, 'FirstAid Co.', 'Drawer D-1'),
  ('Digital Thermometer', 'Thermometer', 15, 5, '30', NULL, 'MedTech Inc.', 'Equipment Room'),
  ('Syringe 3ml', 'Syringe', 200, 50, '500', '2027-12-31', 'MedSupply Corp.', 'Drawer E-1'),
  ('Surgical Gloves', 'Latex Gloves', 150, 40, '400', '2026-11-30', 'SafetyGear Inc.', 'Drawer E-2')
) AS m(name, generic_name, current_stock, min_threshold, max_capacity, unit, expiry_date, supplier, location)
JOIN categories c ON c.name = CASE 
  WHEN m.name IN ('COVID-19 Vaccine', 'Influenza Vaccine') THEN 'Vaccines'
  WHEN m.name IN ('Bandage Roll Large', 'Surgical Gloves', 'Digital Thermometer', 'Syringe 3ml') THEN 'Medical Supplies'
  ELSE 'Medicines'
END;
