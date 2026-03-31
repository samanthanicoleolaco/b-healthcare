import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types for TypeScript
export interface Medicine {
    id: string;
    name: string;
    generic_name: string | null;
    brand_name: string | null;
    category_id: string;
    description: string | null;
    current_stock: number;
    min_threshold: number;
    max_capacity: number;
    unit: string;
    expiry_date: string | null;
    batch_number: string | null;
    supplier: string | null;
    location: string | null;
    barcode: string | null;
    created_at: string;
    updated_at: string;
    // Joined fields
    categories?: {
        name: string;
    };
}

export interface Category {
    id: string;
    name: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    created_at: string;
}

export interface StockMovement {
    id: string;
    medicine_id: string;
    quantity: number;
    movement_type: 'in' | 'out' | 'adjustment' | 'transfer' | 'expired' | 'damaged';
    notes: string | null;
    performed_by: string | null;
    created_at: string;
}

export interface Alert {
    id: string;
    medicine_id: string;
    alert_type: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    is_resolved: boolean;
    created_at: string;
    resolved_at: string | null;
    // Joined fields
    medicines?: {
        name: string;
    };
}

export interface Barangay {
    id: string;
    name: string;
    code: string;
    address: string | null;
    contact_number: string | null;
    is_active: boolean;
    created_at: string;
}

export interface User {
    id: string;
    email: string;
    full_name: string | null;
    role: 'admin' | 'bhw' | 'pharmacist' | 'viewer';
    barangay_id: string | null;
    created_at: string;
}

// Healthcare System Types
export interface HealthFocus {
    id: string;
    focus_type: string;
    risk_level: 'green' | 'yellow' | 'red';
    description: string | null;
    date: string;
    created_at: string;
}

export interface MedicineInventory {
    id: string;
    medicine_name: string;
    quantity: number;
    expiry_date: string | null;
    barangay: string | null;
    min_threshold: number;
    created_at: string;
    updated_at: string;
}

export interface BarangayMedicineStock {
    id: string;
    barangay_name: string;
    medicine: string;
    quantity: number;
    created_at: string;
    updated_at: string;
}

// Risk level calculation helper
export function calculateRiskLevel(
    currentStock: number,
    minThreshold: number,
    maxCapacity: number
): 'critical' | 'high' | 'medium' | 'low' | 'healthy' {
    if (currentStock === 0) return 'critical';
    if (minThreshold <= 0) return 'healthy';

    const percentageOfMin = (currentStock / minThreshold) * 100;
    const percentageOfMax = (currentStock / maxCapacity) * 100;

    if (percentageOfMin <= 10) return 'critical';
    if (percentageOfMin <= 25) return 'high';
    if (percentageOfMin <= 50) return 'medium';
    if (percentageOfMax >= 50) return 'healthy';
    return 'low';
}

// Get risk color
export function getRiskColor(level: string): string {
    const colors: Record<string, string> = {
        critical: '#DC2626',
        high: '#EA580C',
        medium: '#CA8A04',
        low: '#16A34A',
        healthy: '#059669'
    };
    return colors[level] || colors.low;
}

// Get risk label
export function getRiskLabel(level: string): string {
    const labels: Record<string, string> = {
        critical: 'Out of Stock',
        high: 'Very Low Stock',
        medium: 'Low Stock',
        low: 'Adequate Stock',
        healthy: 'Well Stocked'
    };
    return labels[level] || labels.low;
}
