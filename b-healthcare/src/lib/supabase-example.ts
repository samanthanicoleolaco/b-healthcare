/**
 * Supabase Database Setup Example
 * 
 * This file shows how to connect and query data from Supabase.
 * 
 * INSTALLATION:
 * The @supabase/supabase-js package is already installed in package.json
 * 
 * ENVIRONMENT VARIABLES (.env.local):
 * NEXT_PUBLIC_SUPABASE_URL=https://wbxukarpsxaifkkziscx.supabase.co
 * NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
 * 
 * SETUP:
 * 1. Copy the content of supabase/quick-setup.sql to Supabase SQL Editor
 * 2. Run the SQL to create tables
 * 3. The app will automatically connect
 */

import { supabase } from './supabase';

export { supabase };

// Example: Fetch all categories
export async function getCategories() {
    const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

    if (error) {
        console.error('Error fetching categories:', error);
        throw error;
    }

    return data;
}

// Example: Fetch all medicines with category
export async function getMedicines() {
    const { data, error } = await supabase
        .from('medicines')
        .select(`
      *,
      categories (
        name
      )
    `)
        .order('name');

    if (error) {
        console.error('Error fetching medicines:', error);
        throw error;
    }

    return data;
}

// Example: Add a new category
export async function addCategory(category: {
    name: string;
    description?: string;
    icon?: string;
    color?: string;
}) {
    const { data, error } = await supabase
        .from('categories')
        .insert(category)
        .select()
        .single();

    if (error) {
        console.error('Error adding category:', error);
        throw error;
    }

    return data;
}

// Example: Fetch all barangays
export async function getBarangays() {
    const { data, error } = await supabase
        .from('barangays')
        .select('*')
        .eq('is_active', true)
        .order('name');

    if (error) {
        console.error('Error fetching barangays:', error);
        throw error;
    }

    return data;
}

// Example: Fetch all users
export async function getUsers() {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching users:', error);
        throw error;
    }

    return data;
}

// Example: Add a new medicine
export async function addMedicine(medicine: {
    name: string;
    generic_name?: string;
    category_id: string;
    current_stock: number;
    min_threshold: number;
    max_capacity: number;
    unit?: string;
}) {
    const { data, error } = await supabase
        .from('medicines')
        .insert(medicine)
        .select()
        .single();

    if (error) {
        console.error('Error adding medicine:', error);
        throw error;
    }

    return data;
}
