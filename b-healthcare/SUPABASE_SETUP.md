# B-Healthcare Supabase Setup

## Quick Start

### 1. Environment Configuration

The app is already configured to connect to Supabase. Update `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://wbxukarpsxaifkkziscx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 2. Install Dependencies

```bash
npm install
```

The `@supabase/supabase-js` package is already in package.json.

### 3. Set Up Database

Go to your Supabase SQL Editor (https://wbxukarpsxaifkkziscx.supabase.co) and run the SQL in `supabase/quick-setup.sql`.

Or copy and run this minimal SQL:

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all" ON categories FOR ALL USING (true) WITH CHECK (true);

-- Insert default categories
INSERT INTO categories (name, description, icon, color) VALUES
  ('Vaccines', 'Vaccines and immunizations', 'Syringe', '#0F766E'),
  ('Medicines', 'Prescription and OTC medicines', 'Pill', '#6366F1'),
  ('Medical Supplies', 'Medical supplies and equipment', 'Bandage', '#F59E0B'),
  ('First Aid', 'First aid supplies', 'HeartPulse', '#EF4444')
ON CONFLICT (name) DO NOTHING;
```

## Using Supabase Client

### Import the client

```typescript
import { supabase } from '@/lib/supabase';
```

### Example Queries

```typescript
// Fetch all categories
const { data: categories, error } = await supabase
  .from('categories')
  .select('*')
  .order('name');

// Add a category
const { data, error } = await supabase
  .from('categories')
  .insert({ name: 'New Category' })
  .select();

// Fetch medicines with category
const { data: medicines } = await supabase
  .from('medicines')
  .select('*, categories(name)');
```

## File Structure

```
src/lib/
├── supabase.ts          # Main Supabase client
├── supabase-example.ts  # Example queries
supabase/
├── quick-setup.sql      # Database setup SQL
└── schema.sql          # Full schema
```

## Running the App

```bash
npm run dev
```

Open http://localhost:3000
