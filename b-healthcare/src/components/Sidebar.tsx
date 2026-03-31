'use client';

import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { notify } from '@/lib/notifications';
import {
    LayoutDashboard,
    Pill,
    Syringe,
    Bandage,
    AlertTriangle,
    BarChart3,
    Settings,
    Users,
    MapPin,
    Bell,
    Activity,
    Menu,
    X,
    Filter,
    Tag
} from 'lucide-react';

interface NavItem {
    label: string;
    href: string;
    icon: React.ReactNode;
    badge?: number;
}

interface NavSection {
    title: string;
    items: NavItem[];
}

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const defaultCategories = [
    { name: 'All', value: 'all', color: '#6366F1' },
    { name: 'Medicines', value: 'Medicines', color: '#6366F1' },
    { name: 'Vaccines', value: 'Vaccines', color: '#0F766E' },
    { name: 'Medical Supplies', value: 'Medical Supplies', color: '#F59E0B' },
    { name: 'First Aid', value: 'First Aid', color: '#EF4444' },
];

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const router = useRouter();
    const [categories, setCategories] = useState(defaultCategories);
    const [categoryInput, setCategoryInput] = useState('');
    const [showCategoryInput, setShowCategoryInput] = useState(false);
    const [customCategories, setCustomCategories] = useState<string[]>([]);
    const [alertCount, setAlertCount] = useState(0);

    // Fetch unresolved alert count from database
    useEffect(() => {
        async function fetchAlertCount() {
            try {
                const { count, error } = await supabase
                    .from('alerts')
                    .select('*', { count: 'exact', head: true })
                    .eq('is_resolved', false);

                if (!error && count !== null) {
                    setAlertCount(count);
                }
            } catch (err) {
                console.log('Could not fetch alert count');
            }
        }
        fetchAlertCount();

        // Subscribe to realtime changes on the alerts table
        const channel = supabase
            .channel('sidebar-alerts')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, () => {
                fetchAlertCount();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    // Build navigation dynamically with real alert count
    const navigation: NavSection[] = [
        {
            title: 'Overview',
            items: [
                { label: 'Dashboard', href: '/', icon: <LayoutDashboard size={18} /> },
            ]
        },
        {
            title: 'Healthcare',
            items: [
                { label: 'Healthcare System', href: '/healthcare', icon: <Activity size={18} /> },
            ]
        },
        {
            title: 'Inventory',
            items: [
                { label: 'All Medicines', href: '/medicines', icon: <Pill size={18} /> },
                { label: 'Vaccines', href: '/vaccines', icon: <Syringe size={18} /> },
                { label: 'Medical Supplies', href: '/supplies', icon: <Bandage size={18} /> },
            ]
        },
        {
            title: 'Management',
            items: [
                { label: 'Alerts', href: '/alerts', icon: <AlertTriangle size={18} />, badge: alertCount > 0 ? alertCount : undefined },
                { label: 'Barangays', href: '/barangays', icon: <MapPin size={18} /> },
                { label: 'Reports', href: '/reports', icon: <BarChart3 size={18} /> },
            ]
        },
        {
            title: 'System',
            items: [
                { label: 'Users', href: '/users', icon: <Users size={18} /> },
                { label: 'Categories', href: '/categories', icon: <Tag size={18} /> },
                { label: 'Settings', href: '/settings', icon: <Settings size={18} /> },
            ]
        }
    ];

    // Get current category from URL
    const currentCategory = searchParams.get('category') || 'all';

    // Load categories from database
    useEffect(() => {
        async function loadCategories() {
            try {
                const { data } = await supabase
                    .from('categories')
                    .select('name, color')
                    .order('name');

                if (data && data.length > 0) {
                    const dbCategories = data.map(c => ({
                        name: c.name,
                        value: c.name,
                        color: c.color || '#6366F1'
                    }));
                    setCategories([
                        { name: 'All', value: 'all', color: '#6366F1' },
                        ...dbCategories
                    ]);
                }
            } catch (error) {
                console.log('Using default categories');
            }
        }
        loadCategories();
    }, []);

    // Handle category selection
    const handleCategoryChange = (categoryValue: string) => {
        const params = new URLSearchParams(searchParams.toString());
        if (categoryValue === 'all') {
            params.delete('category');
        } else {
            params.set('category', categoryValue);
        }
        router.push(`${pathname}?${params.toString()}`);
    };

    // Handle custom category creation
    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (categoryInput.trim()) {
            const newCategory = categoryInput.trim();

            try {
                // Save to Supabase database
                const { error } = await supabase
                    .from('categories')
                    .insert({
                        name: newCategory,
                        description: null,
                        icon: 'Tag',
                        color: '#6366F1'
                    });

                if (error) {
                    // Check if category already exists (duplicate)
                    if (error.code === '23505') {
                        console.log('Category already exists');
                    } else {
                        console.error('Error saving category:', error);
                    }
                } else {
                    await notify.categoryAdded(newCategory);
                }

                // Refresh categories from database
                const { data } = await supabase
                    .from('categories')
                    .select('name, color')
                    .order('name');

                if (data && data.length > 0) {
                    const dbCategories = data.map((c: { name: string; color: string | null }) => ({
                        name: c.name,
                        value: c.name,
                        color: c.color || '#6366F1'
                    }));
                    setCategories([
                        { name: 'All', value: 'all', color: '#6366F1' },
                        ...dbCategories
                    ]);
                }
            } catch (error) {
                console.error('Error adding category:', error);
            }

            if (!customCategories.includes(newCategory)) {
                setCustomCategories([...customCategories, newCategory]);
            }
            handleCategoryChange(newCategory);
            setCategoryInput('');
            setShowCategoryInput(false);
        }
    };

    // Check if we're on an inventory page
    const isInventoryPage = ['/medicines', '/vaccines', '/supplies'].includes(pathname);

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={onClose}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(0,0,0,0.5)',
                        zIndex: 99
                    }}
                />
            )}

            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <Link href="/" className="sidebar-logo">
                        <div className="sidebar-logo-icon">
                            <Activity size={20} />
                        </div>
                        <span className="sidebar-logo-text">B-Health</span>
                    </Link>
                    <button
                        onClick={onClose}
                        className="btn btn-icon btn-ghost"
                        style={{
                            display: isOpen ? 'flex' : 'none',
                            marginLeft: 'auto',
                            color: 'var(--text-sidebar-muted)'
                        }}
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="sidebar-nav">
                    {navigation.map((section, idx) => (
                        <div key={idx} className="nav-section">
                            <div className="nav-section-title">{section.title}</div>
                            {section.items.map((item) => {
                                const isActive = pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`nav-item ${isActive ? 'active' : ''}`}
                                        onClick={onClose}
                                    >
                                        <span className="nav-item-icon">{item.icon}</span>
                                        <span>{item.label}</span>
                                        {item.badge && item.badge > 0 && (
                                            <span className="nav-item-badge">{item.badge}</span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                {/* Category Filter Tabs - Only show on inventory pages */}
                {isInventoryPage && (
                    <div className="category-filter-section">
                        <div className="category-filter-header">
                            <Filter size={14} />
                            <span>Filter by Category</span>
                        </div>
                        <div className="category-tabs">
                            {categories.map((cat) => (
                                <button
                                    key={cat.value}
                                    className={`category-tab ${currentCategory === cat.value ? 'active' : ''}`}
                                    onClick={() => handleCategoryChange(cat.value)}
                                    style={{
                                        '--tab-color': cat.color
                                    } as React.CSSProperties}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>

                        {/* Add Custom Category Input */}
                        <div className="category-input-wrapper">
                            {showCategoryInput ? (
                                <form onSubmit={handleAddCategory} className="category-input-form">
                                    <input
                                        type="text"
                                        placeholder="New category name..."
                                        value={categoryInput}
                                        onChange={(e) => setCategoryInput(e.target.value)}
                                        className="category-input"
                                        autoFocus
                                    />
                                    <button type="submit" className="btn btn-sm btn-primary">
                                        Add
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-ghost"
                                        onClick={() => {
                                            setShowCategoryInput(false);
                                            setCategoryInput('');
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </form>
                            ) : (
                                <button
                                    className="add-category-btn"
                                    onClick={() => setShowCategoryInput(true)}
                                >
                                    + Add Category
                                </button>
                            )}
                        </div>

                        {/* Custom Categories */}
                        {customCategories.length > 0 && (
                            <div className="custom-categories">
                                {customCategories.map((cat) => (
                                    <button
                                        key={cat}
                                        className={`category-tab custom ${currentCategory === cat ? 'active' : ''}`}
                                        onClick={() => handleCategoryChange(cat)}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div style={{
                    padding: 'var(--space-lg)',
                    borderTop: '1px solid rgba(255,255,255,0.06)',
                    marginTop: 'auto',
                    background: 'rgba(0,0,0,0.15)'
                }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-sm)',
                        padding: 'var(--space-sm)',
                        borderRadius: 'var(--radius-md)',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid rgba(255,255,255,0.06)'
                    }}>
                        <div style={{
                            width: 34,
                            height: 34,
                            borderRadius: 'var(--radius-full)',
                            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'white',
                            fontWeight: 600,
                            fontSize: 12,
                            boxShadow: '0 2px 8px rgba(13, 148, 136, 0.3)'
                        }}>
                            AU
                        </div>
                        <div>
                            <div style={{ fontSize: 13, fontWeight: 600, color: 'white' }}>
                                Admin User
                            </div>
                            <div style={{ fontSize: 11, color: 'var(--text-sidebar-muted)' }}>
                                Health Worker
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </>
    );
}
