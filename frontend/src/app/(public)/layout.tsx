// app/(public)/layout.tsx
'use client'

import { Navbar } from '@/components/layout/Navbar/Navbar'
import { Footer } from '@/components/layout/Footer'
import { usePathname } from 'next/navigation'

// Routes où le navbar et footer ne doivent pas s'afficher (géré par auth layout)
const AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password']

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()
    
    // Si c'est une route d'authentification, utiliser le layout auth
    if (AUTH_ROUTES.includes(pathname)) {
        return <>{children}</>
    }
    
    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1 pt-16">{children}</main>
            <Footer />
        </div>
    )
}