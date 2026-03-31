// Simple setup script using fetch
// Run this in Node.js to set up the database

const SUPABASE_URL = 'https://wbxukarpsxaifkkziscx.supabase.co';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndieHVrYXJwc3hhaWZra3ppc2N4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyOTM1MDYsImV4cCI6MjA4ODg2OTUwNn0.S_Sc6zmc7oXECTB4UnDzboOlY-sQQwJZ8tFRE3bAn00';

const SQL = `
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all access to categories" ON categories FOR ALL USING (true) WITH CHECK (true);

-- Default categories
INSERT INTO categories (name, description, icon, color) VALUES
  ('Vaccines', 'Vaccines and immunizations', 'Syringe', '#0F766E'),
  ('Medicines', 'Prescription and OTC medicines', 'Pill', '#6366F1'),
  ('Medical Supplies', 'Medical supplies and equipment', 'Bandage', '#F59E0B'),
  ('First Aid', 'First aid supplies', 'HeartPulse', '#EF4444')
ON CONFLICT (name) DO NOTHING;
`;

async function runSQL() {
    console.log('Setting up database...');

    try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': ANON_KEY,
                'Authorization': `Bearer ${ANON_KEY}`,
                'Prefer': 'return=minimal'
            },
            body: JSON.stringify({ query: SQL })
        });

        if (response.ok) {
            console.log('Database setup successful!');
        } else {
            const error = await response.text();
            console.log('Response:', response.status, error);

            // Try alternative approach - insert directly
            console.log('\nTrying direct insert...');
            await setupWithDirectInsert();
        }
    } catch (error) {
        console.error('Error:', error.message);
        console.log('\nTrying direct insert approach...');
        await setupWithDirectInsert();
    }
}

async function setupWithDirectInsert() {
    const categories = [
        { name: 'Vaccines', description: 'Vaccines and immunizations', icon: 'Syringe', color: '#0F766E' },
        { name: 'Medicines', description: 'Prescription and OTC medicines', icon: 'Pill', color: '#6366F1' },
        { name: 'Medical Supplies', description: 'Medical supplies and equipment', icon: 'Bandage', color: '#F59E0B' },
        { name: 'First Aid', description: 'First aid supplies', icon: 'HeartPulse', color: '#EF4444' }
    ];

    for (const cat of categories) {
        try {
            const response = await fetch(`${SUPABASE_URL}/rest/v1/categories`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'apikey': ANON_KEY,
                    'Authorization': `Bearer ${ANON_KEY}`,
                    'Prefer': 'resolution=merge-duplicates'
                },
                body: JSON.stringify(cat)
            });

            if (response.ok || response.status === 201) {
                console.log(`✓ Added: ${cat.name}`);
            } else {
                const error = await response.text();
                console.log(`✗ ${cat.name}: ${error.substring(0, 100)}`);
            }
        } catch (err) {
            console.log(`Error adding ${cat.name}:`, err.message);
        }
    }

    console.log('\nDone! Try adding a category in the app.');
}

runSQL();
