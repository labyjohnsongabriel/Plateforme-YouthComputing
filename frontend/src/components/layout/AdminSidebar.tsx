// src/components/admin/AdminSidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
    LayoutDashboard, BookOpen, Users, FileText,
    Calendar, Settings, MessageSquare, Award,
    LogOut, ChevronLeft, ChevronRight, UserCog,
    Globe, Star, TrendingUp, Activity, Shield,
    ClipboardList, GraduationCap, Clock, CheckSquare,
    Briefcase, // ✅ Ajout pour l'icône Recrutement
    Building2 // ✅ Ajout pour l'icône Entreprise
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useState, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import toast from 'react-hot-toast'

// Définition des rôles
type UserRole = 'visitor' | 'contributor' | 'editor' | 'admin' | 'super_admin'

// Configuration des permissions par rôle
const ROLE_PERMISSIONS = {
    super_admin: {
        canViewAll: true,
        canManageUsers: true,
        canManageRoles: true,
        canDelete: true,
        canEdit: true,
        canPublish: true,
    },
    admin: {
        canViewAll: true,
        canManageUsers: true,
        canManageRoles: false,
        canDelete: false,
        canEdit: true,
        canPublish: true,
    },
    editor: {
        canViewAll: false,
        canManageUsers: false,
        canManageRoles: false,
        canDelete: false,
        canEdit: true,
        canPublish: true,
    },
    contributor: {
        canViewAll: false,
        canManageUsers: false,
        canManageRoles: false,
        canDelete: false,
        canEdit: false,
        canPublish: false,
    },
    visitor: {
        canViewAll: false,
        canManageUsers: false,
        canManageRoles: false,
        canDelete: false,
        canEdit: false,
        canPublish: false,
    },
}

// Configuration des menus par rôle
interface MenuItem {
    href: string
    label: string
    icon: any
    roles?: UserRole[]
    permission?: keyof typeof ROLE_PERMISSIONS.super_admin
    notificationKey?: string
}

interface MenuSection {
    label: string
    items: MenuItem[]
    roles?: UserRole[]
}

const menuSections: MenuSection[] = [
    {
        label: 'Navigation',
        items: [
            { 
                href: '/admin/dashboard', 
                label: 'Tableau de bord', 
                icon: LayoutDashboard,
                roles: ['super_admin', 'admin', 'editor', 'contributor']
            },
            { 
                href: '/admin/formations', 
                label: 'Formations', 
                icon: BookOpen,
                roles: ['super_admin', 'admin', 'editor']
            },
            { 
                href: '/admin/sessions', 
                label: 'Sessions', 
                icon: Calendar,
                roles: ['super_admin', 'admin', 'editor'],
                notificationKey: 'sessions'
            },
            { 
                href: '/admin/inscriptions', 
                label: 'Inscriptions', 
                icon: ClipboardList,
                roles: ['super_admin', 'admin', 'editor'],
                notificationKey: 'inscriptions'
            },
            { 
                href: '/admin/recrutement',  
                label: 'Recrutement', 
                icon: Briefcase,
                roles: ['super_admin', 'admin', 'editor'],
                notificationKey: 'recrutement'
            },
            { 
                href: '/admin/projets', 
                label: 'Projets', 
                icon: Award,
                roles: ['super_admin', 'admin', 'editor']
            },
            { 
                href: '/admin/articles', 
                label: 'Articles', 
                icon: FileText,
                roles: ['super_admin', 'admin', 'editor']
            },
            { 
                href: '/admin/membres', 
                label: 'Membres', 
                icon: Users,
                roles: ['super_admin', 'admin']
            },
        ],
    },
    {
        label: 'Gestion',
        items: [
            { 
                href: '/admin/utilisateurs', 
                label: 'Utilisateurs', 
                icon: UserCog,
                roles: ['super_admin', 'admin']
            },
            { 
                href: '/admin/evenements', 
                label: 'Événements', 
                icon: Calendar,
                roles: ['super_admin', 'admin', 'editor']
            },
            { 
                href: '/admin/messages', 
                label: 'Messages', 
                icon: MessageSquare,
                roles: ['super_admin', 'admin', 'editor'],
                notificationKey: 'messages'
            },
            { 
                href: '/admin/statistiques', 
                label: 'Statistiques', 
                icon: TrendingUp,
                roles: ['super_admin', 'admin']
            },
        ],
    },
    {
        label: 'Contenu',
        items: [
            { 
                href: '/admin/temoignages', 
                label: 'Témoignages', 
                icon: Star,
                roles: ['super_admin', 'admin', 'editor']
            },
            { 
                href: '/admin/partenaires', 
                label: 'Partenaires', 
                icon: Globe,
                roles: ['super_admin', 'admin', 'editor']
            },
            { 
                href: '/admin/activites', 
                label: 'Activités', 
                icon: Activity,
                roles: ['super_admin', 'admin', 'editor']
            },
        ],
    },
]

