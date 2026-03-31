'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Package } from 'lucide-react';
import Link from 'next/link';
import { supabase, Category } from '@/lib/supabase';
import { notify } from '@/lib/notifications';

export default function NewMedicinePage() {
    const router = useRouter();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        generic_name: '',
        brand_name: '',
        category_id: '',
        description: '',
        current_stock: 0,
        min_threshold: 10,
        max_capacity: 1000,
        unit: 'pcs',
        expiry_date: '',
        batch_number: '',
        supplier: '',
        location: ''
    });

    useEffect(() => {
        async function fetchCategories() {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('name');

            if (data) setCategories(data);
        }

        fetchCategories();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const { error } = await supabase
                .from('medicines')
                .insert([formData]);

            if (error) throw error;

            // Send notification
            await notify.medicineAdded(formData.name);

            router.push('/medicines');
        } catch (error) {
            console.error('Error creating medicine:', error);
            alert('Failed to create medicine. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <Link href="/medicines" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-sm)' }}>
                        <ArrowLeft size={16} />
                        Back to Medicines
                    </Link>
                    <h1>Add New Medicine</h1>
                    <p>Add a new medicine to your inventory</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <form onSubmit={handleSubmit}>
                    <div className="grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-lg)' }}>
                        {/* Basic Info */}
                        <div style={{ gridColumn: 'span 2', textAlign: 'center' }}>
                            <h3 style={{ marginBottom: 'var(--space-md)', fontSize: 20 }}>Basic Information</h3>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Medicine Name *</label>
                            <input
                                type="text"
                                className="form-input"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter medicine name"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Category *</label>
                            <select
                                className="form-input form-select"
                                required
                                value={formData.category_id}
                                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                            >
                                <option value="">Select category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Generic Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.generic_name}
                                onChange={(e) => setFormData({ ...formData, generic_name: e.target.value })}
                                placeholder="e.g., Paracetamol"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Brand Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.brand_name}
                                onChange={(e) => setFormData({ ...formData, brand_name: e.target.value })}
                                placeholder="e.g., Biogesic"
                            />
                        </div>

                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                            <label className="form-label">Description</label>
                            <textarea
                                className="form-input"
                                rows={3}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Enter description or notes"
                            />
                        </div>

                        {/* Stock Info */}
                        <div style={{ gridColumn: 'span 2', marginTop: 'var(--space-md)', textAlign: 'center' }}>
                            <h3 style={{ marginBottom: 'var(--space-md)', fontSize: 20 }}>Stock Information</h3>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Current Stock *</label>
                            <input
                                type="number"
                                className="form-input"
                                required
                                min={0}
                                value={formData.current_stock}
                                onChange={(e) => setFormData({ ...formData, current_stock: parseInt(e.target.value) || 0 })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Unit</label>
                            <select
                                className="form-input form-select"
                                value={formData.unit}
                                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                            >
                                <option value="pcs">Pieces</option>
                                <option value="boxes">Boxes</option>
                                <option value="bottles">Bottles</option>
                                <option value="packs">Packs</option>
                                <option value="vials">Vials</option>
                                <option value="ampoules">Ampoules</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Minimum Threshold</label>
                            <input
                                type="number"
                                className="form-input"
                                min={0}
                                value={formData.min_threshold}
                                onChange={(e) => setFormData({ ...formData, min_threshold: parseInt(e.target.value) || 0 })}
                            />
                            <small style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                                Alert when stock falls below this level
                            </small>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Maximum Capacity</label>
                            <input
                                type="number"
                                className="form-input"
                                min={0}
                                value={formData.max_capacity}
                                onChange={(e) => setFormData({ ...formData, max_capacity: parseInt(e.target.value) || 0 })}
                            />
                        </div>

                        {/* Additional Info */}
                        <div style={{ gridColumn: 'span 2', marginTop: 'var(--space-md)', textAlign: 'center' }}>
                            <h3 style={{ marginBottom: 'var(--space-md)', fontSize: 20 }}>Additional Information</h3>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Expiry Date</label>
                            <input
                                type="date"
                                className="form-input"
                                value={formData.expiry_date}
                                onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Batch Number</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.batch_number}
                                onChange={(e) => setFormData({ ...formData, batch_number: e.target.value })}
                                placeholder="e.g., BCH2024001"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Supplier</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.supplier}
                                onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                                placeholder="e.g., PharmaCo Inc."
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Storage Location</label>
                            <input
                                type="text"
                                className="form-input"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                placeholder="e.g., Shelf A-1"
                            />
                        </div>
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: 'var(--space-md)',
                        marginTop: 'var(--space-xl)',
                        paddingTop: 'var(--space-lg)',
                        borderTop: '1px solid var(--border-light)'
                    }}>
                        <Link href="/medicines" className="btn btn-secondary">
                            Cancel
                        </Link>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            <Save size={18} />
                            {loading ? 'Saving...' : 'Save Medicine'}
                        </button>
                    </div>
                </form >
            </div >
        </>
    );
}
