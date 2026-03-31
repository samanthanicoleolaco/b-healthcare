'use client';

import { AlertTriangle, AlertCircle, Info, X, Clock } from 'lucide-react';

interface Alert {
    id: string;
    alert_type: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    created_at: string;
    medicines?: {
        name: string;
    };
}

interface AlertCardProps {
    alert: Alert;
    onResolve?: (id: string) => void;
}

export default function AlertCard({ alert, onResolve }: AlertCardProps) {
    const getAlertIcon = (type: string) => {
        switch (type) {
            case 'critical':
                return <AlertCircle size={18} />;
            case 'high':
                return <AlertTriangle size={18} />;
            default:
                return <Info size={18} />;
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 60) {
            return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        } else {
            return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        }
    };

    return (
        <div className={`alert-card ${alert.alert_type}`}>
            <div className="alert-card-icon">
                {getAlertIcon(alert.alert_type)}
            </div>
            <div className="alert-card-content">
                <div className="alert-card-title">
                    {alert.medicines?.name || 'Inventory Alert'}
                </div>
                <div className="alert-card-message">{alert.message}</div>
                <div className="alert-card-time" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} />
                    {formatTime(alert.created_at)}
                </div>
            </div>
            {onResolve && (
                <button
                    className="btn btn-sm btn-ghost"
                    onClick={() => onResolve(alert.id)}
                    title="Mark as resolved"
                >
                    <X size={16} />
                </button>
            )}
        </div>
    );
}
