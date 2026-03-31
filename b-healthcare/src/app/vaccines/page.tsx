'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Syringe, Package } from 'lucide-react';
import Link from 'next/link';
import MedicineCard from '@/components/MedicineCard';
import { supabase, Medicine } from '@/lib/supabase';

export default function VaccinesPage() {
    const searchParams = useSearchParams();
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [loading, setLoading] = useState(true);

    // Get category from URL - shared filter from sidebar
    const urlCategory = searchParams.get('category') || 'all';

    useEffect(() => {
        async function fetchVaccines() {
            try {
                let query = supabase
                    .from('medicines')
                    .select('*, categories(name)')
                    .order('name');

                // Apply category filter from sidebar if not 'all'
                if (urlCategory && urlCategory !== 'all') {
                    query = query.eq('categories.name', urlCategory);
                } else {
                    // Default to Vaccines for this page
                    query = query.eq('categories.name', 'Vaccines');
                }

                const { data, error } = await query;

                if (error) throw error;
                setMedicines(data || []);
            } catch (error) {
                console.error('Error fetching vaccines:', error);
            } finally {
                setLoading(false);
            }
        }

        fetchVaccines();
    }, [urlCategory]);

    const totalStock = medicines.reduce((sum, m) => sum + m.current_stock, 0);

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Vaccines</h1>
                    <p>Manage vaccination inventory and immunizations</p>
                </div>
                <Link href="/medicines/new" className="btn btn-primary">
                    <Plus size={18} />
                    Add Vaccine
                </Link>
            </div>

            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="stat-card">
                    <div className="stat-icon primary">
                        <Syringe size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{medicines.length}</div>
                        <div className="stat-label">Vaccine Types</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon success">
                        <Package size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{totalStock}</div>
                        <div className="stat-label">Total Doses Available</div>
                    </div>
                </div>
            </div>

            {/* Vaccines Grid */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <Syringe size={40} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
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
                    <Syringe size={64} className="empty-state-icon" />
                    <h3 className="empty-state-title">No Vaccines Yet</h3>
                    <p className="empty-state-message">
                        Add vaccines to track your immunization inventory.
                    </p>
                    <Link href="/medicines/new" className="btn btn-primary">
                        <Plus size={18} />
                        Add Vaccine
                    </Link>
                </div>
            )}
        </>
    );
}
