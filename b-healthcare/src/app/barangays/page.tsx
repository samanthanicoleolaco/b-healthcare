'use client';

import { useEffect, useState } from 'react';
import { Plus, MapPin, Phone, Package, Users, Pencil, Trash2, X } from 'lucide-react';
import { supabase, Barangay } from '@/lib/supabase';
import { notify } from '@/lib/notifications';

interface BarangayWithStats extends Barangay {
    medicineCount?: number;
    totalStock?: number;
}

export default function BarangaysPage() {
    const [barangays, setBarangays] = useState<BarangayWithStats[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBarangay, setEditingBarangay] = useState<Barangay | null>(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        address: '',
        contact_number: ''
    });

    useEffect(() => {
        fetchBarangays();
    }, []);

    async function fetchBarangays() {
        try {
            const { data: barangaysData, error: barangaysError } = await supabase
                .from('barangays')
                .select('*')
                .eq('is_active', true)
                .order('name');

            if (barangaysError) throw barangaysError;

            const { data: medicinesData } = await supabase
                .from('medicines')
                .select('barangay_id, current_stock');

            const counts: Record<string, { count: number; stock: number }> = {};
            medicinesData?.forEach(m => {
                if (m.barangay_id) {
                    if (!counts[m.barangay_id]) counts[m.barangay_id] = { count: 0, stock: 0 };
                    counts[m.barangay_id].count++;
                    counts[m.barangay_id].stock += m.current_stock || 0;
                }
            });

            const barangaysWithStats = (barangaysData || []).map(b => ({
                ...b,
                medicineCount: counts[b.id]?.count || 0,
                totalStock: counts[b.id]?.stock || 0
            }));

            setBarangays(barangaysWithStats);
        } catch (error) {
            console.error('Error fetching barangays:', error);
        } finally {
            setLoading(false);
        }
    }

    function openModal(barangay?: Barangay) {
        if (barangay) {
            setEditingBarangay(barangay);
            setFormData({
                name: barangay.name,
                code: barangay.code,
                address: barangay.address || '',
                contact_number: barangay.contact_number || ''
            });
        } else {
            setEditingBarangay(null);
            setFormData({
                name: '',
                code: '',
                address: '',
                contact_number: ''
            });
        }
        setShowModal(true);
    }

    function closeModal() {
        setShowModal(false);
        setEditingBarangay(null);
        setFormData({ name: '', code: '', address: '', contact_number: '' });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!formData.name.trim() || !formData.code.trim()) return;

        setSaving(true);
        try {
            if (editingBarangay) {
                const { error } = await supabase
                    .from('barangays')
                    .update({
                        name: formData.name,
                        code: formData.code,
                        address: formData.address || null,
                        contact_number: formData.contact_number || null
                    })
                    .eq('id', editingBarangay.id);

                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('barangays')
                    .insert({
                        name: formData.name,
                        code: formData.code,
                        address: formData.address || null,
                        contact_number: formData.contact_number || null,
                        is_active: true
                    });

                if (error) throw error;
            }

            await fetchBarangays();
            if (!editingBarangay) {
                await notify.barangayAdded(formData.name);
            }
            closeModal();
        } catch (error) {
            console.error('Error saving barangay:', error);
            alert('Error saving barangay. Code might already exist.');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this barangay?')) return;

        setDeletingId(id);
        try {
            const { error } = await supabase
                .from('barangays')
                .update({ is_active: false })
                .eq('id', id);

            if (error) throw error;
            await fetchBarangays();
        } catch (error) {
            console.error('Error deleting barangay:', error);
            alert('Error deleting barangay.');
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Barangays</h1>
                    <p>Manage inventory across different barangay locations</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <Plus size={18} />
                    Add Barangay
                </button>
            </div>

            {/* Summary Stats */}
            <div className="stats-grid" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="stat-card">
                    <div className="stat-icon primary">
                        <MapPin size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{barangays.length}</div>
                        <div className="stat-label">Active Barangays</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon success">
                        <Package size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">
                            {barangays.reduce((sum, b) => sum + (b.medicineCount || 0), 0)}
                        </div>
                        <div className="stat-label">Total Medicines</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'var(--risk-low-bg)', color: 'var(--risk-low)' }}>
                        <Package size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">
                            {barangays.reduce((sum, b) => sum + (b.totalStock || 0), 0).toLocaleString()}
                        </div>
                        <div className="stat-label">Total Stock Units</div>
                    </div>
                </div>
            </div>

            {/* Barangays Grid */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <MapPin size={40} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
                </div>
            ) : barangays.length > 0 ? (
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                    {barangays.map((barangay, idx) => (
                        <div
                            key={barangay.id}
                            className="animate-fadeIn"
                            style={{
                                opacity: 0,
                                animationDelay: `${idx * 0.05}s`,
                                background: 'var(--bg-surface)',
                                borderRadius: 'var(--radius-lg)',
                                padding: 'var(--space-lg)',
                                border: '1px solid var(--border-light)',
                                boxShadow: 'var(--shadow-sm)'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
                                <div style={{
                                    width: 48,
                                    height: 48,
                                    borderRadius: 'var(--radius-md)',
                                    background: 'var(--primary-subtle)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: 'var(--primary)'
                                }}>
                                    <MapPin size={24} />
                                </div>
                                <div style={{ flex: 1 }}>
                                    <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 2 }}>
                                        {barangay.name}
                                    </h3>
                                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                        Code: {barangay.code}
                                    </p>
                                </div>
                            </div>

                            {barangay.address && (
                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 'var(--space-md)' }}>
                                    {barangay.address}
                                </p>
                            )}

                            {barangay.contact_number && (
                                <p style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                                    <Phone size={12} />
                                    {barangay.contact_number}
                                </p>
                            )}

                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: 'var(--space-md)',
                                marginTop: 'var(--space-md)',
                                paddingTop: 'var(--space-md)',
                                borderTop: '1px solid var(--border-light)'
                            }}>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 20, fontWeight: 700 }}>{barangay.medicineCount || 0}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Medicines</div>
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: 20, fontWeight: 700 }}>{(barangay.totalStock || 0).toLocaleString()}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Stock</div>
                                </div>
                            </div>

                            <div style={{
                                display: 'flex',
                                gap: 'var(--space-sm)',
                                marginTop: 'var(--space-md)'
                            }}>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                                    onClick={() => openModal(barangay)}
                                >
                                    <Pencil size={14} />
                                    Edit
                                </button>
                                <button
                                    className="btn btn-danger btn-sm"
                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                                    onClick={() => handleDelete(barangay.id)}
                                    disabled={deletingId === barangay.id}
                                >
                                    <Trash2 size={14} />
                                    {deletingId === barangay.id ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <MapPin size={64} className="empty-state-icon" />
                    <h3 className="empty-state-title">No Barangays Yet</h3>
                    <p className="empty-state-message">
                        Add barangays to organize your inventory by location.
                    </p>
                    <button className="btn btn-primary" onClick={() => openModal()}>
                        <Plus size={18} />
                        Add Barangay
                    </button>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingBarangay ? 'Edit Barangay' : 'Add New Barangay'}
                            </h2>
                            <button className="modal-close" onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <div className="form-group">
                                    <label className="form-label">Barangay Name *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g., Poblacion"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Code *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                        placeholder="e.g., BRG001"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Address</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        placeholder="Full address..."
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Contact Number</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.contact_number}
                                        onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                                        placeholder="e.g., 09123456789"
                                    />
                                </div>
                            </div>

                            <div style={{
                                padding: 'var(--space-lg)',
                                borderTop: '1px solid var(--border-light)',
                                display: 'flex',
                                gap: 'var(--space-md)',
                                justifyContent: 'flex-end'
                            }}>
                                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>
                                    {saving ? 'Saving...' : editingBarangay ? 'Update' : 'Add Barangay'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
