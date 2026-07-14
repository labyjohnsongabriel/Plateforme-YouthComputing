// src/components/admin/AdminHeader.tsx
'use client'

import { Menu, Bell, Search, Settings, LogOut, User, ChevronDown, Shield, X, CheckCircle, AlertCircle, Info, Clock } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'
import { useNotifications } from '@/hooks/useNotifications'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import Image from 'next/image'
import Link from 'next/link'

// ✅ IMPORTER LE COMPOSANT UserAvatar
import { UserAvatar } from '@/components/ui/UserAvatar'

interface AdminHeaderProps {
    onMenuClick: () => void
}

// Configuration des rôles avec couleurs
const ROLE_CONFIG = {
    super_admin: { label: 'Super Admin', color: '#EF4444', bg: 'bg-red-500/10' },
    admin: { label: 'Administrateur', color: '#F59E0B', bg: 'bg-amber-500/10' },
    editor: { label: 'Éditeur', color: '#3B82F6', bg: 'bg-blue-500/10' },
    user: { label: 'Utilisateur', color: '#6B7280', bg: 'bg-gray-500/10' },
}

// Interface Notification
interface Notification {
    id: string
    title: string
    message: string
    type: 'info' | 'success' | 'warning' | 'error'
    read: boolean
    createdAt: Date
    link?: string
    from?: {
        firstName: string
        lastName: string
        email: string
        avatar?: string
    }
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
    const { user, logout, isLoading } = useAuth()
    const { isConnected } = useSocket()
    const { 
        notifications: wsNotifications, 
        unreadCount: wsUnreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification
    } = useNotifications()
    
