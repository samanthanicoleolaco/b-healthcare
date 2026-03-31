'use client';

import { Package, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { getRiskColor, getRiskLabel, calculateRiskLevel } from '@/lib/supabase';

interface Medicine {
    id: string;
    name: string;
    generic_name: string | null;
    current_stock: number;
    min_threshold: number;
    max_capacity: number;
    unit: string;
    category_id?: string;
    categories?: {
        name: string;
    };
}

interface MedicineCardProps {
    medicine: Medicine;
}

export default function MedicineCard({ medicine }: MedicineCardProps) {
    const riskLevel = calculateRiskLevel(
        medicine.current_stock,
        medicine.min_threshold,
        medicine.max_capacity
    );
    const riskColor = getRiskColor(riskLevel);
    const riskLabel = getRiskLabel(riskLevel);

    // Calculate stock percentage
    const stockPercentage = medicine.max_capacity > 0
        ? Math.min((medicine.current_stock / medicine.max_capacity) * 100, 100)
        : 0;

    return (
        <Link href={`/medicines/${medicine.id}`}>
            <div className="medicine-card">
                <div className="medicine-card-header">
                    <div>
                        <h3 className="medicine-card-title">{medicine.name}</h3>
                        {medicine.generic_name && (
                            <p className="medicine-card-generic">{medicine.generic_name}</p>
                        )}
                    </div>
                    <span
                        className={`risk-badge ${riskLevel}`}
                        style={{
                            background: `${riskColor}15`,
                            color: riskColor
                        }}
                    >
                        {riskLabel}
                    </span>
                </div>

                <div className="medicine-card-stock">
                    <span className="medicine-card-qty">{medicine.current_stock}</span>
                    <span className="medicine-card-unit"> {medicine.unit}</span>
                </div>

                <div className="progress-bar" style={{ marginTop: 'var(--space-md)' }}>
                    <div
                        className={`progress-bar-fill ${riskLevel}`}
                        style={{
                            width: `${stockPercentage}%`,
                            background: riskColor
                        }}
                    />
                </div>

                <div className="medicine-card-footer">
                    {medicine.categories && (
                        <span className="category-pill">
                            {medicine.categories.name}
                        </span>
                    )}
                    <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />
                </div>
            </div>
        </Link>
    );
}
