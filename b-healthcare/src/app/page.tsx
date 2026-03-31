'use client';

import { useEffect, useState } from 'react';
import { Pill, AlertTriangle, Package, Clock, Plus, ArrowRight, Activity } from 'lucide-react';
import Link from 'next/link';
import StatCard from '@/components/StatCard';
import MedicineCard from '@/components/MedicineCard';
import AlertCard from '@/components/AlertCard';
import { supabase, calculateRiskLevel, getRiskLabel, Medicine, Alert } from '@/lib/supabase';

export default function Dashboard() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch medicines
        const { data: medicinesData, error: medicinesError } = await supabase
          .from('medicines')
          .select('*, categories(name)')
          .order('name');

        if (medicinesError) throw medicinesError;
        setMedicines(medicinesData || []);

        // Fetch unresolved alerts
        const { data: alertsData, error: alertsError } = await supabase
          .from('alerts')
          .select('*, medicines(name)')
          .eq('is_resolved', false)
          .order('created_at', { ascending: false })
          .limit(10);

        if (alertsError) throw alertsError;
        setAlerts(alertsData || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Subscribe to medicines changes
    const medicinesChannel = supabase
      .channel('dashboard-medicines')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, fetchData)
      .subscribe();

    // Subscribe to alerts changes
    const alertsChannel = supabase
      .channel('dashboard-alerts')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, fetchData)
      .subscribe();

    return () => {
      supabase.removeChannel(medicinesChannel);
      supabase.removeChannel(alertsChannel);
    };
  }, []);

  // Calculate stats
  const totalMedicines = medicines.length;
  const totalStock = medicines.reduce((sum, m) => sum + m.current_stock, 0);

  const criticalCount = medicines.filter(m =>
    calculateRiskLevel(m.current_stock, m.min_threshold, m.max_capacity) === 'critical'
  ).length;

  const lowStockCount = medicines.filter(m => {
    const level = calculateRiskLevel(m.current_stock, m.min_threshold, m.max_capacity);
    return level === 'high' || level === 'medium';
  }).length;

  // Get recent medicines (sorted by stock level - critical first)
  const recentMedicines = [...medicines]
    .sort((a, b) => {
      const levelA = calculateRiskLevel(a.current_stock, a.min_threshold, a.max_capacity);
      const levelB = calculateRiskLevel(b.current_stock, b.min_threshold, b.max_capacity);
      const riskOrder = { critical: 0, high: 1, medium: 2, low: 3, healthy: 4 };
      return riskOrder[levelA] - riskOrder[levelB];
    })
    .slice(0, 6);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '50vh'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="animate-pulse">
            <Activity size={40} style={{ color: 'var(--primary)', margin: '0 auto' }} />
          </div>
          <p style={{ marginTop: 'var(--space-md)', color: 'var(--text-secondary)' }}>
            Loading dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="page-title">
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your inventory overview.</p>
        </div>
        <Link href="/medicines/new" className="btn btn-primary">
          <Plus size={18} />
          Add Medicine
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard
          icon={Pill}
          iconType="primary"
          value={totalMedicines}
          label="Total Medicines"
          trend={{ value: 12, direction: 'up', label: 'this month' }}
        />
        <StatCard
          icon={Package}
          iconType="success"
          value={totalStock.toLocaleString()}
          label="Total Units in Stock"
        />
        <StatCard
          icon={AlertTriangle}
          iconType="danger"
          value={criticalCount}
          label="Critical (Out of Stock)"
        />
        <StatCard
          icon={Clock}
          iconType="warning"
          value={lowStockCount}
          label="Low Stock Alerts"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid" style={{ gridTemplateColumns: '2fr 1fr', gap: 'var(--space-xl)' }}>
        {/* Left Column */}
        <div>
          {/* Recent Medicines */}
          <div className="card" style={{ marginBottom: 'var(--space-xl)' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Inventory Status</h2>
                <p className="card-subtitle">Medicines sorted by priority</p>
              </div>
              <Link href="/medicines" className="btn btn-ghost btn-sm">
                View All <ArrowRight size={16} />
              </Link>
            </div>

            {recentMedicines.length > 0 ? (
              <div className="grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-md)' }}>
                {recentMedicines.map((medicine, idx) => (
                  <div key={medicine.id} className={`animate-fadeIn stagger-${idx + 1}`} style={{ opacity: 0 }}>
                    <MedicineCard medicine={medicine} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <Package size={48} className="empty-state-icon" />
                <h3 className="empty-state-title">No medicines yet</h3>
                <p className="empty-state-message">
                  Start adding medicines to track your inventory.
                </p>
                <Link href="/medicines/new" className="btn btn-primary">
                  <Plus size={18} />
                  Add First Medicine
                </Link>
              </div>
            )}
          </div>

          {/* Category Breakdown */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Category Overview</h2>
                <p className="card-subtitle">Stock distribution by category</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
              {Array.from(new Set(medicines.map(m => m.categories?.name).filter(Boolean))).map((categoryName, idx) => {
                const categoryMeds = medicines.filter(m =>
                  m.categories?.name === categoryName
                );
                const categoryStock = categoryMeds.reduce((sum, m) => sum + m.current_stock, 0);
                const percentage = totalStock > 0 ? (categoryStock / totalStock) * 100 : 0;

                const categoryColors: Record<string, string> = {
                  'Vaccines': 'var(--primary)',
                  'Medicines': 'var(--secondary)',
                  'Medical Supplies': '#D97706',
                  'First Aid': '#EF4444'
                };

                return (
                  <div key={categoryName as string} className="animate-fadeIn" style={{ opacity: 0, animationDelay: `${idx * 0.1}s` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-xs)' }}>
                      <span style={{ fontSize: 14, fontWeight: 500 }}>{categoryName as string}</span>
                      <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                        {categoryMeds.length} items • {categoryStock} units
                      </span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: `${percentage}%`,
                          background: categoryColors[categoryName as string] || 'var(--primary)'
                        }}
                      />
                    </div>
                  </div>
                );
              })}
              {medicines.length === 0 && (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
                  No categories to display
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Alerts */}
        <div>
          <div className="card" style={{ position: 'sticky', top: 'calc(var(--topbar-height) + var(--space-xl))' }}>
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Alerts</h2>
                <p className="card-subtitle">{alerts.length} active alerts</p>
              </div>
              <Link href="/alerts" className="btn btn-ghost btn-sm">
                View All
              </Link>
            </div>

            {alerts.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                {alerts.slice(0, 5).map((alert, idx) => (
                  <div key={alert.id} className="animate-fadeIn" style={{ opacity: 0, animationDelay: `${idx * 0.05}s` }}>
                    <AlertCard alert={alert} />
                  </div>
                ))}
              </div>
            ) : (
              <div style={{
                textAlign: 'center',
                padding: 'var(--space-xl)',
                color: 'var(--text-muted)'
              }}>
                <AlertTriangle size={32} style={{ marginBottom: 'var(--space-sm)', opacity: 0.5 }} />
                <p>No active alerts</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
