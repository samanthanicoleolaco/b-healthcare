// MCP Server for B-Healthcare
// This provides AI-powered features for inventory management

import { supabase, Medicine, Alert, calculateRiskLevel } from './supabase';

// MCP Tool Definitions
export const mcpTools = {
    // Get inventory overview with risk analysis
    getInventoryOverview: async () => {
        const { data: medicines, error } = await supabase
            .from('medicines')
            .select('*');

        if (error) throw error;

        const overview = medicines.map(med => ({
            ...med,
            riskLevel: calculateRiskLevel(med.current_stock, med.min_threshold, med.max_capacity)
        }));

        const critical = overview.filter(m => m.riskLevel === 'critical').length;
        const high = overview.filter(m => m.riskLevel === 'high').length;
        const medium = overview.filter(m => m.riskLevel === 'medium').length;
        const low = overview.filter(m => m.riskLevel === 'low' || m.riskLevel === 'healthy').length;

        return {
            total: medicines.length,
            critical,
            high,
            medium,
            low,
            medicines: overview
        };
    },

    // Get alerts summary
    getAlertsSummary: async () => {
        const { data: alerts, error } = await supabase
            .from('alerts')
            .select('*, medicines(name)')
            .eq('is_resolved', false)
            .order('created_at', { ascending: false })
            .limit(20);

        if (error) throw error;

        return {
            total: alerts.length,
            critical: alerts.filter(a => a.alert_type === 'critical').length,
            high: alerts.filter(a => a.alert_type === 'high').length,
            medium: alerts.filter(a => a.alert_type === 'medium').length,
            alerts
        };
    },

    // Get medicines by category
    getMedicinesByCategory: async (categoryName: string) => {
        const { data: medicines, error } = await supabase
            .from('medicines')
            .select('*, categories(name)')
            .eq('categories.name', categoryName);

        if (error) throw error;

        return medicines.map(med => ({
            ...med,
            riskLevel: calculateRiskLevel(med.current_stock, med.min_threshold, med.max_capacity)
        }));
    },

    // Get low stock medicines (for reorder suggestions)
    getLowStockMedicines: async () => {
        const { data: medicines, error } = await supabase
            .from('medicines')
            .select('*');

        if (error) throw error;

        const lowStock = medicines
            .filter(med => {
                const risk = calculateRiskLevel(med.current_stock, med.min_threshold, med.max_capacity);
                return risk !== 'healthy' && risk !== 'low';
            })
            .map(med => ({
                ...med,
                riskLevel: calculateRiskLevel(med.current_stock, med.min_threshold, med.max_capacity),
                suggestedReorder: Math.max(med.max_capacity - med.current_stock, med.min_threshold * 2 - med.current_stock)
            }))
            .sort((a, b) => {
                const riskOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, healthy: 4 };
                return riskOrder[a.riskLevel as string] - riskOrder[b.riskLevel as string];
            });

        return lowStock;
    },

    // Get expiring medicines (within 30 days)
    getExpiringMedicines: async (days: number = 30) => {
        const futureDate = new Date();
        futureDate.setDate(futureDate.getDate() + days);

        const { data: medicines, error } = await supabase
            .from('medicines')
            .select('*')
            .lte('expiry_date', futureDate.toISOString().split('T')[0])
            .gte('expiry_date', new Date().toISOString().split('T')[0])
            .order('expiry_date', { ascending: true });

        if (error) throw error;

        return medicines;
    },

    // Search medicines
    searchMedicines: async (query: string) => {
        const { data: medicines, error } = await supabase
            .from('medicines')
            .select('*, categories(name)')
            .or(`name.ilike.%${query}%,generic_name.ilike.%${query}%,brand_name.ilike.%${query}%`);

        if (error) throw error;

        return medicines.map(med => ({
            ...med,
            riskLevel: calculateRiskLevel(med.current_stock, med.min_threshold, med.max_capacity)
        }));
    },

    // Get stock movement history
    getStockHistory: async (medicineId: string, limit: number = 20) => {
        const { data: movements, error } = await supabase
            .from('stock_movements')
            .select('*')
            .eq('medicine_id', medicineId)
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) throw error;

        return movements;
    },

    // Add stock movement
    addStockMovement: async (
        medicineId: string,
        quantity: number,
        movementType: 'in' | 'out' | 'adjustment' | 'expired' | 'damaged',
        notes?: string,
        performedBy?: string
    ) => {
        // First, get current medicine
        const { data: medicine, error: medError } = await supabase
            .from('medicines')
            .select('current_stock')
            .eq('id', medicineId)
            .single();

        if (medError) throw medError;

        // Calculate new stock
        let newStock = medicine.current_stock;
        if (movementType === 'in') {
            newStock += quantity;
        } else if (movementType === 'out' || movementType === 'expired' || movementType === 'damaged') {
            newStock = Math.max(0, newStock - quantity);
        } else if (movementType === 'adjustment') {
            newStock = quantity;
        }

        // Update medicine stock
        const { error: updateError } = await supabase
            .from('medicines')
            .update({ current_stock: newStock })
            .eq('id', medicineId);

        if (updateError) throw updateError;

        // Add movement record
        const { error: insertError } = await supabase
            .from('stock_movements')
            .insert({
                medicine_id: medicineId,
                quantity,
                movement_type: movementType,
                notes,
                performed_by: performedBy
            });

        if (insertError) throw insertError;

        return { success: true, newStock };
    },

    // Resolve alert
    resolveAlert: async (alertId: string) => {
        const { error } = await supabase
            .from('alerts')
            .update({
                is_resolved: true,
                resolved_at: new Date().toISOString()
            })
            .eq('id', alertId);

        if (error) throw error;

        return { success: true };
    },

    // Get analytics data
    getAnalytics: async () => {
        // Get medicines
        const { data: medicines } = await supabase.from('medicines').select('*');

        // Get stock movements for last 30 days
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const { data: movements } = await supabase
            .from('stock_movements')
            .select('*')
            .gte('created_at', thirtyDaysAgo.toISOString());

        // Calculate totals
        const totalStock = medicines?.reduce((sum, m) => sum + m.current_stock, 0) || 0;
        const totalValue = medicines?.reduce((sum, m) => sum + (m.current_stock * 10), 0) || 0; // Simplified value calculation

        // Stock in vs out
        const stockIn = movements?.filter(m => m.movement_type === 'in').reduce((sum, m) => sum + m.quantity, 0) || 0;
        const stockOut = movements?.filter(m => m.movement_type === 'out').reduce((sum, m) => sum + m.quantity, 0) || 0;

        // By category
        const byCategory = medicines?.reduce((acc, m) => {
            const cat = m.category_id || 'Unknown';
            if (!acc[cat]) acc[cat] = { count: 0, stock: 0 };
            acc[cat].count++;
            acc[cat].stock += m.current_stock;
            return acc;
        }, {} as Record<string, { count: number; stock: number }>) || {};

        return {
            totalMedicines: medicines?.length || 0,
            totalStock,
            totalValue,
            stockIn,
            stockOut,
            byCategory,
            recentMovements: movements?.slice(0, 10) || []
        };
    }
};

// Export tool definitions for MCP
export type MCPTools = typeof mcpTools;
