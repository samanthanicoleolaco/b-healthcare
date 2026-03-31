'use client';

import { useEffect, useState } from 'react';
import { Users as UsersIcon, Plus, Shield, UserCheck, Pencil, Trash2, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { notify } from '@/lib/notifications';

interface User {
    id: string;
    email: string;
    full_name: string | null;
    role: string;
    barangay_id: string | null;
    created_at: string;
}

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        email: '',
        full_name: '',
        role: 'viewer'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    async function fetchUsers() {
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setUsers(data || []);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    }

    function openModal(user?: User) {
        if (user) {
            setEditingUser(user);
            setFormData({
                email: user.email,
                full_name: user.full_name || '',
                role: user.role
            });
        } else {
            setEditingUser(null);
            setFormData({ email: '', full_name: '', role: 'viewer' });
        }
        setShowModal(true);
    }

    function closeModal() {
        setShowModal(false);
        setEditingUser(null);
        setFormData({ email: '', full_name: '', role: 'viewer' });
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!formData.email.trim()) return;

        setSaving(true);
        try {
            if (editingUser) {
                const { error } = await supabase
                    .from('users')
                    .update({
                        email: formData.email,
                        full_name: formData.full_name || null,
                        role: formData.role
                    })
                    .eq('id', editingUser.id);

                if (error) throw error;
            } else {
                const { error } = await supabase
                    .from('users')
                    .insert({
                        email: formData.email,
                        full_name: formData.full_name || null,
                        role: formData.role
                    });

                if (error) throw error;
            }

            await fetchUsers();
            if (!editingUser) {
                await notify.userAdded(formData.full_name || formData.email);
            }
            closeModal();
        } catch (error) {
            console.error('Error saving user:', error);
            alert('Error saving user. Email might already exist.');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm('Are you sure you want to delete this user?')) return;

        setDeletingId(id);
        try {
            const { error } = await supabase
                .from('users')
                .delete()
                .eq('id', id);

            if (error) throw error;
            await fetchUsers();
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Error deleting user.');
        } finally {
            setDeletingId(null);
        }
    }

    const getRoleBadge = (role: string) => {
        const styles: Record<string, { bg: string; color: string }> = {
            admin: { bg: 'rgba(220, 38, 38, 0.1)', color: '#DC2626' },
            bhw: { bg: 'rgba(15, 118, 110, 0.1)', color: '#0F766E' },
            pharmacist: { bg: 'rgba(99, 102, 241, 0.1)', color: '#6366F1' },
            viewer: { bg: 'rgba(100, 116, 139, 0.1)', color: '#64748B' }
        };

        const style = styles[role] || styles.viewer;
        return (
            <span style={{
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                fontSize: 12,
                fontWeight: 500,
                background: style.bg,
                color: style.color
            }}>
                {role.toUpperCase()}
            </span>
        );
    };

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Users</h1>
                    <p>Manage user accounts and permissions</p>
                </div>
                <button className="btn btn-primary" onClick={() => openModal()}>
                    <Plus size={18} />
                    Add User
                </button>
            </div>

            <div className="stats-grid" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="stat-card">
                    <div className="stat-icon primary">
                        <UsersIcon size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{users.length}</div>
                        <div className="stat-label">Total Users</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon success">
                        <UserCheck size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{users.length}</div>
                        <div className="stat-label">Active Users</div>
                    </div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon" style={{ background: 'rgba(220, 38, 38, 0.1)', color: '#DC2626' }}>
                        <Shield size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{users.filter(u => u.role === 'admin').length}</div>
                        <div className="stat-label">Admins</div>
                    </div>
                </div>
            </div>

            <div className="table-container">
                <table className="table">
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                                    <UsersIcon size={24} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
                                </td>
                            </tr>
                        ) : users.length > 0 ? (
                            users.map((user) => (
                                <tr key={user.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                            <div style={{
                                                width: 36,
                                                height: 36,
                                                borderRadius: 'var(--radius-full)',
                                                background: 'var(--primary-subtle)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: 'var(--primary)',
                                                fontWeight: 600,
                                                fontSize: 14
                                            }}>
                                                {user.full_name ? user.full_name.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                                            </div>
                                            <span style={{ fontWeight: 500 }}>{user.full_name || 'No Name'}</span>
                                        </div>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                                    <td>{getRoleBadge(user.role)}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
                                            <button
                                                className="btn btn-ghost btn-sm"
                                                onClick={() => openModal(user)}
                                            >
                                                <Pencil size={14} />
                                            </button>
                                            <button
                                                className="btn btn-ghost btn-sm"
                                                style={{ color: 'var(--risk-critical)' }}
                                                onClick={() => handleDelete(user.id)}
                                                disabled={deletingId === user.id}
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={4} style={{ textAlign: 'center', padding: 'var(--space-xl)' }}>
                                    No users found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">
                                {editingUser ? 'Edit User' : 'Add New User'}
                            </h2>
                            <button className="modal-close" onClick={closeModal}>
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <div className="form-group">
                                    <label className="form-label">Email *</label>
                                    <input
                                        type="email"
                                        className="form-input"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        placeholder="user@example.com"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                        placeholder="Full name..."
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Role *</label>
                                    <select
                                        className="form-input form-select"
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        required
                                    >
                                        <option value="viewer">Viewer</option>
                                        <option value="bhw">BHW (Barangay Health Worker)</option>
                                        <option value="pharmacist">Pharmacist</option>
                                        <option value="admin">Admin</option>
                                    </select>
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
                                    {saving ? 'Saving...' : editingUser ? 'Update' : 'Add User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
