// components/layout/Navbar/Navbar.tsx
'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    Menu, X, ChevronDown, User, LogOut,
    LayoutDashboard, Settings, BookOpen,
    Bell, Shield, Users, TrendingUp,
    FileText, Award, MessageSquare, HelpCircle,
    CheckCircle, AlertCircle, Info, Clock,
    Search, Circle, Dot, Mail
} from 'lucide-react'
import { Button } from '../../ui/button'
import { cn } from '../../../lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/hooks/useNotifications'
import { useSocket } from '@/contexts/SocketContext'
import { UserAvatar } from '@/components/ui/UserAvatar'
import Image from 'next/image'
import toast from 'react-hot-toast'

const navLinks = [
    { href: '/', label: 'Accueil' },
    { href: '/a-propos', label: 'À Propos' },
    { href: '/formations', label: 'Formations' },
    { href: '/communaute', label: 'Communauté Y2C' },
    { href: '/projets', label: 'Projets' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact' },
]

// ── Menus par rôle ────────────────────────────────────────────────────────────
const menuByRole: Record<string, any[]> = {
    admin: [
        {
            group: 'Administration',
            items: [
                { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: "Vue d'ensemble" },
                { href: '/admin/membres', label: 'Membres', icon: Users, desc: 'Gérer les utilisateurs' },
                { href: '/admin/formations', label: 'Formations', icon: BookOpen, desc: 'Contenu & cours' },
                { href: '/admin/rapports', label: 'Rapports', icon: FileText, desc: 'Analytics & stats' },
            ],
        },
        {
            group: 'Système',
            items: [
                { href: '/admin/parametres', label: 'Paramètres', icon: Settings, desc: 'Configuration' },
            ],
        },
    ],
    editor: [
        {
            group: 'Contenu',
            items: [
                { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: "Vue d'ensemble" },
                { href: '/admin/articles', label: 'Articles', icon: FileText, desc: 'Gérer les articles' },
                { href: '/admin/formations', label: 'Formations', icon: BookOpen, desc: 'Gérer les formations' },
            ],
        },
    ],
    contributor: [
        {
            group: 'Mon espace',
            items: [
                { href: '/dashboard', label: 'Mon profil', icon: User, desc: 'Infos personnelles' },
                { href: '/dashboard/formations', label: 'Mes formations', icon: BookOpen, desc: 'Parcours & certificats' },
                { href: '/dashboard/progression', label: 'Progression', icon: TrendingUp, desc: 'Statistiques' },
            ],
        },
        {
            group: 'Compte',
            items: [
                { href: '/notifications', label: 'Notifications', icon: Bell, desc: 'Alertes & messages' },
                { href: '/parametres', label: 'Paramètres', icon: Settings, desc: 'Préférences' },
                { href: '/aide', label: 'Aide', icon: HelpCircle, desc: 'Support & FAQ' },
            ],
        },
    ],
}

// ── Badge rôle ─────────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: string }) {
    const roleLabels: Record<string, { label: string; icon: any; color: string; bg: string }> = {
        admin: { label: 'Admin', icon: Shield, color: 'text-[#F13544]', bg: 'bg-[#F13544]/10' },
        super_admin: { label: 'Super Admin', icon: Shield, color: 'text-purple-400', bg: 'bg-purple-500/10' },
        editor: { label: 'Éditeur', icon: FileText, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        contributor: { label: 'Contributeur', icon: User, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
        visitor: { label: 'Visiteur', icon: User, color: 'text-white/40', bg: 'bg-white/5' },
    }

    const roleInfo = roleLabels[role] || roleLabels.visitor
    const Icon = roleInfo.icon

    return (
        <span className={`inline-flex items-center gap-1 rounded-full ${roleInfo.bg} px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest ${roleInfo.color}`}>
            <Icon className="h-2.5 w-2.5" /> {roleInfo.label}
        </span>
    )
}

// ── Composant NotificationPanel Professionnel ──────────────────────────────
function NotificationPanel({ onClose }: { onClose: () => void }) {
    const { 
        notifications, 
        unreadCount, 
        isLoading, 
        markAsRead, 
        markAllAsRead, 
        deleteNotification,
        loadMore,
        hasMore 
    } = useNotifications()

    const formatTime = (date: string) => {
        const diff = Date.now() - new Date(date).getTime()
        const minutes = Math.floor(diff / 60000)
        const hours = Math.floor(diff / 3600000)
        const days = Math.floor(diff / 86400000)

        if (minutes < 1) return "À l'instant"
        if (minutes < 60) return `Il y a ${minutes} min`
        if (hours < 24) return `Il y a ${hours} h`
        if (days < 7) return `Il y a ${days} j`
        return new Date(date).toLocaleDateString('fr-FR')
    }

    const getIcon = (type: string) => {
        const icons: Record<string, any> = {
            users: Users,
            alert: AlertCircle,
            trending: TrendingUp,
            check: CheckCircle,
            award: Award,
            message: MessageSquare,
            info: Info,
            clock: Clock,
            file: FileText,
            admin: Shield,
            formation: BookOpen,
            project: TrendingUp,
            payment: CheckCircle,
            system: Info,
        }
        return icons[type] || Bell
    }

    const getColor = (type: string, priority: string = 'normal') => {
        if (priority === 'high' || priority === 'urgent') {
            return 'text-red-400 bg-red-500/10'
        }
        const colors: Record<string, string> = {
            admin: 'text-purple-400 bg-purple-500/10',
            formation: 'text-blue-400 bg-blue-500/10',
            project: 'text-emerald-400 bg-emerald-500/10',
            payment: 'text-green-400 bg-green-500/10',
            system: 'text-yellow-400 bg-yellow-500/10',
            message: 'text-indigo-400 bg-indigo-500/10',
            badge: 'text-amber-400 bg-amber-500/10',
        }
        return colors[type] || 'text-white/40 bg-white/5'
    }

    if (isLoading) {
        return (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-white/10 bg-[#010B40] shadow-2xl shadow-black/40 overflow-hidden">
                <div className="px-4 py-8 text-center text-white/40">
                    <div className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#F13544] border-t-transparent" />
                    <p className="mt-2 text-sm">Chargement...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="absolute right-0 mt-2 w-80 max-h-[500px] rounded-2xl border border-white/10 bg-[#010B40] shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between flex-shrink-0 px-4 py-3 border-b border-white/10 bg-white/5">
                <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#F13544]" />
                    <span className="text-sm font-bold text-white">Notifications</span>
                    {unreadCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F13544] px-1.5 text-[10px] font-bold text-white">
                            {unreadCount}
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-1">
                    {unreadCount > 0 && (
                        <button
                            onClick={handleMarkAllAsRead}
                            className="px-2 py-1 text-xs font-medium transition-colors rounded-lg text-white/40 hover:text-white hover:bg-white/5"
                        >
                            Tout lire
                        </button>
                    )}
                    <button
                        onClick={onClose}
                        className="p-1 transition-colors rounded-lg text-white/40 hover:text-white hover:bg-white/5"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Liste des notifications avec indicateurs visuels */}
            <div className="flex-1 overflow-y-auto">
                {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center">
                        <Bell className="w-8 h-8 mx-auto text-white/20" />
                        <p className="mt-2 text-sm text-white/40">Aucune notification</p>
                        <p className="text-xs text-white/20">Les notifications apparaîtront ici</p>
                    </div>
                ) : (
                    <div className="divide-y divide-white/5">
                        {notifications.map((notif) => {
                            const Icon = getIcon(notif.type)
                            const colorClass = getColor(notif.type, notif.priority)

                            return (
                                <div
                                    key={notif.id}
                                    className={cn(
                                        'group relative px-4 py-3 transition-all hover:bg-white/5 cursor-pointer',
                                        !notif.read && 'bg-white/[0.03] border-l-2 border-l-[#F13544]'
                                    )}
                                >
                                    <div className="flex gap-3">
                                        {/* Icône avec indicateur */}
                                        <div className={cn('mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl transition-colors', colorClass)}>
                                            <Icon className="w-4 h-4" />
                                        </div>

                                        {/* Contenu */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <p className={cn(
                                                    'text-xs font-semibold leading-snug',
                                                    !notif.read ? 'text-white' : 'text-white/60'
                                                )}>
                                                    {notif.title}
                                                </p>
                                                {!notif.read && (
                                                    <span className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#F13544]" />
                                                )}
                                            </div>
                                            
                                            <p className="text-[11px] leading-snug text-white/40 line-clamp-2">
                                                {notif.body}
                                            </p>
                                            
                                            <div className="mt-1.5 flex items-center justify-between">
                                                <p className="text-[10px] text-white/25">
                                                    {formatTime(notif.createdAt)}
                                                </p>
                                                <div className="flex items-center gap-1 transition-opacity opacity-0 group-hover:opacity-100">
                                                    {!notif.read && (
                                                        <button
                                                            onClick={(e) => handleMarkAsRead(notif.id, e)}
                                                            className="p-1 transition-colors rounded-lg text-white/25 hover:text-white hover:bg-white/5"
                                                            title="Marquer comme lu"
                                                        >
                                                            <CheckCircle className="w-3 h-3" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={(e) => handleDelete(notif.id, e)}
                                                        className="p-1 transition-colors rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10"
                                                        title="Supprimer"
                                                    >
                                                        <X className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>

                                            {notif.link && (
                                                <Link
                                                    href={notif.link}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="mt-1.5 inline-block text-xs font-medium text-[#F13544] hover:text-[#F13544]/80 transition-colors"
                                                >
                                                    Voir plus →
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>

            {/* Footer avec chargement */}
            {hasMore && notifications.length > 0 && (
                <div className="border-t border-white/10 px-4 py-2.5 flex-shrink-0 bg-white/5">
                    <button
                        onClick={loadMore}
                        className="block w-full text-xs font-semibold text-center transition-colors text-white/40 hover:text-white/60"
                    >
                        Charger plus...
                    </button>
                </div>
            )}

            <div className="border-t border-white/10 px-4 py-2.5 flex-shrink-0 bg-white/5">
                <Link
                    href="/notifications"
                    onClick={onClose}
                    className="block text-center text-xs font-semibold text-[#F13544] hover:text-[#F13544]/80 transition-colors"
                >
                    Voir toutes les notifications →
                </Link>
            </div>
        </div>
    )
}

// ── Composant Profile Dropdown Professionnel ─────────────────────────────────
function ProfileDropdown({
    user,
    role,
    groups,
    onLogout,
    onClose,
}: {
    user: any
    role: string
    groups: any[]
    onLogout: () => void
    onClose: () => void
}) {
    return (
        <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-white/10 bg-[#010B40] shadow-2xl shadow-black/40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
            {/* En-tête avec avatar */}
            <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-4">
                <UserAvatar 
                    user={user} 
                    size="md" 
                    showStatus 
                    status={user?.onlineStatus || 'offline'}
                    className="border-2 border-white/20"
                />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold leading-tight text-white truncate">
                        {user?.firstName} {user?.lastName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/40 truncate">{user?.email}</p>
                    <div className="mt-1.5">
                        <RoleBadge role={role} />
                    </div>
                </div>
            </div>

            {/* Menus par groupe */}
            {groups && groups.map((group, gi) => (
                <div key={gi} className={cn('py-1.5', gi > 0 && 'border-t border-white/[0.07]')}>
                    <p className="px-4 pb-1 pt-1 text-[9px] font-bold uppercase tracking-[0.15em] text-white/25">
                        {group.group}
                    </p>
                    {group.items && group.items.map((item: any) => {
                        const Icon = item.icon
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={onClose}
                                className="group flex items-center gap-3 px-4 py-2 transition-all hover:bg-white/[0.06]"
                            >
                                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.06] transition-colors group-hover:bg-[#F13544]/15">
                                    <Icon className="h-3.5 w-3.5 text-white/50 transition-colors group-hover:text-[#F13544]" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[13px] font-medium leading-tight text-white/80 group-hover:text-white transition-colors">
                                        {item.label}
                                    </p>
                                    <p className="text-[10px] text-white/30 leading-tight">{item.desc}</p>
                                </div>
                            </Link>
                        )
                    })}
                </div>
            ))}

            {/* Déconnexion */}
            <div className="p-2 border-t border-white/10">
                <button
                    onClick={onLogout}
                    className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-red-500/10"
                >
                    <div className="flex items-center justify-center flex-shrink-0 transition-colors rounded-lg h-7 w-7 bg-red-500/10 group-hover:bg-red-500/20">
                        <LogOut className="h-3.5 w-3.5 text-red-400 group-hover:text-red-300 transition-colors" />
                    </div>
                    <span className="text-[13px] font-semibold text-red-400 group-hover:text-red-300 transition-colors">
                        Déconnexion
                    </span>
                </button>
            </div>
        </div>
    )
}

// ── Composant Principal Navbar ─────────────────────────────────────────────────
export function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
    const [isNotifOpen, setIsNotifOpen] = useState(false)
    const pathname = usePathname()
    const profileRef = useRef<HTMLDivElement>(null)
    const notifRef = useRef<HTMLDivElement>(null)
    const { user, isAuthenticated, logout, isLoading } = useAuth()
    const { isConnected } = useSocket()
    
    const { unreadCount } = useNotifications()

    const role = user?.role || 'visitor'
    const profileGroups = menuByRole[role] || menuByRole.contributor || []

    // Scroll effect
    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 50)
        window.addEventListener('scroll', onScroll)
        return () => window.removeEventListener('scroll', onScroll)
    }, [])

    // Close on route change
    useEffect(() => {
        setIsMobileOpen(false)
        setIsUserMenuOpen(false)
        setIsNotifOpen(false)
    }, [pathname])

    // Click outside
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
                setIsUserMenuOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setIsNotifOpen(false)
            }
        }
        document.addEventListener('mousedown', handler)
        return () => document.removeEventListener('mousedown', handler)
    }, [])

    // Loader
    if (isLoading) {
        return (
            <nav className="fixed top-0 z-50 w-full bg-[#010B40] py-4">
                <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <div className="w-32 rounded-lg h-9 animate-pulse bg-white/10" />
                        <div className="w-24 rounded-lg h-9 animate-pulse bg-white/10" />
                    </div>
                </div>
            </nav>
        )
    }

    return (
        <>
            <nav
                className={cn(
                    'fixed top-0 z-50 w-full font-ubuntu transition-all duration-500',
                    isScrolled
                        ? 'bg-[#010B40] py-2.5 shadow-2xl shadow-black/30 border-b border-white/[0.08]'
                        : 'bg-[#010B40]/95 backdrop-blur-xl py-4'
                )}
            >
                <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between gap-6">

                        {/* ── Logo ───────────────────────────────────────── */}
                        <Link href="/" className="flex items-center flex-shrink-0 gap-3 group">
                            <div className="relative h-9 w-9">
                                <div className="absolute inset-0 rounded-full bg-[#F13544]/30 blur-md opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                                <Image
                                    src="/images/logo.svg"
                                    alt="Youth Computing"
                                    fill
                                    className="relative z-10 object-contain"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.style.display = 'none';
                                    }}
                                />
                            </div>
                            <span className="text-[17px] font-extrabold tracking-tight text-white">
                                Youth <span className="text-[#F13544]">Computing</span>
                            </span>
                            {isAuthenticated && (
                                <span className={`ml-2 h-2 w-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-red-400'} transition-colors`} title={isConnected ? 'Connecté en temps réel' : 'Déconnecté'} />
                            )}
                        </Link>

                        {/* ── Desktop nav links ──────────────────────────── */}
                        <div className="items-center hidden lg:flex">
                            {navLinks.map((link) => {
                                const isActive = pathname === link.href
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={cn(
                                            'relative mx-0.5 rounded-lg px-3.5 py-2 text-[13px] font-medium transition-all duration-200',
                                            isActive
                                                ? 'text-white bg-white/10'
                                                : 'text-white/65 hover:text-white hover:bg-white/[0.08]'
                                        )}
                                    >
                                        {link.label}
                                        {isActive && (
                                            <span className="absolute bottom-1 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-[#F13544]" />
                                        )}
                                    </Link>
                                )
                            })}
                        </div>

                        {/* ── Auth zone ──────────────────────────────────── */}
                        <div className="items-center hidden gap-2 lg:flex">
                            {isAuthenticated && user ? (
                                <>
                                    {/* ─ Cloche notifs ─ */}
                                    <div className="relative" ref={notifRef}>
                                        <button
                                            onClick={() => {
                                                setIsNotifOpen(!isNotifOpen)
                                                setIsUserMenuOpen(false)
                                            }}
                                            className={cn(
                                                'relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200',
                                                isNotifOpen
                                                    ? 'border-[#F13544]/50 bg-[#F13544]/10 text-[#F13544]'
                                                    : 'border-white/10 bg-white/[0.06] text-white/60 hover:border-white/20 hover:bg-white/10 hover:text-white'
                                            )}
                                            aria-label="Notifications"
                                        >
                                            <Bell className="w-4 h-4" />
                                            {unreadCount > 0 && (
                                                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F13544] text-[9px] font-bold text-white shadow-md shadow-[#F13544]/40 animate-pulse">
                                                    {unreadCount > 9 ? '9+' : unreadCount}
                                                </span>
                                            )}
                                        </button>

                                        {isNotifOpen && (
                                            <NotificationPanel onClose={() => setIsNotifOpen(false)} />
                                        )}
                                    </div>

                                    {/* ─ Séparateur ─ */}
                                    <div className="w-px h-7 bg-white/10" />

                                    {/* ─ Profile button ─ */}
                                    <div className="relative" ref={profileRef}>
                                        <button
                                            onClick={() => {
                                                setIsUserMenuOpen(!isUserMenuOpen)
                                                setIsNotifOpen(false)
                                            }}
                                            className={cn(
                                                'flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 transition-all duration-200',
                                                isUserMenuOpen
                                                    ? 'border-[#F13544]/40 bg-[#F13544]/10'
                                                    : 'border-white/10 bg-white/[0.06] hover:border-white/20 hover:bg-white/10'
                                            )}
                                        >
                                            <UserAvatar 
                                                user={user} 
                                                size="sm" 
                                                showStatus 
                                                status={user?.onlineStatus || 'offline'}
                                                className="border-2 border-white/20"
                                            />

                                            <div className="text-left">
                                                <p className="text-[13px] font-semibold leading-tight text-white">
                                                    {user?.firstName} {user?.lastName}
                                                </p>
                                                <RoleBadge role={role} />
                                            </div>

                                            <ChevronDown
                                                className={cn(
                                                    'h-3.5 w-3.5 flex-shrink-0 text-white/40 transition-transform duration-300',
                                                    isUserMenuOpen && 'rotate-180'
                                                )}
                                            />
                                        </button>

                                        {isUserMenuOpen && (
                                            <ProfileDropdown
                                                user={user}
                                                role={role}
                                                groups={profileGroups}
                                                onLogout={() => { logout(); setIsUserMenuOpen(false) }}
                                                onClose={() => setIsUserMenuOpen(false)}
                                            />
                                        )}
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center gap-2.5">
                                    <Link href="/auth/login">
                                        <Button
                                            variant="ghost"
                                            className="h-9 rounded-xl border border-white/15 px-4 text-[13px] font-semibold text-white/75 hover:border-white/25 hover:bg-white/10 hover:text-white"
                                        >
                                            Connexion
                                        </Button>
                                    </Link>
                                    <Link href="/auth/register">
                                        <Button className="h-9 rounded-xl bg-[#F13544] px-5 text-[13px] font-bold text-white shadow-lg shadow-[#F13544]/25 transition-all hover:bg-[#F13544]/90 hover:shadow-[#F13544]/40">
                                            Inscription
                                        </Button>
                                    </Link>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => setIsMobileOpen(!isMobileOpen)}
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] transition-all hover:bg-white/10 lg:hidden"
                            aria-label="Menu"
                        >
                            {isMobileOpen
                                ? <X className="w-5 h-5 text-white" />
                                : <Menu className="w-5 h-5 text-white" />}
                        </button>
                    </div>
                </div>
            </nav>

            {/* ── Mobile Menu ── */}
            {isMobileOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                        onClick={() => setIsMobileOpen(false)}
                    />

                    <div className="fixed inset-y-0 right-0 z-50 flex w-full flex-col bg-[#010B40] shadow-2xl sm:w-[340px] lg:hidden">
                        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/10">
                            <span className="text-[17px] font-extrabold text-white">
                                Youth <span className="text-[#F13544]">Computing</span>
                            </span>
                            <button
                                onClick={() => setIsMobileOpen(false)}
                                className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15"
                            >
                                <X className="w-4 h-4 text-white" />
                            </button>
                        </div>

                        {isAuthenticated && user && (
                            <div className="mx-4 mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5">
                                <UserAvatar 
                                    user={user} 
                                    size="md" 
                                    showStatus 
                                    status={user?.onlineStatus || 'offline'}
                                    className="border-2 border-white/20"
                                />
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-white truncate">
                                        {user?.firstName} {user?.lastName}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-white/40 truncate">{user?.email}</p>
                                    <div className="mt-1.5">
                                        <RoleBadge role={role} />
                                    </div>
                                </div>
                                {unreadCount > 0 && (
                                    <div className="flex-shrink-0">
                                        <Link
                                            href="/notifications"
                                            onClick={() => setIsMobileOpen(false)}
                                            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06]"
                                        >
                                            <Bell className="w-4 h-4 text-white/60" />
                                            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F13544] text-[9px] font-bold text-white">
                                                {unreadCount}
                                            </span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-0.5">
                            <p className="px-3 pb-1 pt-2 text-[9px] font-bold uppercase tracking-[0.15em] text-white/25">
                                Navigation
                            </p>
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsMobileOpen(false)}
                                    className={cn(
                                        'block rounded-xl px-4 py-2.5 text-[13px] font-medium transition-all',
                                        pathname === link.href
                                            ? 'bg-white/12 text-white'
                                            : 'text-white/65 hover:bg-white/[0.07] hover:text-white'
                                    )}
                                >
                                    {link.label}
                                </Link>
                            ))}

                            {isAuthenticated && user && profileGroups && profileGroups.map((group, gi) => (
                                <div key={gi}>
                                    <p className="px-3 pb-1 pt-3 text-[9px] font-bold uppercase tracking-[0.15em] text-white/25">
                                        {group.group}
                                    </p>
                                    {group.items && group.items.map((item: any) => {
                                        const Icon = item.icon
                                        return (
                                            <Link
                                                key={item.href}
                                                href={item.href}
                                                onClick={() => setIsMobileOpen(false)}
                                                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-white/[0.07]"
                                            >
                                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.06] transition-colors group-hover:bg-[#F13544]/15">
                                                    <Icon className="h-3.5 w-3.5 text-white/50 transition-colors group-hover:text-[#F13544]" />
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-medium text-white/80 group-hover:text-white transition-colors">
                                                        {item.label}
                                                    </p>
                                                    <p className="text-[10px] text-white/30">{item.desc}</p>
                                                </div>
                                            </Link>
                                        )
                                    })}
                                </div>
                            ))}
                        </div>

                        <div className="px-4 py-4 space-y-2 border-t border-white/10">
                            {isAuthenticated ? (
                                <button
                                    onClick={() => { logout(); setIsMobileOpen(false) }}
                                    className="group flex w-full items-center justify-center gap-2.5 rounded-xl border border-red-400/25 py-3 text-[13px] font-semibold text-red-400 transition-all hover:bg-red-500/10 hover:border-red-400/40"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Déconnexion
                                </button>
                            ) : (
                                <>
                                    <Link href="/auth/login" onClick={() => setIsMobileOpen(false)}>
                                        <Button className="w-full rounded-xl border border-white/15 bg-white/[0.06] text-[13px] font-semibold text-white hover:bg-white/10">
                                            Connexion
                                        </Button>
                                    </Link>
                                    <Link href="/auth/register" onClick={() => setIsMobileOpen(false)}>
                                        <Button className="w-full rounded-xl bg-[#F13544] text-[13px] font-bold text-white shadow-lg shadow-[#F13544]/25 hover:bg-[#F13544]/90">
                                            Inscription
                                        </Button>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </>
            )}
        </>
    )
}