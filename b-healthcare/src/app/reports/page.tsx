'use client';

import { BarChart3, Download, Calendar } from 'lucide-react';

export default function ReportsPage() {
    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Reports</h1>
                    <p>Generate and view inventory reports</p>
                </div>
                <button className="btn btn-primary">
                    <Download size={18} />
                    Export Report
                </button>
            </div>

            <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
                <h3 style={{ marginBottom: 'var(--space-md)' }}>Report Type</h3>
                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap' }}>
                    <button className="btn btn-secondary">Inventory Summary</button>
                    <button className="btn btn-secondary">Stock Movement</button>
                    <button className="btn btn-secondary">Expiry Report</button>
                    <button className="btn btn-secondary">Consumption Report</button>
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginBottom: 'var(--space-md)' }}>Date Range</h3>
                <div style={{ display: 'flex', gap: 'var(--space-md)', alignItems: 'center' }}>
                    <div className="form-group" style={{ margin: 0, flex: 1 }}>
                        <label className="form-label">From</label>
                        <input type="date" className="form-input" defaultValue="2026-01-01" />
                    </div>
                    <div className="form-group" style={{ margin: 0, flex: 1 }}>
                        <label className="form-label">To</label>
                        <input type="date" className="form-input" defaultValue="2026-03-11" />
                    </div>
                    <button className="btn btn-primary" style={{ marginTop: 20 }}>
                        <Calendar size={18} />
                        Generate
                    </button>
                </div>
            </div>

            <div className="empty-state" style={{ marginTop: 'var(--space-xl)' }}>
                <BarChart3 size={64} className="empty-state-icon" />
                <h3 className="empty-state-title">Coming Soon</h3>
                <p className="empty-state-message">
                    Advanced reporting features are being developed. Check back soon!
                </p>
            </div>
        </>
    );
}
