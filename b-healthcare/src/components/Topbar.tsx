'use client';

import { Search, Bell, Menu, X, Check } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

interface TopbarProps {
    onMenuClick?: () => void;
    sidebarOpen?: boolean;
    alertCount?: number;
}

interface DbNotification {
    id: string;
    title: string;
    message: string;
    notification_type: string;
    is_read: boolean;
    created_at: string;
}

function timeAgo(dateStr: string): string {
    const now = new Date();
    const date = new Date(dateStr);
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hour${Math.floor(seconds / 3600) > 1 ? 's' : ''} ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} day${Math.floor(seconds / 86400) > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
}

export default function Topbar({ onMenuClick, sidebarOpen = false, alertCount = 0 }: TopbarProps) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications, setNotifications] = useState<DbNotification[]>([]);
    const notificationRef = useRef<HTMLDivElement>(null);

    // Fetch notifications from database
    const fetchNotifications = async () => {
        try {
            const { data, error } = await supabase
                .from('notifications')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(20);

            if (!error && data) {
                setNotifications(data);
            }
        } catch (err) {
            console.log('Could not fetch notifications');
        }
    };

    useEffect(() => {
        fetchNotifications();

        // Subscribe to real-time notifications
        const channel = supabase
            .channel('topbar-notifications')
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications' }, (payload) => {
                const newNotif = payload.new as DbNotification;
                setNotifications(prev => [newNotif, ...prev].slice(0, 20));
            })
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notifications' }, () => {
                fetchNotifications();
            })
            .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notifications' }, () => {
                fetchNotifications();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const unreadCount = notifications.filter(n => !n.is_read).length;

    // Mark a single notification as read
    const markAsRead = async (id: string) => {
        try {
            await supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('id', id);

            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, is_read: true } : n)
            );
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    // Mark all notifications as read
    const markAllAsRead = async () => {
        try {
            await supabase
                .from('notifications')
                .update({ is_read: true })
                .eq('is_read', false);

            setNotifications(prev =>
                prev.map(n => ({ ...n, is_read: true }))
            );
        } catch (err) {
            console.error('Error marking all as read:', err);
        }
    };

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
                setShowNotifications(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/medicines?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setIsSearchFocused(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            setIsSearchFocused(false);
            setSearchQuery('');
        }
    };

    const handleNotificationClick = () => {
        setShowNotifications(!showNotifications);
    };

    const getTypeColor = (type: string) => {
        switch (type) {
            case 'success': return '#10B981';
            case 'warning': return '#F59E0B';
            case 'error': return '#EF4444';
            default: return 'var(--primary)';
        }
    };

    return (
        <header className="topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                <button
                    className="btn btn-icon btn-ghost"
                    onClick={onMenuClick}
                    id="mobile-menu-btn"
                >
                    {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                </button>

                <form onSubmit={handleSearch} style={{ width: '100%' }}>
                    <div
                        className="topbar-search"
                        style={{
                            width: isSearchFocused ? '380px' : '320px',
                            boxShadow: isSearchFocused ? '0 4px 20px rgba(0,0,0,0.1)' : 'none'
                        }}
                    >
                        <Search size={18} style={{ color: isSearchFocused ? 'var(--primary)' : 'var(--text-muted)', flexShrink: 0, transition: 'color 0.2s' }} />
                        <input
                            type="text"
                            placeholder="Search medicines, vaccines, supplies..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                            onKeyDown={handleKeyDown}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    cursor: 'pointer',
                                    padding: '2px',
                                    display: 'flex',
                                    color: 'var(--text-muted)'
                                }}
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="topbar-actions">
                <div ref={notificationRef} style={{ position: 'relative' }}>
                    <button
                        className="topbar-icon-btn"
                        onClick={handleNotificationClick}
                        title="Notifications"
                    >
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="badge">{unreadCount}</span>
                        )}
                    </button>

                    {showNotifications && (
                        <div style={{
                            position: 'absolute',
                            top: '100%',
                            right: 0,
                            marginTop: 'var(--space-sm)',
                            width: '360px',
                            background: 'white',
                            borderRadius: 'var(--radius-lg)',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
                            zIndex: 1000,
                            overflow: 'hidden',
                            border: '1px solid rgba(0,0,0,0.08)'
                        }}>
                            <div style={{
                                padding: 'var(--space-md)',
                                borderBottom: '1px solid rgba(0,0,0,0.06)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <span style={{ fontWeight: 600, fontSize: '14px' }}>
                                    Notifications
                                    {unreadCount > 0 && (
                                        <span style={{
                                            marginLeft: 8,
                                            fontSize: 11,
                                            background: 'var(--primary)',
                                            color: 'white',
                                            padding: '2px 8px',
                                            borderRadius: 10,
                                            fontWeight: 500
                                        }}>
                                            {unreadCount} new
                                        </span>
                                    )}
                                </span>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {unreadCount > 0 && (
                                        <button
                                            onClick={markAllAsRead}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: 'var(--primary)',
                                                fontSize: '12px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: 4
                                            }}
                                        >
                                            <Check size={12} />
                                            Mark all read
                                        </button>
                                    )}
                                    <button
                                        onClick={() => router.push('/alerts')}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: 'var(--text-muted)',
                                            fontSize: '12px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        View All
                                    </button>
                                </div>
                            </div>
                            <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                                {notifications.length > 0 ? (
                                    notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            style={{
                                                padding: 'var(--space-md)',
                                                borderBottom: '1px solid rgba(0,0,0,0.04)',
                                                background: notification.is_read ? 'white' : 'rgba(13, 148, 136, 0.04)',
                                                cursor: 'pointer',
                                                transition: 'background 0.2s'
                                            }}
                                            onClick={() => {
                                                if (!notification.is_read) markAsRead(notification.id);
                                            }}
                                        >
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', alignItems: 'center' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <span style={{
                                                        width: 8,
                                                        height: 8,
                                                        borderRadius: '50%',
                                                        background: getTypeColor(notification.notification_type),
                                                        flexShrink: 0
                                                    }} />
                                                    <span style={{ fontWeight: 600, fontSize: '13px' }}>{notification.title}</span>
                                                </div>
                                                {!notification.is_read && (
                                                    <span style={{
                                                        width: '8px',
                                                        height: '8px',
                                                        borderRadius: '50%',
                                                        background: 'var(--primary)',
                                                        flexShrink: 0,
                                                    }} />
                                                )}
                                            </div>
                                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4, paddingLeft: 16 }}>
                                                {notification.message}
                                            </p>
                                            <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'block', paddingLeft: 16 }}>
                                                {timeAgo(notification.created_at)}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{
                                        padding: 'var(--space-2xl)',
                                        textAlign: 'center',
                                        color: 'var(--text-muted)'
                                    }}>
                                        <Bell size={32} style={{ opacity: 0.3, marginBottom: 8 }} />
                                        <p style={{ fontSize: 13, margin: 0 }}>No notifications yet</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="user-avatar" title="Admin User">
                    AU
                </div>
            </div>
        </header>
    );
}
