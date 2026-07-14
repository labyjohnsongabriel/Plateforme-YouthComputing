// src/components/layout/DashboardSidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    BookOpen,
    Award,
    Calendar,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight,
    User,
    Bell,
    MessageSquare
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import toast from 'react-hot-toast'

const menuItems = [
    { href: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { href: '/dashboard/formations', label: 'Mes formations', icon: BookOpen },
    { href: '/dashboard/certificats', label: 'Mes certificats', icon: Award },
    { href: '/dashboard/evenements', label: 'Événements', icon: Calendar },
    { href: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
    { href: '/dashboard/notifications', label: 'Notifications', icon: Bell },
    { href: '/dashboard/profil', label: 'Mon profil', icon: User },
    { href: '/dashboard/parametres', label: 'Paramètres', icon: Settings },
]

export function DashboardSidebar({ isOpen, user }: { isOpen: boolean; user: any }) {
    const pathname = usePathname()
    const { logout } = useAuth()
    const [isCollapsed, setIsCollapsed] = useState(false)

    const handleLogout = async () => {
        await logout()
        toast.success('Déconnecté avec succès')
    }

    return (
        <aside
            className={cn(
                'fixed left-0 top-16 z-30 h-[calc(100vh-4rem)] bg-white shadow-lg transition-all duration-300',
                isCollapsed ? 'w-16' : 'w-64'
            )}
        >
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-6 rounded-full border bg-white p-1 shadow-md hover:bg-gray-50 transition-colors"
            >
                {isCollapsed ? (
                    <ChevronRight className="h-4 w-4 text-gray-500" />
                ) : (
                    <ChevronLeft className="h-4 w-4 text-gray-500" />
                )}
            </button>

            {/* Profil utilisateur */}
            {!isCollapsed && user && (
                <div className="mx-3 mt-4 p-3 rounded-lg bg-gradient-to-r from-[#010B40] to-[#F13544] text-white">
                    <p className="text-sm font-semibold truncate">
                        {user.firstName} {user.lastName}
                    </p>
                    <p className="text-xs text-white/70 truncate">{user.email}</p>
                    <Badge variant="outline" className="mt-1 text-white border-white/30 text-[10px]">
                        {user.role === 'contributor' ? 'Contributeur' : user.role}
                    </Badge>
                </div>
            )}

            <nav className={cn('mt-4 space-y-1 p-3', isCollapsed && 'px-2')}>
                {menuItems.map((item) => {
                    const Icon = item.icon
                    const isActive = pathname === item.href

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all duration-200 group',
                                isActive
                                    ? 'bg-gradient-to-r from-[#010B40] to-[#F13544] text-white shadow-md'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-[#F13544]'
                            )}
                        >
                            <Icon className={cn(
                                'h-5 w-5 flex-shrink-0 transition-colors',
                                isActive ? 'text-white' : 'group-hover:text-[#F13544]'
                            )} />
                            {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
                        </Link>
                    )
                })}

                <div className="pt-4 mt-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className={cn(
                            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-red-600 transition-all hover:bg-red-50 group',
                            !isCollapsed && 'justify-start'
                        )}
                    >
                        <LogOut className="h-5 w-5 flex-shrink-0" />
                        {!isCollapsed && <span className="text-sm font-medium">Déconnexion</span>}
                    </button>
                </div>
            </nav>
        </aside>
    )
}