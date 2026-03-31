'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import Topbar from '@/components/Topbar';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="app-layout">
            <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />
            <main
                className="main-content"
                style={{
                    marginLeft: sidebarOpen ? 'var(--sidebar-width)' : '0',
                    transition: 'margin-left 0.3s ease'
                }}
            >
                <Topbar onMenuClick={toggleSidebar} sidebarOpen={sidebarOpen} alertCount={3} />
                <div className="page-content">
                    {children}
                </div>
            </main>
        </div>
    );
}
