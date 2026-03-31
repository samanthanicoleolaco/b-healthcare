-- FIX: RLS policies were missing WITH CHECK (true)
-- This caused "TypeError: Failed to fetch" on INSERT operations
-- Run this in your Supabase SQL Editor to fix the issue

-- Drop old policies (without WITH CHECK)
DROP POLICY IF EXISTS "Allow all access to categories" ON categories;
DROP POLICY IF EXISTS "Allow all access to medicines" ON medicines;
DROP POLICY IF EXISTS "Allow all access to stock_movements" ON stock_movements;
DROP POLICY IF EXISTS "Allow all access to alerts" ON alerts;
DROP POLICY IF EXISTS "Allow all access to barangays" ON barangays;
DROP POLICY IF EXISTS "Allow all access to users" ON users;
DROP POLICY IF EXISTS "Allow all access to notifications" ON notifications;

-- Recreate policies WITH CHECK (true) to allow INSERT/UPDATE
CREATE POLICY "Allow all access to categories" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to medicines" ON medicines FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to stock_movements" ON stock_movements FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to alerts" ON alerts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to barangays" ON barangays FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to users" ON users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to notifications" ON notifications FOR ALL USING (true) WITH CHECK (true);
