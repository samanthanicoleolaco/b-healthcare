'use client';

import { Settings, Bell, Database, Shield } from 'lucide-react';

export default function SettingsPage() {
    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Settings</h1>
                    <p>Configure system preferences and options</p>
                </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                        <div className="stat-icon primary">
                            <Bell size={20} />
                        </div>
                        <h3>Notifications</h3>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked style={{ width: 18, height: 18 }} />
                            <span>Enable low stock alerts</span>
                        </label>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked style={{ width: 18, height: 18 }} />
                            <span>Enable expiry reminders</span>
                        </label>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                            <input type="checkbox" style={{ width: 18, height: 18 }} />
                            <span>Email notifications</span>
                        </label>
                    </div>
                </div>

                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                        <div className="stat-icon" style={{ background: 'var(--risk-low-bg)', color: 'var(--risk-low)' }}>
                            <Database size={20} />
                        </div>
                        <h3>Database</h3>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Supabase URL</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="https://xxxxx.supabase.co"
                            disabled
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Auto-backup</label>
                        <select className="form-input form-select">
                            <option>Daily</option>
                            <option>Weekly</option>
                            <option>Monthly</option>
                        </select>
                    </div>
                </div>

                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                        <div className="stat-icon" style={{ background: 'var(--risk-medium-bg)', color: 'var(--risk-medium)' }}>
                            <Shield size={20} />
                        </div>
                        <h3>Security</h3>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                            <input type="checkbox" defaultChecked style={{ width: 18, height: 18 }} />
                            <span>Require authentication</span>
                        </label>
                    </div>

                    <div className="form-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                            <input type="checkbox" style={{ width: 18, height: 18 }} />
                            <span>Enable 2FA</span>
                        </label>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: 'var(--space-xl)' }}>
                <h3 style={{ marginBottom: 'var(--space-md)' }}>Danger Zone</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-md)' }}>
                    These actions are irreversible. Please proceed with caution.
                </p>
                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    <button className="btn btn-danger">Reset Database</button>
                    <button className="btn btn-secondary">Export All Data</button>
                </div>
            </div>
        </>
    );
}
