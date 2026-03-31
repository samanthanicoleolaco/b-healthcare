'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, RefreshCw } from 'lucide-react';
import AlertCard from '@/components/AlertCard';
import { supabase, Alert } from '@/lib/supabase';

export default function AlertsPage() {
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>('all');

    const fetchAlerts = async () => {
        setLoading(true);
        try {
            let query = supabase
                .from('alerts')
                .select('*, medicines(name)')
                .order('created_at', { ascending: false });

            if (filter !== 'all') {
                query = query.eq('alert_type', filter);
            } else {
                query = query.eq('is_resolved', false);
            }

            const { data, error } = await query;

            if (error) throw error;
            setAlerts(data || []);
        } catch (error) {
            console.error('Error fetching alerts:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, [filter]);

    const handleResolve = async (alertId: string) => {
        try {
            const { error } = await supabase
                .from('alerts')
                .update({ is_resolved: true, resolved_at: new Date().toISOString() })
                .eq('id', alertId);

            if (error) throw error;
            fetchAlerts();
        } catch (error) {
            console.error('Error resolving alert:', error);
        }
    };

    const criticalCount = alerts.filter(a => a.alert_type === 'critical').length;
    const highCount = alerts.filter(a => a.alert_type === 'high').length;
    const mediumCount = alerts.filter(a => a.alert_type === 'medium').length;

    return (
        <>
            <div className="page-header">
                <div className="page-title">
                    <h1>Alerts & Notifications</h1>
                    <p>Monitor low stock and critical inventory alerts</p>
                </div>
                <button className="btn btn-secondary" onClick={fetchAlerts}>
                    <RefreshCw size={18} />
                    Refresh
                </button>
            </div>

            {/* Alert Summary Cards */}
            <div className="stats-grid" style={{ marginBottom: 'var(--space-xl)' }}>
                <div className="stat-card" style={{ borderLeft: '4px solid var(--risk-critical)' }}>
                    <div className="stat-icon danger">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{criticalCount}</div>
                        <div className="stat-label">Critical (Out of Stock)</div>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeft: '4px solid var(--risk-high)' }}>
                    <div className="stat-icon warning">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{highCount}</div>
                        <div className="stat-label">High Risk</div>
                    </div>
                </div>

                <div className="stat-card" style={{ borderLeft: '4px solid var(--risk-medium)' }}>
                    <div className="stat-icon" style={{ background: 'var(--risk-medium-bg)', color: 'var(--risk-medium)' }}>
                        <AlertTriangle size={24} />
                    </div>
                    <div className="stat-info">
                        <div className="stat-value">{mediumCount}</div>
                        <div className="stat-label">Medium Risk</div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                    <button
                        className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setFilter('all')}
                    >
                        All Active
                    </button>
                    <button
                        className={`btn ${filter === 'critical' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setFilter('critical')}
                        style={filter === 'critical' ? {} : { borderColor: 'var(--risk-critical)', color: 'var(--risk-critical)' }}
                    >
                        Critical
                    </button>
                    <button
                        className={`btn ${filter === 'high' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setFilter('high')}
                        style={filter === 'high' ? {} : { borderColor: 'var(--risk-high)', color: 'var(--risk-high)' }}
                    >
                        High
                    </button>
                    <button
                        className={`btn ${filter === 'medium' ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setFilter('medium')}
                        style={filter === 'medium' ? {} : { borderColor: 'var(--risk-medium)', color: 'var(--risk-medium)' }}
                    >
                        Medium
                    </button>
                </div>
            </div>

            {/* Alerts List */}
            <div className="card">
                <div className="card-header">
                    <div>
                        <h2 className="card-title">
                            {filter === 'all' ? 'Active Alerts' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Alerts`}
                        </h2>
                        <p className="card-subtitle">{alerts.length} alert(s)</p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
                        <RefreshCw size={24} className="animate-pulse" style={{ color: 'var(--text-muted)' }} />
                    </div>
                ) : alerts.length > 0 ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                        {alerts.map((alert, idx) => (
                            <div key={alert.id} className="animate-fadeIn" style={{ opacity: 0, animationDelay: `${idx * 0.05}s` }}>
                                <AlertCard alert={alert} onResolve={handleResolve} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <CheckCircle size={64} className="empty-state-icon" style={{ color: 'var(--risk-low)' }} />
                        <h3 className="empty-state-title">All Clear!</h3>
                        <p className="empty-state-message">
                            {filter === 'all'
                                ? 'No active alerts at the moment. Your inventory is in good shape.'
                                : `No ${filter} alerts to display.`}
                        </p>
                    </div>
                )}
            </div>
        </>
    );
}