// Composant Badge pour les notifications
function MenuBadge({ count }: { count?: number }) {
    if (!count || count === 0) return null
    return (
        <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F13544] px-1.5 text-[10px] font-bold text-white">
            {count > 99 ? '99+' : count}
        </span>
    )
}

interface AdminSidebarProps {
    isOpen: boolean
    notificationCounts?: {
        inscriptions?: number
        sessions?: number
        messages?: number
        recrutement?: number
    }
}

export function AdminSidebar({ isOpen, notificationCounts = {} }: AdminSidebarProps) {
    const pathname = usePathname()
    const router = useRouter()
    const { user, logout, isLoading } = useAuth()
    const [collapsed, setCollapsed] = useState(!isOpen)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    // Filtrer les menus selon le rôle de l'utilisateur
    const getFilteredMenus = useCallback(() => {
        if (!user?.role) return []

        const userRole = user.role as UserRole
        
        return menuSections
            .map(section => {
                // Filtrer les items du menu
                const filteredItems = section.items.filter(item => {
                    // Si l'item a des rôles spécifiques
                    if (item.roles) {
                        return item.roles.includes(userRole)
                    }
                    // Si l'item a une permission requise
                    if (item.permission) {
                        return ROLE_PERMISSIONS[userRole]?.[item.permission] || false
                    }
                    // Par défaut, accessible à tous les admins
                    return ['super_admin', 'admin', 'editor'].includes(userRole)
                })

                // Ne retourner la section que si elle a des items
                if (filteredItems.length === 0) return null

                return {
                    ...section,
                    items: filteredItems,
                }
            })
            .filter(Boolean) as MenuSection[]
    }, [user?.role])

    const handleLogout = async () => {
        setIsLoggingOut(true)
        try {
            await logout()
            toast.success('Déconnexion réussie')
            router.push('/auth/login')
        } catch (error) {
            console.error('Logout error:', error)
            toast.error('Erreur lors de la déconnexion')
        } finally {
            setIsLoggingOut(false)
        }
    }

    // Vérifier si l'utilisateur a accès à l'admin
    if (!isLoading && user && !['super_admin', 'admin', 'editor', 'contributor'].includes(user.role)) {
        return (
            <div className="fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] w-[220px] bg-[#0F1629] flex items-center justify-center">
                <div className="text-center px-4">
                    <Shield className="w-12 h-12 text-red-500 mx-auto mb-3" />
                    <p className="text-white/60 text-sm">
                        Accès non autorisé
                    </p>
                    <button
                        onClick={() => router.push('/')}
                        className="mt-3 text-xs text-[#F13544] hover:underline"
                    >
                        Retour à l'accueil
                    </button>
                </div>
            </div>
        )
    }

    const filteredMenus = getFilteredMenus()
    const userRole = user?.role as UserRole

    // Si l'utilisateur n'a pas de rôle admin, ne rien afficher
    if (!userRole || !['super_admin', 'admin', 'editor', 'contributor'].includes(userRole)) {
        return null
    }

    return (
        <aside
            className={cn(
                'fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] bg-[#0F1629]',
                'flex flex-col border-r border-white/[0.06]',
                'transition-all duration-300 ease-in-out',
                collapsed ? 'w-14' : 'w-[240px]'
            )}
        >
            {/* User Info - visible when expanded */}
            {!collapsed && user && (
                <div className="px-3 py-4 border-b border-white/[0.08]">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#F13544]/20 to-[#F13544]/10 text-[#F13544] text-sm font-bold">
                            {user.firstName?.[0]}{user.lastName?.[0]}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                                {user.firstName} {user.lastName}
                            </p>
                            <p className="text-[10px] text-white/40 uppercase tracking-wider">
                                {user.role === 'super_admin' ? 'Super Admin' :
                                 user.role === 'admin' ? 'Administrateur' :
                                 user.role === 'editor' ? 'Éditeur' : 
                                 user.role === 'contributor' ? 'Contributeur' : 'Utilisateur'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Collapse toggle */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className={cn(
                    'absolute -right-3 top-5 z-10',
                    'w-6 h-6 rounded-full bg-[#0F1629] border border-white/10',
                    'flex items-center justify-center shadow-lg',
                    'hover:border-white/20 transition-colors'
                )}
                aria-label="Toggle sidebar"
            >
                {collapsed
                    ? <ChevronRight className="w-3 h-3 text-white/40" />
                    : <ChevronLeft className="w-3 h-3 text-white/40" />}
            </button>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-0.5 custom-scrollbar">
                {filteredMenus.map((section) => (
                    <div key={section.label}>
                        {!collapsed && section.label && (
                            <p className={cn(
                                "px-2 mb-1.5 text-[10px] font-semibold tracking-widest uppercase text-white/25",
                                section.label === 'Navigation' && "mt-0",
                                section.label !== 'Navigation' && "mt-4"
                            )}>
                                {section.label}
                            </p>
                        )}
                        {collapsed && section.label !== 'Navigation' && (
                            <div className="my-3 h-px bg-white/[0.07]" />
                        )}

                        {section.items.map((item) => {
                            const Icon = item.icon
                            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
                            
                            // Déterminer le nombre de notifications
                            let notificationCount = 0
                            if (item.notificationKey === 'inscriptions') {
                                notificationCount = notificationCounts.inscriptions || 0
                            } else if (item.notificationKey === 'sessions') {
                                notificationCount = notificationCounts.sessions || 0
                            } else if (item.notificationKey === 'messages') {
                                notificationCount = notificationCounts.messages || 0
                            } else if (item.notificationKey === 'recrutement') {
                                notificationCount = notificationCounts.recrutement || 0
                            }

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    title={collapsed ? item.label : undefined}
                                    className={cn(
                                        'flex items-center gap-2.5 rounded-lg px-2.5 py-2 transition-all duration-150 mb-0.5',
                                        'group relative',
                                        isActive
                                            ? 'bg-[#F13544]/[0.12] border border-[#F13544]/20 text-[#F87171]'
                                            : 'text-white/45 hover:text-white/80 hover:bg-white/[0.05]'
                                    )}
                                >
                                    <Icon className={cn(
                                        'flex-shrink-0',
                                        collapsed ? 'w-4.5 h-4.5' : 'w-4 h-4'
                                    )} />
                                    {!collapsed && (
                                        <span className="text-[12.5px] font-medium truncate flex-1">
                                            {item.label}
                                        </span>
                                    )}
                                    
                                    {/* Notification badge */}
                                    {!collapsed && notificationCount > 0 && (
                                        <MenuBadge count={notificationCount} />
                                    )}
                                    
                                    {/* Tooltip for collapsed mode */}
                                    {collapsed && (
                                        <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 flex items-center gap-2">
                                            {item.label}
                                            {notificationCount > 0 && (
                                                <span className="bg-[#F13544] text-white rounded-full px-1.5 text-[10px]">
                                                    {notificationCount}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </Link>
                            )
                        })}
                    </div>
                ))}
            </nav>

            {/* Bottom section with settings and logout */}
            <div className="border-t border-white/[0.06] pt-2">
                {/* Settings */}
                {userRole !== 'contributor' && userRole !== 'visitor' && (
                    <div className="px-2.5 py-1">
                        <Link
                            href="/admin/parametres"
                            className={cn(
                                'flex items-center gap-2.5 rounded-lg px-2.5 py-2 transition-all duration-150',
                                pathname.startsWith('/admin/parametres')
                                    ? 'bg-[#F13544]/[0.12] border border-[#F13544]/20 text-[#F87171]'
                                    : 'text-white/45 hover:text-white/80 hover:bg-white/[0.05]'
                            )}
                            title={collapsed ? "Paramètres" : undefined}
                        >
                            <Settings className="w-4 h-4 flex-shrink-0" />
                            {!collapsed && <span className="text-[12.5px] font-medium">Paramètres</span>}
                            {collapsed && (
                                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                    Paramètres
                                </div>
                            )}
                        </Link>
                    </div>
                )}

                {/* Logout */}
                <div className="px-2.5 pb-4 pt-1">
                    <button
                        onClick={handleLogout}
                        disabled={isLoggingOut}
                        className={cn(
                            'flex items-center gap-2.5 w-full rounded-lg px-2.5 py-2',
                            'text-[#F13544]/60 hover:text-[#F13544] hover:bg-[#F13544]/[0.07]',
                            'transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed',
                            'group relative'
                        )}
                        title={collapsed ? "Déconnexion" : undefined}
                    >
                        {isLoggingOut ? (
                            <div className="w-4 h-4 border-2 border-[#F13544]/60 border-t-transparent rounded-full animate-spin" />
                        ) : (
                            <LogOut className="w-4 h-4 flex-shrink-0" />
                        )}
                        {!collapsed && (
                            <span className="text-[12.5px] font-medium">
                                {isLoggingOut ? 'Déconnexion...' : 'Déconnexion'}
                            </span>
                        )}
                        {collapsed && (
                            <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
                                Déconnexion
                            </div>
                        )}
                    </button>
                </div>
            </div>

            {/* Role badge indicator */}
            {!collapsed && userRole && userRole !== 'contributor' && userRole !== 'visitor' && (
                <div className="px-3 pb-3">
                    <div className={cn(
                        "flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[10px] font-medium",
                        userRole === 'super_admin' && "bg-red-500/10 text-red-400 border border-red-500/20",
                        userRole === 'admin' && "bg-amber-500/10 text-amber-400 border border-amber-500/20",
                        userRole === 'editor' && "bg-blue-500/10 text-blue-400 border border-blue-500/20",
                        userRole === 'contributor' && "bg-green-500/10 text-green-400 border border-green-500/20"
                    )}>
                        <Shield className="w-3 h-3" />
                        <span>
                            {userRole === 'super_admin' ? 'Super Administrateur' :
                             userRole === 'admin' ? 'Administrateur' :
                             userRole === 'editor' ? 'Éditeur' :
                             userRole === 'contributor' ? 'Contributeur' : 'Utilisateur'}
                        </span>
                    </div>
                </div>
            )}
        </aside>
    )
}