'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Plus, Search, Grid, List, Package, X } from 'lucide-react';
import Link from 'next/link';
import MedicineCard from '@/components/MedicineCard';
import { supabase, Medicine } from '@/lib/supabase';

export default function MedicinesPage() {
    const searchParams = useSearchParams();
    const [medicines, setMedicines] = useState<Medicine[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

    // Get category from URL - shared filter from sidebar
    const urlCategory = searchParams.get('category') || 'all';
    const [categoryFilter, setCategoryFilter] = useState(urlCategory);

    // Sync category from URL when it changes
    useEffect(() => {
        const urlCat = searchParams.get('category') || 'all';
        setCategoryFilter(urlCat);
    }, [searchParams]);

    const fetchMedicines = async () => {
      try {
        const { data, error } = await supabase
          .from('medicines')
          .select('*, categories(name)')
          .order('name');

        if (error) throw error;
        setMedicines(data || []);
      } catch (error) {
        console.error('Error fetching medicines:', error);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      fetchMedicines();

      // Subscribe to real-time changes
      const channel = supabase
        .channel('medicines-list')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, fetchMedicines)
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }, []);

    // Filter medicines
    const filteredMedicines = medicines.filter(medicine => {
        const matchesSearch =
            medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (medicine.generic_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

        const matchesCategory = categoryFilter === 'all' ||
            medicine.categories?.name?.toLowerCase() === categoryFilter.toLowerCase();

        return matchesSearch && matchesCategory;
    });

    // Get unique categories
    const categories = [...new Set(medicines.map(m => m.categories?.name).filter(Boolean))];

    const clearFilters = () => {
        setSearchQuery('');
        setCategoryFilter('all');
    };

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Medicine Inventory</h1>
                    <p>Manage and track all medicines in your facility</p>
                </div>
                <Link href="/medicines/new" className="btn btn-primary">
                    <Plus size={18} />
                    Add Medicine
                </Link>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{
                    display: 'flex',
                    gap: 'var(--space-md)',
                    alignItems: 'center',
                    flexWrap: 'wrap'
                }}>
                    <div className="topbar-search" style={{ flex: 1, minWidth: '200px', borderRadius: 'var(--radius-md)' }}>
                        <Search size={18} style={{ color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            placeholder="Search medicines..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>

                    <select
                        className="form-input form-select"
                        style={{ width: 'auto', minWidth: '160px' }}
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="all">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>

                    {(searchQuery || categoryFilter !== 'all') && (
                        <button
                            onClick={clearFilters}
                            className="btn btn-ghost btn-sm"
                        >
                            <X size={14} />
                            Clear Filters
                        </button>
                    )}

                    <div style={{ display: 'flex', gap: '4px', marginLeft: 'auto' }}>
                        <button
                            className={`btn btn-icon ${viewMode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('grid')}
                            title="Grid view"
                        >
                            <Grid size={18} />
                        </button>
                        <button
                            className={`btn btn-icon ${viewMode === 'list' ? 'btn-primary' : 'btn-secondary'}`}
                            onClick={() => setViewMode('list')}
                            title="List view"
                        >
                            <List size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Results count */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 'var(--space-md)'
            }}>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Showing {filteredMedicines.length} of {medicines.length} medicines
                </p>
                {searchQuery && (
                    <span style={{
                        fontSize: 13,
                        color: 'var(--primary)',
                        background: 'var(--primary-subtle)',
                        padding: '4px 10px',
                        borderRadius: 'var(--radius-full)'
                    }}>
                        Searching: "{searchQuery}"
                    </span>
                )}
            </div>

            {/* Loading State */}
            {loading && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    padding: 'var(--space-3xl)'
                }}>
                    <Package size={40} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
                </div>
            )}

            {/* Grid View */}
            {!loading && viewMode === 'grid' && (
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                    {filteredMedicines.map((medicine, idx) => (
                        <div key={medicine.id} className="animate-fadeIn" style={{ opacity: 0, animationDelay: `${idx * 0.03}s` }}>
                            <MedicineCard medicine={medicine} />
                        </div>
                    ))}
                </div>
            )}

            {/* List View */}
            {!loading && viewMode === 'list' && (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Medicine</th>
                                <th>Category</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th>Location</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredMedicines.map((medicine) => {
                                const stockPercentage = medicine.max_capacity > 0
                                    ? (medicine.current_stock / medicine.max_capacity) * 100
                                    : 0;
                                const riskLevel =
                                    medicine.current_stock === 0 ? 'critical' :
                                        stockPercentage <= 10 ? 'critical' :
                                            stockPercentage <= 25 ? 'high' :
                                                stockPercentage <= 50 ? 'medium' : 'healthy';

                                return (
                                    <tr key={medicine.id}>
                                        <td>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{medicine.name}</div>
                                                {medicine.generic_name && (
                                                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                                        {medicine.generic_name}
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            {medicine.categories && (
                                                <span className={`category-pill ${medicine.categories.name.toLowerCase()}`}>
                                                    {medicine.categories.name}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <div>
                                                <span style={{ fontWeight: 600 }}>{medicine.current_stock}</span>
                                                <span style={{ color: 'var(--text-muted)' }}> {medicine.unit}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`risk-badge ${riskLevel}`}>
                                                {riskLevel === 'critical' ? 'Out of Stock' :
                                                    riskLevel === 'high' ? 'Very Low' :
                                                        riskLevel === 'medium' ? 'Low Stock' : 'OK'}
                                            </span>
                                        </td>
                                        <td style={{ color: 'var(--text-secondary)' }}>
                                            {medicine.location || '-'}
                                        </td>
                                        <td>
                                            <Link href={`/medicines/${medicine.id}`} className="btn btn-sm btn-ghost">
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Empty State */}
            {!loading && filteredMedicines.length === 0 && (
                <div className="empty-state">
                    <Package size={64} className="empty-state-icon" />
                    <h3 className="empty-state-title">No medicines found</h3>
                    <p className="empty-state-message">
                        {searchQuery || categoryFilter !== 'all'
                            ? "Try adjusting your search or filters"
                            : "Start by adding your first medicine to the inventory"}
                    </p>
                    {!searchQuery && categoryFilter === 'all' && (
                        <Link href="/medicines/new" className="btn btn-primary">
                            <Plus size={18} />
                            Add Medicine
                        </Link>
                    )}
                </div>
            )}
        </>
    );
}
