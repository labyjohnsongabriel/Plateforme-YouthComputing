// src/components/common/ProtectedRoute.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: string[];
    redirectTo?: string;
}

export function ProtectedRoute({
    children,
    allowedRoles = [],
    redirectTo = '/auth/login'
}: ProtectedRouteProps) {
    const { isAuthenticated, isLoading, user, hasRole } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push(redirectTo);
            } else if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
                router.push('/');
            }
        }
    }, [isLoading, isAuthenticated, user, router, allowedRoles, hasRole, redirectTo]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-[#F13544]" />
            </div>
        );
    }

    if (!isAuthenticated) {
        return null;
    }

    if (allowedRoles.length > 0 && !hasRole(allowedRoles)) {
        return null;
    }

    return <>{children}</>;
}