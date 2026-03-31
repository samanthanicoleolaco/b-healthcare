'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Bandage, Package } from 'lucide-react';
import Link from 'next/link';
import MedicineCard from '@/components/MedicineCard';
import { supabase, Medicine } from '@/lib/supabase';

export default function SuppliesPage() {
    const searchParams = useSearchParams();
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [loading, setLoading] = useState(true);

    // Get category from URL - shared filter from sidebar
    const urlCategory = searchParams.get('category') || 'all';

    useEffect(() => {
        async function fetchSupplies() {
            try {
                let query = supabase
                    .from('medicines')
                    .select('*, categories(name)')
                    .order('name');

                // Apply category filter from sidebar if not 'all'
                if (urlCategory && urlCategory !== 'all') {
                    query = query.eq('categories.name', urlCategory);
                } else {
                    // Default to Medical Supplies for this page
                    query = query.eq('categories.name', 'Medical Supplies');
                }

                const { data, error } = await query;

                if (error) throw error;
                setMedicines(data || []);
            } catch (error) {
                console.error('Error fetching supplies:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchSupplies();
    }, [urlCategory]);

    const totalStock = medicines.reduce((sum, m) => sum + m.current_stock, 0);

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Medical Supplies</h1>
                    <p>Track medical supplies and equipment</p>
                </div>
                <Link href="/medicines/new" className="btn btn-primary">
                    <Plus size={18} />
                    Add Supply
                </Link>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#D97706' }}>
                        <Bandage size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{medicines.length}</div>
                        <div className="stat-label">Supply Types</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon success">
                        <Package size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{totalStock.toLocaleString()}</div>
                        <div className="stat-label">Total Units</div>
                    </div>
                </div>
            </div>

            {/* Supplies Grid */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <Bandage size={40} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
                </div>
            ) : medicines.length > 0 ? (
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                    {medicines.map((medicine, idx) => (
                        <div key={medicine.id} className="animate-fadeIn" style={{ opacity: 0, animationDelay: `${idx * 0.05}s` }}>
                            <MedicineCard medicine={medicine} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <Bandage size={64} className="empty-state-icon" />
                    <h3 className="empty-state-title">No Medical Supplies Yet</h3>
                    <p className="empty-state-message">
                        Add medical supplies to track your inventory.
                    </p>
                    <Link href="/medicines/new" className="btn btn-primary">
                        <Plus size={18} />
                        Add Supply
                    </Link>
                </div>
            )}
        </>
    );
}
