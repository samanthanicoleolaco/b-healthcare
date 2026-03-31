// Setup script to create tables in Supabase
// Run with: node scripts/setup-db.js

const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Please set SUPABASE_URL and SUPABASE_SERVICE_KEY environment variables');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setup() {
    console.log('Setting up database...');

    try {
        // Create categories table
        const { error: catError } = await supabase.rpc('create_categories_table', {});
        if (catError) console.log('Categories table might already exist:', catError.message);

        // Insert default categories
        const { error: insertError } = await supabase.from('categories').upsert([
            { name: 'Vaccines', description: 'Vaccines and immunizations', icon: 'Syringe', color: '#0F766E' },
            { name: 'Medicines', description: 'Prescription and OTC medicines', icon: 'Pill', color: '#6366F1' },
            { name: 'Medical Supplies', description: 'Medical supplies and equipment', icon: 'Bandage', color: '#F59E0B' },
            { name: 'First Aid', description: 'First aid supplies', icon: 'HeartPulse', color: '#EF4444' }
        ], { onConflict: 'name' });

        if (insertError) {
            console.log('Error inserting categories:', insertError.message);
        } else {
            console.log('Categories created successfully!');
        }

        console.log('\nSetup complete! The app should now work.');

    } catch (error) {
        console.error('Setup error:', error);
    }

    process.exit(0);
}

setup();
