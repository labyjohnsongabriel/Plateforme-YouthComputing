// app/(admin)/admin/layout.tsx
'use client';

import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import { AdminHeader } from '@/components/layout/AdminHeader';
import { useState } from 'react';

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {    
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <ProtectedRoute allowedRoles={['admin', 'super_admin', 'editor']}>
            <div className="min-h-screen bg-gray-50">
                <AdminHeader onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
                <AdminSidebar isOpen={sidebarOpen} />
                <main className={`transition-all duration-300 ${sidebarOpen ? 'pl-64' : 'pl-16'}`}>
                    <div className="pt-16">
                        {children}
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}