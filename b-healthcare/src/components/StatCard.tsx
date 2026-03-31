import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
    icon: LucideIcon;
    iconType?: 'primary' | 'warning' | 'danger' | 'success';
    value: string | number;
    label: string;
    trend?: {
        value: number;
        direction: 'up' | 'down';
        label: string;
    };
    className?: string;
}

export default function StatCard({
    icon: Icon,
    iconType = 'primary',
    value,
    label,
    trend,
    className = ''
}: StatCardProps) {
    return (
        <div className={`stat-card ${className}`}>
            <div className={`stat-icon ${iconType}`}>
                <Icon size={24} />
            </div>
            <div className="stat-info">
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
                {trend && (
                    <div className={`stat-trend ${trend.direction}`}>
                        {trend.direction === 'up' ? (
                            <TrendingUp size={14} />
                        ) : (
                            <TrendingDown size={14} />
                        )}
                        <span>{trend.value}% {trend.label}</span>
                    </div>
                )}
            </div>
        </div>
    );
}
