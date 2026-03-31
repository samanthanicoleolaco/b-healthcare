'use client';

import { useEffect, useState } from 'react';
import {
    AlertTriangle,
    Package,
    Calendar,
    MapPin,
    Plus,
    Trash2,
    Edit,
    AlertCircle,
    Activity,
    Syringe,
    Heart,
    Thermometer
} from 'lucide-react';
import {
    getHealthFocus,
    getMedicineInventory,
    getLowStockMedicines,
    getCriticalStockMedicines,
    getBarangayStock,
    addHealthFocus,
    addMedicine,
    addBarangayStock,
    deleteHealthFocus,
    deleteMedicine,
    deleteBarangayStock,
    getDashboardSummary
} from '@/lib/healthcare-queries';
import { HealthFocus, MedicineInventory, BarangayMedicineStock } from '@/lib/supabase';

export default function HealthcareDashboard() {
    const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'barangay' | 'health'>('overview');
    const [healthFocus, setHealthFocus] = useState<HealthFocus[]>([]);
    const [medicines, setMedicines] = useState<MedicineInventory[]>([]);
    const [barangayStock, setBarangayStock] = useState<BarangayMedicineStock[]>([]);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Modal states
    const [showAddMedicine, setShowAddMedicine] = useState(false);
    const [showAddHealthFocus, setShowAddHealthFocus] = useState(false);
    const [showAddBarangayStock, setShowAddBarangayStock] = useState(false);

    // Form states
    const [medicineForm, setMedicineForm] = useState({
        medicine_name: '',
        quantity: 0,
        expiry_date: '',
        barangay: '',
        min_threshold: 20
    });

    const [healthForm, setHealthForm] = useState({
        focus_type: '',
        risk_level: 'green' as 'green' | 'yellow' | 'red',
        description: ''
    });

    const [barangayForm, setBarangayForm] = useState({
        barangay_name: '',
        medicine: '',
        quantity: 0
    });

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            const [focus, meds, stock, sum] = await Promise.all([
                getHealthFocus(),
                getMedicineInventory(),
                getBarangayStock(),
                getDashboardSummary()
            ]);
            setHealthFocus(focus);
            setMedicines(meds);
            setBarangayStock(stock);
            setSummary(sum);
        } catch (error) {
            console.error('Error loading data:', error);
        } finally {
            setLoading(false);
        }
    }

    async function handleAddMedicine(e: React.FormEvent) {
        e.preventDefault();
        try {
            await addMedicine(medicineForm);
            setShowAddMedicine(false);
            setMedicineForm({ medicine_name: '', quantity: 0, expiry_date: '', barangay: '', min_threshold: 20 });
            loadData();
        } catch (error) {
            console.error('Error adding medicine:', error);
            alert('Error adding medicine. Make sure tables exist in Supabase.');
        }
    }

    async function handleAddHealthFocus(e: React.FormEvent) {
        e.preventDefault();
        try {
            await addHealthFocus(healthForm);
            setShowAddHealthFocus(false);
            setHealthForm({ focus_type: '', risk_level: 'green', description: '' });
            loadData();
        } catch (error) {
            console.error('Error adding health focus:', error);
        }
    }

    async function handleAddBarangayStock(e: React.FormEvent) {
        e.preventDefault();
        try {
            await addBarangayStock(barangayForm);
            setShowAddBarangayStock(false);
            setBarangayForm({ barangay_name: '', medicine: '', quantity: 0 });
            loadData();
        } catch (error) {
            console.error('Error adding barangay stock:', error);
        }
    }

    const getRiskColor = (level: string) => {
        switch (level) {
            case 'red': return { bg: '#FEF2F2', color: '#DC2626', border: '#DC2626' };
            case 'yellow': return { bg: '#FEF9C3', color: '#CA8A04', border: '#CA8A04' };
            case 'green': return { bg: '#F0FDF4', color: '#16A34A', border: '#16A34A' };
            default: return { bg: '#F1F5F9', color: '#64748B', border: '#64748B' };
        }
    };

    const getStockStatus = (quantity: number, threshold: number = 20) => {
        if (quantity < 10) return { label: 'CRITICAL', color: '#DC2626', bg: '#FEF2F2' };
        if (quantity < threshold) return { label: 'LOW', color: '#CA8A04', bg: '#FEF9C3' };
        return { label: 'OK', color: '#16A34A', bg: '#F0FDF4' };
    };

    return (
        <div style={{ padding: 'var(--space-lg)' }}>
            <div className="page-header">
                <div className="page-title">
                    <h1>Barangay Healthcare System</h1>
                    <p>Monitor health focus, medicine inventory, and barangay stock</p>
                </div>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: 'var(--space-sm)',
                marginBottom: 'var(--space-lg)',
                borderBottom: '1px solid var(--border-light)',
                paddingBottom: 'var(--space-sm)'
            }}>
                {[
                    { id: 'overview', label: 'Dashboard', icon: Activity },
                    { id: 'inventory', label: 'Medicine Inventory', icon: Package },
                    { id: 'barangay', label: 'Barangay Stock', icon: MapPin },
                    { id: 'health', label: 'Health Focus', icon: Heart }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 'var(--space-xs)',
                            padding: 'var(--space-sm) var(--space-md)',
                            background: activeTab === tab.id ? 'var(--primary)' : 'transparent',
                            color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                            border: 'none',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            fontWeight: 500
                        }}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && summary && (
                <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-lg)' }}>
                    <div className="stat-card">
                        <div className="stat-icon primary"><Package size={24} /></div>
                        <div className="stat-info">
                            <div className="stat-value">{summary.totalMedicines}</div>
                            <div className="stat-label">Total Medicines</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'var(--risk-high-bg)', color: 'var(--risk-high)' }}>
                            <AlertTriangle size={24} />
                        </div>
                        <div className="stat-info">
                            <div className="stat-value">{summary.lowStockCount}</div>
                            <div className="stat-label">Low Stock</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: 'var(--risk-critical-bg)', color: 'var(--risk-critical)' }}>
                            <AlertCircle size={24} />
                        </div>
                        <div className="stat-info">
                            <div className="stat-value">{summary.criticalCount}</div>
                            <div className="stat-label">Critical</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon success"><Calendar size={24} /></div>
                        <div className="stat-info">
                            <div className="stat-value">{summary.expiringSoonCount}</div>
                            <div className="stat-label">Expiring Soon</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Medicine Inventory Tab */}
            {activeTab === 'inventory' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                        <h2>Medicine Inventory</h2>
                        <button className="btn btn-primary" onClick={() => setShowAddMedicine(true)}>
                            <Plus size={18} /> Add Medicine
                        </button>
                    </div>

                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Medicine Name</th>
                                    <th>Quantity</th>
                                    <th>Status</th>
                                    <th>Expiry Date</th>
                                    <th>Barangay</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {medicines.map(med => {
                                    const status = getStockStatus(med.quantity, med.min_threshold);
                                    return (
                                        <tr key={med.id}>
                                            <td style={{ fontWeight: 500 }}>{med.medicine_name}</td>
                                            <td>{med.quantity}</td>
                                            <td>
                                                <span style={{
                                                    padding: '4px 10px',
                                                    borderRadius: 'var(--radius-full)',
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                    background: status.bg,
                                                    color: status.color
                                                }}>
                                                    {status.label}
                                                </span>
                                            </td>
                                            <td>{med.expiry_date || '-'}</td>
                                            <td>{med.barangay || '-'}</td>
                                            <td>
                                                <button
                                                    className="btn btn-ghost btn-sm"
                                                    style={{ color: 'var(--risk-critical)' }}
                                                    onClick={() => deleteMedicine(med.id).then(loadData)}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Barangay Stock Tab */}
            {activeTab === 'barangay' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                        <h2>Barangay Medicine Stock</h2>
                        <button className="btn btn-primary" onClick={() => setShowAddBarangayStock(true)}>
                            <Plus size={18} /> Add Stock
                        </button>
                    </div>

                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                        {['Poblacion', 'San Jose', 'San Roque', 'Santo Nino'].map(barangay => {
                            const barangayMeds = barangayStock.filter(s => s.barangay_name === barangay);
                            const totalStock = barangayMeds.reduce((sum, m) => sum + m.quantity, 0);
                            const lowStock = barangayMeds.filter(m => m.quantity < 20).length;

                            return (
                                <div key={barangay} className="card">
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
                                        <div style={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: 'var(--radius-md)',
                                            background: 'var(--primary-subtle)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'var(--primary)'
                                        }}>
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <h3 style={{ fontSize: 16, fontWeight: 600 }}>{barangay}</h3>
                                            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                                                {barangayMeds.length} medicines • {totalStock} total units
                                            </p>
                                        </div>
                                        {lowStock > 0 && (
                                            <span style={{
                                                marginLeft: 'auto',
                                                padding: '4px 8px',
                                                borderRadius: 'var(--radius-full)',
                                                fontSize: 11,
                                                fontWeight: 600,
                                                background: 'var(--risk-high-bg)',
                                                color: 'var(--risk-high)'
                                            }}>
                                                {lowStock} low
                                            </span>
                                        )}
                                    </div>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
                                        {barangayMeds.slice(0, 4).map(stock => (
                                            <div key={stock.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: 13 }}>{stock.medicine}</span>
                                                <span style={{
                                                    fontSize: 13,
                                                    fontWeight: 600,
                                                    color: stock.quantity < 10 ? 'var(--risk-critical)' : stock.quantity < 20 ? 'var(--risk-high)' : 'var(--text-primary)'
                                                }}>
                                                    {stock.quantity}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Health Focus Tab */}
            {activeTab === 'health' && (
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                        <h2>Health Focus Monitoring</h2>
                        <button className="btn btn-primary" onClick={() => setShowAddHealthFocus(true)}>
                            <Plus size={18} /> Add Health Focus
                        </button>
                    </div>

                    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                        {healthFocus.map(focus => {
                            const colors = getRiskColor(focus.risk_level);
                            const Icon = focus.focus_type === 'Vaccination' ? Syringe :
                                focus.focus_type === 'Dengue' ? Thermometer : Heart;
                            return (
                                <div
                                    key={focus.id}
                                    className="card"
                                    style={{
                                        borderLeft: `4px solid ${colors.border}`,
                                        background: colors.bg
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-md)' }}>
                                        <div style={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: 'var(--radius-md)',
                                            background: colors.color,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: 'white'
                                        }}>
                                            <Icon size={20} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <h3 style={{ fontSize: 15, fontWeight: 600, color: colors.color }}>
                                                    {focus.focus_type}
                                                </h3>
                                                <button
                                                    className="btn btn-ghost btn-sm"
                                                    onClick={() => deleteHealthFocus(focus.id).then(loadData)}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                                                {focus.description}
                                            </p>
                                            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>
                                                {focus.date}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Add Medicine Modal */}
            {showAddMedicine && (
                <div className="modal-overlay" onClick={() => setShowAddMedicine(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Add Medicine</h2>
                            <button className="modal-close" onClick={() => setShowAddMedicine(false)}>✕</button>
                        </div>
                        <form onSubmit={handleAddMedicine}>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <div className="form-group">
                                    <label className="form-label">Medicine Name</label>
                                    <input
                                        className="form-input"
                                        value={medicineForm.medicine_name}
                                        onChange={e => setMedicineForm({ ...medicineForm, medicine_name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Quantity</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={medicineForm.quantity}
                                        onChange={e => setMedicineForm({ ...medicineForm, quantity: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Expiry Date</label>
                                    <input
                                        type="date"
                                        className="form-input"
                                        value={medicineForm.expiry_date}
                                        onChange={e => setMedicineForm({ ...medicineForm, expiry_date: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Barangay</label>
                                    <input
                                        className="form-input"
                                        value={medicineForm.barangay}
                                        onChange={e => setMedicineForm({ ...medicineForm, barangay: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border-light)', display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddMedicine(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Add Medicine</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Health Focus Modal */}
            {showAddHealthFocus && (
                <div className="modal-overlay" onClick={() => setShowAddHealthFocus(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Add Health Focus</h2>
                            <button className="modal-close" onClick={() => setShowAddHealthFocus(false)}>✕</button>
                        </div>
                        <form onSubmit={handleAddHealthFocus}>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <div className="form-group">
                                    <label className="form-label">Focus Type</label>
                                    <select
                                        className="form-input form-select"
                                        value={healthForm.focus_type}
                                        onChange={e => setHealthForm({ ...healthForm, focus_type: e.target.value })}
                                        required
                                    >
                                        <option value="">Select type</option>
                                        <option value="Vaccination">Vaccination</option>
                                        <option value="Dengue">Dengue</option>
                                        <option value="Malnutrition">Malnutrition</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Risk Level</label>
                                    <select
                                        className="form-input form-select"
                                        value={healthForm.risk_level}
                                        onChange={e => setHealthForm({ ...healthForm, risk_level: e.target.value as any })}
                                    >
                                        <option value="green">Green (Normal)</option>
                                        <option value="yellow">Yellow (Warning)</option>
                                        <option value="red">Red (Critical)</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-input"
                                        value={healthForm.description}
                                        onChange={e => setHealthForm({ ...healthForm, description: e.target.value })}
                                        rows={3}
                                    />
                                </div>
                            </div>
                            <div style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border-light)', display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddHealthFocus(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Add</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Add Barangay Stock Modal */}
            {showAddBarangayStock && (
                <div className="modal-overlay" onClick={() => setShowAddBarangayStock(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2 className="modal-title">Add Barangay Stock</h2>
                            <button className="modal-close" onClick={() => setShowAddBarangayStock(false)}>✕</button>
                        </div>
                        <form onSubmit={handleAddBarangayStock}>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <div className="form-group">
                                    <label className="form-label">Barangay</label>
                                    <select
                                        className="form-input form-select"
                                        value={barangayForm.barangay_name}
                                        onChange={e => setBarangayForm({ ...barangayForm, barangay_name: e.target.value })}
                                        required
                                    >
                                        <option value="">Select barangay</option>
                                        <option value="Poblacion">Poblacion</option>
                                        <option value="San Jose">San Jose</option>
                                        <option value="San Roque">San Roque</option>
                                        <option value="Santo Nino">Santo Nino</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Medicine</label>
                                    <input
                                        className="form-input"
                                        value={barangayForm.medicine}
                                        onChange={e => setBarangayForm({ ...barangayForm, medicine: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Quantity</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={barangayForm.quantity}
                                        onChange={e => setBarangayForm({ ...barangayForm, quantity: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                            </div>
                            <div style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border-light)', display: 'flex', gap: 'var(--space-md)', justifyContent: 'flex-end' }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowAddBarangayStock(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Add</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
