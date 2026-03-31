'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Tag, Package, Syringe, Bandage, HeartPulse, X, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { notify } from '@/lib/notifications';

interface Category {
    id: string;
    name: string;
    description: string | null;
    icon: string | null;
    color: string | null;
    created_at: string;
}

const iconOptions = [
    { value: 'Pill', label: 'Pill/Medicine', icon: Package },
    { value: 'Syringe', label: 'Syringe/Vaccine', icon: Syringe },
    { value: 'Bandage', label: 'Bandage/Supplies', icon: Bandage },
    { value: 'HeartPulse', label: 'First Aid/Heart', icon: HeartPulse },
    { value: 'Tag', label: 'Tag/Other', icon: Tag },
];

const colorOptions = [
    { value: '#6366F1', label: 'Indigo' },
    { value: '#0F766E', label: 'Teal' },
    { value: '#F59E0B', label: 'Amber' },
    { value: '#EF4444', label: 'Red' },
    { value: '#10B981', label: 'Emerald' },
    { value: '#8B5CF6', label: 'Purple' },
    { value: '#EC4899', label: 'Pink' },
    { value: '#3B82F6', label: 'Blue' },
];

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        icon: 'Tag',
        color: '#6366F1'
    });
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    useEffect(() => {
        loadCategories();
    }, []);

    async function loadCategories() {
        try {
            const { data, error } = await supabase
                .from('categories')
                .select('*')
                .order('name');

            if (error) throw error;
            setCategories(data || []);
        } catch (error) {
            console.error('Error loading categories:', error);
        } finally {
            setLoading(false);
        }
    }

    function openModal(category?: Category) {
        if (category) {
            setEditingCategory(category);
            setFormData({
                name: category.name,
                description: category.description || '',
                icon: category.icon || 'Tag',
                color: category.color || '#6366F1'
            });
        } else {
            setEditingCategory(null);
            setFormData({
                name: '',
                description: '',
                icon: 'Tag',
                color: '#6366F1'
            });
        }
        setShowModal(true);
    }

    function closeModal() {
        setShowModal(false);
        setEditingCategory(null);
        setFormData({
            name: '',
            description: '',
            icon: 'Tag',
            color: '#6366F1'
        });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!formData.name.trim()) return;

        setSaving(true);
        try {
            if (editingCategory) {
                // Update existing category
                const { error } = await supabase
                    .from('categories')
                    .update({
                        name: formData.name,
                        description: formData.description || null,
                        icon: formData.icon,
                        color: formData.color
                    })
                    .eq('id', editingCategory.id);

                if (error) {
                    console.error('Update error:', error);
                    alert(`Error updating category: ${error.message}`);
                    return;
                }
                await notify.categoryUpdated(formData.name);
            } else {
                // Create new category
                const { error } = await supabase
                    .from('categories')
                    .insert({
                        name: formData.name,
                        description: formData.description || null,
                        icon: formData.icon,
                        color: formData.color
                    });

                if (error) {
                    console.error('Insert error:', error);
                    alert(`Error adding category: ${error.message}`);
                    return;
                }
                await notify.categoryAdded(formData.name);
            }

            await loadCategories();
            closeModal();
        } catch (error: any) {
            console.error('Error saving category:', error);
            alert(`Error saving category: ${error?.message || 'Please check if database tables are set up.'}`);
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this category? This may affect medicines using this category.')) {
            return;
        }

        setDeletingId(id);
        try {
            const { error } = await supabase
                .from('categories')
                .delete()
                .eq('id', id);

            if (error) throw error;
            const deletedCat = categories.find(c => c.id === id);
            if (deletedCat) await notify.categoryDeleted(deletedCat.name);
            await loadCategories();
        } catch (error) {
            console.error('Error deleting category:', error);
            alert('Error deleting category. It may be in use by medicines.');
        } finally {
            setDeletingId(null);
        }
    }

    function getIconComponent(iconName: string) {
        const iconMap: Record<string, React.ComponentType<{ size?: number }>> = {
            'Pill': Package,
            'Syringe': Syringe,
            'Bandage': Bandage,
            'HeartPulse': HeartPulse,
            'Tag': Tag,
        };
        const Icon = iconMap[iconName] || Tag;
        return <Icon size={18} />;
    }

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Categories</h1>
                    <p>Manage medicine categories for your inventory</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <Plus size={18} />
                    Add Category
                </button>
            </div>

            {/* Categories Grid */}
            {loading ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <Package size={40} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
                </div>
            ) : categories.length > 0 ? (
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
                    {categories.map((category, idx) => (
                        <div
                            key={category.id}
                            className="category-card animate-fadeIn"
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
                                <div
                                    style={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 'var(--radius-md)',
                                        background: category.color || 'var(--primary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'white',
                                        flexShrink: 0
                                    }}
                                >
                                    {getIconComponent(category.icon || 'Tag')}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <h3 style={{
                                        fontSize: 16,
                                        fontWeight: 600,
                                        marginBottom: 4,
                                        color: 'var(--text-primary)'
                                    }}>
                                        {category.name}
                                    </h3>
                                    {category.description && (
                                        <p style={{
                                            fontSize: 13,
                                            color: 'var(--text-secondary)',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {category.description}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div style={{
                                display: 'flex',
                                gap: 'var(--space-sm)',
                                marginTop: 'var(--space-md)',
                                paddingTop: 'var(--space-md)',
                                borderTop: '1px solid var(--border-light)'
                            }}>
                                <button
                                    className="btn btn-secondary btn-sm"
                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                                    onClick={() => openModal(category)}
                                >
                                    <Pencil size={14} />
                                    Edit
                                </button>
                                <button
                                    className="btn btn-danger btn-sm"
                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                                    onClick={() => handleDelete(category.id)}
                                    disabled={deletingId === category.id}
                                >
                                    <Trash2 size={14} />
                                    {deletingId === category.id ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <Tag size={64} className="empty-state-icon" />
                    <h3 className="empty-state-title">No Categories Yet</h3>
                    <p className="empty-state-message">
                        Create categories to organize your medicines and supplies.
                    </p>
                    <button className="btn btn-primary" onClick={() => openModal()}>
                        <Plus size={18} />
                        Add Category
                    </button>
                </div>
            )}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingCategory ? 'Edit Category' : 'Add New Category'}
                            </h2>
                            <button className="modal-close" onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <div className="form-group">
                                    <label className="form-label">Category Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder="e.g., Antibiotics, Vitamins..."
                                        required
                                    />
                                    <small style={{ color: 'var(--text-muted)', fontSize: 12, display: 'block', marginTop: 4 }}>
                                        item name
                                    </small>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Optional description..."
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Icon</label>
                                    <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                        {iconOptions.map((opt) => {
                                            const Icon = opt.icon;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, icon: opt.value })}
                                                    style={{
                                                        padding: '10px 14px',
                                                        border: formData.icon === opt.value
                                                            ? '2px solid var(--primary)'
                                                            : '1px solid var(--border-light)',
                                                        borderRadius: 'var(--radius-md)',
                                                        background: formData.icon === opt.value
                                                            ? 'var(--primary-subtle)'
                                                            : 'var(--bg-surface)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: 6,
                                                        color: formData.icon === opt.value
                                                            ? 'var(--primary)'
                                                            : 'var(--text-secondary)'
                                                    }}
                                                >
                                                    <Icon size={16} />
                                                    <span style={{ fontSize: 13 }}>{opt.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Color</label>
                                    <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                                        {colorOptions.map((opt) => (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => setFormData({ ...formData, color: opt.value })}
                                                style={{
                                                    width: 36,
                                                    height: 36,
                                                    border: formData.color === opt.value
                                                        ? '3px solid var(--text-primary)'
                                                        : '2px solid transparent',
                                                    borderRadius: 'var(--radius-md)',
                                                    background: opt.value,
                                                    cursor: 'pointer'
                                                }}
                                                title={opt.label}
                                            >
                                                {formData.color === opt.value && (
                                                    <Check size={16} color="white" />
                                                )}
                                            </button>
                                        ))}
                                    </div>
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
                                    {saving ? 'Saving...' : editingCategory ? 'Update Category' : 'Add Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
