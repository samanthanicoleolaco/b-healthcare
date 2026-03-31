import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Example usage:
 * 
 * import { supabase } from './supabaseClient';
 * 
 * async function getCategories() {
 *   const { data, error } = await supabase
 *     .from('categories')
 *     .select('*');
 *     
 *   if (error) console.error(error);
 *   return data;
 * }
 */