    const router = useRouter()
    const pathname = usePathname()
    const [dropdownOpen, setDropdownOpen] = useState(false)
    const [searchOpen, setSearchOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [notificationsOpen, setNotificationsOpen] = useState(false)
    const [localNotifications, setLocalNotifications] = useState<Notification[]>([])
    
    const dropdownRef = useRef<HTMLDivElement>(null)
    const notificationsRef = useRef<HTMLDivElement>(null)
    const searchRef = useRef<HTMLDivElement>(null)

    // Convertir les notifications WebSocket en format local
    useEffect(() => {
        if (wsNotifications && wsNotifications.length > 0) {
            const formatted = wsNotifications.map(n => ({
                id: n.id,
                title: n.title,
                message: n.body,
                type: n.type as 'info' | 'success' | 'warning' | 'error' || 'info',
                read: n.read,
                createdAt: new Date(n.createdAt),
                link: n.link,
                from: n.from
            }))
            setLocalNotifications(formatted)
        }
    }, [wsNotifications])

    // Fermer les dropdowns au clic en dehors
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false)
            }
            if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
                setNotificationsOpen(false)
            }
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setSearchOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleLogout = async () => {
        try {
            await logout()
            toast.success('Déconnexion réussie')
            router.push('/auth/login')
        } catch (error) {
            console.error('Logout error:', error)
            toast.error('Erreur lors de la déconnexion')
        }
    }

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        if (searchQuery.trim()) {
            router.push(`/admin/recherche?q=${encodeURIComponent(searchQuery)}`)
            setSearchOpen(false)
            setSearchQuery('')
        }
    }

    const handleNotificationClick = async (notification: Notification) => {
        // Marquer comme lu via WebSocket
        if (!notification.read) {
            await markAsRead(notification.id)
        }
        
        // Mettre à jour localement
        setLocalNotifications(prev =>
            prev.map(n =>
                n.id === notification.id ? { ...n, read: true } : n
            )
        )
        
        // Rediriger si lien
        if (notification.link) {
            router.push(notification.link)
        }
        setNotificationsOpen(false)
    }

    const handleMarkAllAsRead = async () => {
        await markAllAsRead()
        setLocalNotifications(prev =>
            prev.map(n => ({ ...n, read: true }))
        )
        toast.success('Toutes les notifications marquées comme lues')
    }

    const getInitials = () => {
        if (!user) return 'U'
        const first = user.firstName?.charAt(0) ?? ''
        const last = user.lastName?.charAt(0) ?? ''
        return `${first}${last}`.toUpperCase() || 'U'
    }

    const getNotificationIcon = (type: string) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="w-3.5 h-3.5 text-green-400" />
            case 'warning':
                return <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
            case 'error':
                return <AlertCircle className="w-3.5 h-3.5 text-red-400" />
            default:
                return <Info className="w-3.5 h-3.5 text-blue-400" />
        }
    }

    const getNotificationColor = (type: string) => {
        switch (type) {
            case 'success':
                return 'border-l-green-500/50'
            case 'warning':
                return 'border-l-amber-500/50'
            case 'error':
                return 'border-l-red-500/50'
            default:
                return 'border-l-blue-500/50'
        }
    }

    const unreadCount = wsUnreadCount || localNotifications.filter(n => !n.read).length
    const userRole = user?.role as keyof typeof ROLE_CONFIG
    const roleConfig = ROLE_CONFIG[userRole] || ROLE_CONFIG.user

    // Si en chargement, afficher un placeholder
    if (isLoading) {
        return (
            <header className="fixed left-0 right-0 top-0 z-40 h-14 bg-[#0F1629] flex items-center justify-between px-5 border-b border-white/[0.06]">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-gradient-to-br from-[#F13544] to-[#ff6b6b]" />
                        <span className="font-display text-[15px] font-bold text-white tracking-tight">Nexus Admin</span>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-white/5 animate-pulse" />
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white/5 animate-pulse" />
                    <div className="w-24 h-8 rounded-lg bg-white/5 animate-pulse" />
                </div>
            </header>
        )
    }

    return (
        <header className="fixed left-0 right-0 top-0 z-40 h-14 bg-[#0F1629] flex items-center justify-between px-5 border-b border-white/[0.06] backdrop-blur-sm">
            {/* Left section */}
            <div className="flex items-center gap-4">
                {/* Logo */}
                <Link href="/admin/dashboard" className="flex items-center gap-2 group">
                    <div className="relative">
                        <div className="w-2 h-2 rounded-full bg-gradient-to-br from-[#F13544] to-[#ff6b6b] transition-all group-hover:scale-150" />
                        {isConnected && (
                            <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        )}
                    </div>
                    <span className="font-display text-[15px] font-bold text-white tracking-tight hidden sm:block">
                        Nexus Admin
                    </span>
                </Link>

                {/* Toggle sidebar button */}
                <button
                    onClick={onMenuClick}
                    className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 bg-white/[0.06] hover:bg-white/10 transition-all duration-200 hover:scale-105"
                    aria-label="Toggle sidebar"
                >
                    <Menu className="w-3.5 h-3.5 text-white/70" />
                </button>

                {/* Search bar - desktop */}
                <div className="hidden md:flex items-center gap-2 h-8 px-3 rounded-lg border border-white/10 bg-white/[0.07] w-64 hover:bg-white/[0.1] transition-colors focus-within:border-[#F13544]/50 focus-within:bg-white/[0.08]">
                    <Search className="flex-shrink-0 w-3 h-3 text-white/35" />
                    <input
                        type="text"
                        placeholder="Rechercher..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch(e)}
                        className="bg-transparent text-[12px] text-white/70 placeholder-white/30 outline-none w-full"
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="text-white/35 hover:text-white/60"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    )}
                </div>

                {/* Search button - mobile */}
                <button
                    onClick={() => setSearchOpen(true)}
                    className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 bg-white/[0.06] hover:bg-white/10 transition-colors"
                >
                    <Search className="w-3.5 h-3.5 text-white/60" />
                </button>
            </div>

            {/* Right section */}
            <div className="flex items-center gap-2">
                {/* Search modal for mobile */}
                {searchOpen && (
                    <div className="fixed inset-0 z-50 bg-[#0F1629]/95 backdrop-blur-md md:hidden">
                        <div className="p-4">
                            <div className="flex items-center gap-3 mb-4">
                                <button
                                    onClick={() => setSearchOpen(false)}
                                    className="flex items-center justify-center w-8 h-8 border rounded-lg border-white/10"
                                >
                                    <X className="w-4 h-4 text-white/60" />
                                </button>
                                <span className="font-medium text-white">Recherche</span>
                            </div>
                            <form onSubmit={handleSearch} className="flex items-center gap-2">
                                <div className="flex-1 flex items-center gap-2 h-10 px-3 rounded-lg border border-white/10 bg-white/[0.07]">
                                    <Search className="w-4 h-4 text-white/35" />
                                    <input
                                        type="text"
                                        placeholder="Rechercher..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        autoFocus
                                        className="flex-1 text-sm bg-transparent outline-none text-white/70 placeholder-white/30"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="px-4 h-10 rounded-lg bg-[#F13544] text-white text-sm font-medium"
                                >
                                    Go
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Notifications */}
                <div ref={notificationsRef} className="relative">
                    <button
                        onClick={() => setNotificationsOpen(!notificationsOpen)}
                        className="relative w-8 h-8 rounded-lg flex items-center justify-center border border-white/10 bg-white/[0.06] hover:bg-white/10 transition-colors"
                    >
                        <Bell className="w-3.5 h-3.5 text-white/60" />
                        {unreadCount > 0 && (
                            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#F13544] text-[8px] font-bold text-white flex items-center justify-center ring-[1.5px] ring-[#0F1629] animate-pulse">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notifications dropdown */}
                    {notificationsOpen && (
                        <div className="absolute right-0 top-10 w-80 max-h-[400px] overflow-y-auto bg-[#0F1629] border border-white/10 rounded-xl shadow-2xl z-50">
                            <div className="sticky top-0 bg-[#0F1629] px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-sm font-semibold text-white">Notifications</h3>
                                    {isConnected && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" title="Connecté en temps réel" />
                                    )}
                                </div>
                                {unreadCount > 0 && (
                                    <button
                                        onClick={handleMarkAllAsRead}
                                        className="text-[11px] text-[#F13544] hover:underline"
                                    >
                                        Tout marquer comme lu
                                    </button>
                                )}
                            </div>
                            <div className="divide-y divide-white/[0.06]">
                                {localNotifications.length === 0 ? (
                                    <div className="px-4 py-8 text-center">
                                        <Bell className="w-8 h-8 mx-auto mb-2 text-white/20" />
                                        <p className="text-xs text-white/40">Aucune notification</p>
                                    </div>
                                ) : (
                                    localNotifications.map((notification) => (
                                        <button
                                            key={notification.id}
                                            onClick={() => handleNotificationClick(notification)}
                                            className={`w-full px-4 py-3 text-left hover:bg-white/[0.05] transition-colors border-l-2 ${getNotificationColor(notification.type)} ${!notification.read ? 'bg-[#F13544]/[0.05]' : ''}`}
                                        >
                                            <div className="flex items-start gap-2.5">
                                                <div className="mt-0.5 flex-shrink-0">
                                                    {getNotificationIcon(notification.type)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-xs font-medium truncate text-white/90">
                                                            {notification.title}
                                                        </p>
                                                        {!notification.read && (
                                                            <div className="w-1.5 h-1.5 rounded-full bg-[#F13544] flex-shrink-0" />
                                                        )}
                                                    </div>
                                                    <p className="text-[11px] text-white/40 mt-0.5 line-clamp-2">
                                                        {notification.message}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <p className="text-[10px] text-white/25">
                                                            {new Date(notification.createdAt).toLocaleString('fr-FR', {
                                                                hour: '2-digit',
                                                                minute: '2-digit'
                                                            })}
                                                        </p>
                                                        {notification.from && (
                                                            <span className="text-[10px] text-white/20">
                                                                • {notification.from.firstName} {notification.from.lastName}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </button>
                                    ))
                                )}
                            </div>
                            {localNotifications.length > 5 && (
                                <div className="sticky bottom-0 bg-[#0F1629] px-4 py-2 border-t border-white/[0.06]">
                                    <Link
                                        href="/admin/notifications"
                                        onClick={() => setNotificationsOpen(false)}
                                        className="block text-center text-[11px] text-[#F13544] hover:underline"
                                    >
                                        Voir toutes les notifications →
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* User dropdown */}
                <div ref={dropdownRef} className="relative">
                    <button
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="flex items-center gap-2 h-8 pl-1 pr-3 rounded-full border border-white/10 bg-white/[0.06] hover:bg-white/10 transition-all duration-200 hover:scale-105"
                    >
                        {/* ✅ UTILISER UserAvatar POUR L'AVATAR DE L'UTILISATEUR */}
                        <UserAvatar 
                            user={user}
                            size="sm"
                            showStatus={isConnected}
                            status={isConnected ? 'online' : 'offline'}
                            className="border-2 border-white/20"
                        />
                        <span className="hidden md:block text-[12px] font-medium text-white/75">
                            {user?.firstName} {user?.lastName}
                        </span>
                        <ChevronDown className={`w-3 h-3 text-white/35 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Dropdown menu */}
                    {dropdownOpen && (
                        <div className="absolute right-0 top-10 w-64 bg-[#0F1629] border border-white/10 rounded-xl shadow-2xl py-1.5 z-50">
                            {/* User info */}
                            <div className="px-3 py-3 border-b border-white/[0.06]">
                                <div className="flex items-center gap-3">
                                    {/* ✅ AVATAR DANS LE DROPDOWN */}
                                    <UserAvatar 
                                        user={user}
                                        size="md"
                                        showStatus={isConnected}
                                        status={isConnected ? 'online' : 'offline'}
                                        className="border-2 border-white/20"
                                    />
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-white">{user?.firstName} {user?.lastName}</p>
                                        <p className="text-[11px] text-white/40 truncate">{user?.email}</p>
                                        <div className="mt-1 flex items-center gap-1.5">
                                            <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium ${roleConfig.bg}`} style={{ color: roleConfig.color }}>
                                                <Shield className="w-2.5 h-2.5" />
                                                {roleConfig.label}
                                            </span>
                                            {isConnected ? (
                                                <span className="text-[9px] text-emerald-400/60">● En ligne</span>
                                            ) : (
                                                <span className="text-[9px] text-red-400/60">● Hors ligne</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Menu items */}
                            <div className="py-1">
                                <Link
                                    href="/admin/profile"
                                    onClick={() => setDropdownOpen(false)}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-[12px] text-white/60 hover:text-white/90 hover:bg-white/[0.05] transition-colors"
                                >
                                    <User className="w-3.5 h-3.5" />
                                    Mon profil
                                </Link>
                                <Link
                                    href="/admin/parametres"
                                    onClick={() => setDropdownOpen(false)}
                                    className="flex items-center gap-2.5 w-full px-3 py-2 text-[12px] text-white/60 hover:text-white/90 hover:bg-white/[0.05] transition-colors"
                                >
                                    <Settings className="w-3.5 h-3.5" />
                                    Paramètres
                                </Link>
                            </div>

                            {/* Divider */}
                            <div className="border-t border-white/[0.06] my-1" />

                            {/* Logout */}
                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2.5 w-full px-3 py-2 text-[12px] text-[#F13544]/80 hover:text-[#F13544] hover:bg-[#F13544]/[0.07] transition-colors"
                            >
                                <LogOut className="w-3.5 h-3.5" />
                                Déconnexion
                            </button>

                            {/* Version info */}
                            <div className="px-3 py-2 border-t border-white/[0.06] mt-1 flex items-center justify-between">
                                <p className="text-[10px] text-white/25">Version 1.0.0</p>
                                <p className="text-[10px] text-white/20">
                                    {isConnected ? '🟢' : '🔴'} 
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}