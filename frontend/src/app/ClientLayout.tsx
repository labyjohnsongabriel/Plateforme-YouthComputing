// app/ClientLayout.tsx
'use client'

import { usePathname } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar/Navbar'
import { Footer } from '@/components/layout/Footer'
const AUTH_ROUTES = ['/auth/login', '/auth/register', '/auth/forgot-password', '/auth/reset-password']

export default function ClientLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const pathname = usePathname()

    // Vérifier si la route actuelle est une route d'authentification
    const isAuthRoute = AUTH_ROUTES.some(route => pathname?.startsWith(route))

    // Si c'est une route d'authentification, afficher juste le contenu sans navbar/footer
    if (isAuthRoute) {
        return <main className="min-h-screen">{children}</main>
    }

    // Pour les autres routes, afficher avec navbar et footer
    return (
        <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1 pt-16">{children}</main>
            <Footer />
        </div>
    )
}