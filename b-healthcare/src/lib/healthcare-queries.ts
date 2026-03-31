/**
 * Healthcare System Supabase Queries
 * 
 * CRUD operations for:
 * - Health Focus (vaccination, dengue, malnutrition monitoring)
 * - Medicine Inventory
 * - Barangay Medicine Stock
 */

import { supabase, HealthFocus, MedicineInventory, BarangayMedicineStock } from './supabase';

// ============================================
// HEALTH FOCUS (Vaccination, Dengue, Malnutrition)
// ============================================

// Get all health focus records
export async function getHealthFocus() {
    const { data, error } = await supabase
        .from('health_focus')
        .select('*')
        .order('date', { ascending: false });

    if (error) throw error;
    return data as HealthFocus[];
}

// Add new health focus record
export async function addHealthFocus(focus: {
    focus_type: string;
    risk_level: 'green' | 'yellow' | 'red';
    description?: string;
    date?: string;
}) {
    const insertData = { ...focus };
    if (!insertData.date) {
        delete insertData.date;
    }

    const { data, error } = await supabase
        .from('health_focus')
        .insert(insertData)
        .select()
        .single();

    if (error) throw error;
    return data as HealthFocus;
}

// Update health focus
export async function updateHealthFocus(id: string, updates: {
    focus_type?: string;
    risk_level?: 'green' | 'yellow' | 'red';
    description?: string;
    date?: string;
}) {
    const { data, error } = await supabase
        .from('health_focus')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data as HealthFocus;
}

// Delete health focus
export async function deleteHealthFocus(id: string) {
    const { error } = await supabase
        .from('health_focus')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// ============================================
// MEDICINE INVENTORY
// ============================================

// Get all medicines
export async function getMedicineInventory() {
    const { data, error } = await supabase
        .from('medicine_inventory')
        .select('*')
        .order('medicine_name');

    if (error) throw error;
    return data as MedicineInventory[];
}

// Get low stock medicines (quantity < 20)
export async function getLowStockMedicines() {
    const { data, error } = await supabase
        .from('medicine_inventory')
        .select('*')
        .lt('quantity', 20)
        .order('quantity');

    if (error) throw error;
    return data as MedicineInventory[];
}

// Get critical stock medicines (quantity < 10)
export async function getCriticalStockMedicines() {
    const { data, error } = await supabase
        .from('medicine_inventory')
        .select('*')
        .lt('quantity', 10)
        .order('quantity');

    if (error) throw error;
    return data as MedicineInventory[];
}

// Get expired medicines
export async function getExpiredMedicines() {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
        .from('medicine_inventory')
        .select('*')
        .lt('expiry_date', today)
        .order('expiry_date');

    if (error) throw error;
    return data as MedicineInventory[];
}

// Add new medicine
export async function addMedicine(medicine: {
    medicine_name: string;
    quantity: number;
    expiry_date?: string;
    barangay?: string;
    min_threshold?: number;
}) {
    const insertData = { ...medicine };
    if (!insertData.expiry_date) {
        delete insertData.expiry_date;
    }

    const { data, error } = await supabase
        .from('medicine_inventory')
        .insert(insertData)
        .select()
        .single();

    if (error) throw error;
    return data as MedicineInventory;
}

// Update medicine
export async function updateMedicine(id: string, updates: {
    medicine_name?: string;
    quantity?: number;
    expiry_date?: string;
    barangay?: string;
    min_threshold?: number;
}) {
    const { data, error } = await supabase
        .from('medicine_inventory')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data as MedicineInventory;
}

// Delete medicine
export async function deleteMedicine(id: string) {
    const { error } = await supabase
        .from('medicine_inventory')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// ============================================
// BARANGAY MEDICINE STOCK
// ============================================

// Get all barangay stock
export async function getBarangayStock() {
    const { data, error } = await supabase
        .from('barangay_medicine_stock')
        .select('*')
        .order('barangay_name');

    if (error) throw error;
    return data as BarangayMedicineStock[];
}

// Get stock by barangay
export async function getStockByBarangay(barangayName: string) {
    const { data, error } = await supabase
        .from('barangay_medicine_stock')
        .select('*')
        .eq('barangay_name', barangayName)
        .order('medicine');

    if (error) throw error;
    return data as BarangayMedicineStock[];
}

// Get low stock in barangays (quantity < 20)
export async function getLowStockByBarangay() {
    const { data, error } = await supabase
        .from('barangay_medicine_stock')
        .select('*')
        .lt('quantity', 20)
        .order('quantity');

    if (error) throw error;
    return data as BarangayMedicineStock[];
}

// Add barangay stock
export async function addBarangayStock(stock: {
    barangay_name: string;
    medicine: string;
    quantity: number;
}) {
    const { data, error } = await supabase
        .from('barangay_medicine_stock')
        .insert(stock)
        .select()
        .single();

    if (error) throw error;
    return data as BarangayMedicineStock;
}

// Update barangay stock
export async function updateBarangayStock(id: string, updates: {
    barangay_name?: string;
    medicine?: string;
    quantity?: number;
}) {
    const { data, error } = await supabase
        .from('barangay_medicine_stock')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data as BarangayMedicineStock;
}

// Delete barangay stock
export async function deleteBarangayStock(id: string) {
    const { error } = await supabase
        .from('barangay_medicine_stock')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// ============================================
// DASHBOARD QUERIES
// ============================================

// Get dashboard summary
export async function getDashboardSummary() {
    const [medicines, lowStock, critical, expired] = await Promise.all([
        getMedicineInventory(),
        getLowStockMedicines(),
        getCriticalStockMedicines(),
        getExpiredMedicines()
    ]);

    const totalQuantity = medicines.reduce((sum, m) => sum + m.quantity, 0);
    const expiringSoon = medicines.filter(m => {
        if (!m.expiry_date) return false;
        const expiry = new Date(m.expiry_date);
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
        return expiry <= thirtyDaysFromNow;
    });

    return {
        totalMedicines: medicines.length,
        totalQuantity,
        lowStockCount: lowStock.length,
        criticalCount: critical.length,
        expiredCount: expired.length,
        expiringSoonCount: expiringSoon.length
    };
}
