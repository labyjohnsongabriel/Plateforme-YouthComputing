// app/dashboard/notifications/page.tsx
'use client'

import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Bell, CheckCircle, AlertCircle, Info, Clock,
    X, Trash2, Check, ChevronDown, ChevronUp,
    MessageSquare, Award, Users, TrendingUp,
    Shield, BookOpen, Filter, Search, Calendar,
    Mail, Eye, EyeOff, RefreshCw, Loader2,
    Star, Zap, Target, Heart, Gift, Crown,
    Sparkles, Activity, Send, Settings
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { useNotifications } from '@/hooks/useNotifications'
import { toast } from 'react-hot-toast'

// ─── CONSTANTES ──────────────────────────────────────────────────────────────

const ICON_MAP: Record<string, any> = {
    users: Users,
    alert: AlertCircle,
    trending: TrendingUp,
    check: CheckCircle,
    award: Award,
    message: MessageSquare,
    info: Info,
    clock: Clock,
    admin: Shield,
    formation: BookOpen,
    project: TrendingUp,
    payment: CheckCircle,
    system: Info,
    badge: Award,
    star: Star,
    heart: Heart,
    gift: Gift,
    crown: Crown,
    sparkles: Sparkles,
    activity: Activity,
    target: Target,
    zap: Zap,
}

const NOTIFICATION_TYPES = [
    { value: 'all', label: 'Tous', icon: Bell },
    { value: 'admin', label: 'Admin', icon: Shield },
    { value: 'formation', label: 'Formations', icon: BookOpen },
    { value: 'project', label: 'Projets', icon: TrendingUp },
    { value: 'payment', label: 'Paiements', icon: CheckCircle },
    { value: 'system', label: 'Système', icon: Info },
    { value: 'message', label: 'Messages', icon: MessageSquare },
    { value: 'badge', label: 'Badges', icon: Award },
]

const PRIORITY_FILTERS = [
    { value: 'all', label: 'Toutes' },
    { value: 'high', label: 'Haute' },
    { value: 'normal', label: 'Normale' },
    { value: 'low', label: 'Basse' },
]

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

function NotificationItem({ notification, onMarkAsRead, onDelete, onToggleExpand, isExpanded }: any) {
    const Icon = ICON_MAP[notification.type] || Bell
    const priorityInfo = getPriorityLabel(notification.priority)
    const isHighPriority = notification.priority === 'high' || notification.priority === 'urgent'

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
                'relative rounded-xl border p-4 transition-all group',
                notification.read
                    ? 'border-white/5 bg-white/[0.03]'
                    : 'border-[#F13544]/20 bg-[#F13544]/5',
                isHighPriority && !notification.read && 'border-red-500/30 bg-red-500/5'
            )}
        >
            <div className="flex items-start gap-4">
                {/* Icône */}
                <div className="relative flex-shrink-0">
                    <div className={cn(
                        'p-2 rounded-lg transition-colors',
                        notification.read ? 'bg-white/5' : 'bg-[#F13544]/10'
                    )}>
                        <Icon className={cn(
                            'h-5 w-5',
                            notification.read ? 'text-white/30' : 'text-[#F13544]'
                        )} />
                    </div>
                    {isHighPriority && !notification.read && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    )}
                </div>

                {/* Contenu */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className={cn(
                                    'text-sm font-semibold',
                                    notification.read ? 'text-white/60' : 'text-white'
                                )}>
                                    {notification.title}
                                </p>
                                <span className={cn(
                                    'px-1.5 py-0.5 rounded-full text-[9px] font-medium',
                                    priorityInfo.color
                                )}>
                                    {priorityInfo.label}
                                </span>
                                {notification.type && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-white/5 text-white/30 text-[9px] font-medium capitalize">
                                        {notification.type}
                                    </span>
                                )}
                            </div>
                            <p className={cn(
                                'text-sm mt-0.5',
                                notification.read ? 'text-white/40' : 'text-white/70',
                                isExpanded ? '' : 'line-clamp-2'
                            )}>
                                {notification.body}
                            </p>
                        </div>
                        {!notification.read && (
                            <span className="flex-shrink-0 w-2 h-2 rounded-full bg-[#F13544] mt-1" />
                        )}
                    </div>

                    {/* Métadonnées */}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-white/30">
                        <span>{formatDate(notification.createdAt)}</span>
                        {notification.from && (
                            <span>
                                De: {notification.from.firstName} {notification.from.lastName}
                            </span>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 mt-3 transition-opacity opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                        {notification.link && (
                            <Link
                                href={notification.link}
                                className="text-xs font-medium text-[#F13544] hover:text-[#F13544]/80 transition-colors px-2 py-1"
                            >
                                Voir plus →
                            </Link>
                        )}
                        {!notification.read && (
                            <button
                                onClick={() => onMarkAsRead(notification.id)}
                                className="px-2 py-1 text-xs transition-colors rounded text-white/40 hover:text-white hover:bg-white/5"
                            >
                                <Eye className="inline w-3 h-3 mr-1" />
                                Marquer comme lu
                            </button>
                        )}
                        <button
                            onClick={() => onDelete(notification.id)}
                            className="px-2 py-1 text-xs transition-colors rounded text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
                        >
                            <Trash2 className="inline w-3 h-3 mr-1" />
                            Supprimer
                        </button>
                        <button
                            onClick={() => onToggleExpand(notification.id)}
                            className="px-2 py-1 text-xs transition-colors rounded text-white/30 hover:text-white/60 hover:bg-white/5"
                        >
                            {isExpanded ? 'Voir moins' : 'Voir plus'}
                        </button>
                    </div>

                    {/* Contenu étendu */}
                    {isExpanded && (
                        <div className="p-3 mt-3 border rounded-lg bg-white/5 border-white/5">
                            <p className="text-sm whitespace-pre-wrap text-white/60">
                                {notification.body}
                            </p>
                            {notification.metadata && (
                                <div className="mt-2 text-xs text-white/30">
                                    <pre className="whitespace-pre-wrap">
                                        {JSON.stringify(notification.metadata, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    )
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function getPriorityLabel(priority: string) {
    const labels: Record<string, { label: string; color: string }> = {
        high: { label: 'Haute', color: 'text-red-400 bg-red-500/20' },
        normal: { label: 'Normale', color: 'text-blue-400 bg-blue-500/20' },
        low: { label: 'Basse', color: 'text-gray-400 bg-gray-500/20' },
        urgent: { label: 'Urgente', color: 'text-red-500 bg-red-500/30 animate-pulse' },
    }
    return labels[priority] || { label: 'Normale', color: 'text-gray-400 bg-gray-500/20' }
}

function formatDate(date: string) {
    const d = new Date(date)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    if (d >= today) {
        return `Aujourd'hui à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
    } else if (d >= yesterday) {
        return `Hier à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`
    } else {
        return d.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function NotificationsPage() {
    const { user, isAuthenticated } = useAuth()
    const {
        notifications,
        unreadCount,
        isLoading,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        refresh,
        loadMore,
        hasMore,
        total
    } = useNotifications(20)

    const [expandedId, setExpandedId] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [typeFilter, setTypeFilter] = useState('all')
    const [priorityFilter, setPriorityFilter] = useState('all')
    const [showFilters, setShowFilters] = useState(false)

    // Filtrer les notifications
    const filteredNotifications = useMemo(() => {
        return notifications.filter(notif => {
            if (searchTerm && !notif.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
                !notif.body.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false
            }
            if (typeFilter !== 'all' && notif.type !== typeFilter) {
                return false
            }
            if (priorityFilter !== 'all' && notif.priority !== priorityFilter) {
                return false
            }
            return true
        })
    }, [notifications, searchTerm, typeFilter, priorityFilter])

    // Redirection si non authentifié
    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Bell className="w-12 h-12 mx-auto mb-4 text-white/20" />
                    <h2 className="text-xl font-bold text-white">Connectez-vous</h2>
                    <p className="mt-2 text-white/40">Vous devez être connecté pour voir vos notifications</p>
                    <Link href="/auth/login" className="mt-4 inline-block px-6 py-2 bg-[#F13544] text-white rounded-lg">
                        Se connecter
                    </Link>
                </div>
            </div>
        )
    }

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="h-12 w-12 text-[#F13544] animate-spin" />
                <p className="text-white/40">Chargement des notifications...</p>
            </div>
        )
    }

    const filteredCount = filteredNotifications.length

    return (
        <div className="max-w-4xl p-4 mx-auto space-y-6">
            {/* Header avec statistiques */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-white">Notifications</h1>
                        {unreadCount > 0 && (
                            <Badge variant="destructive" className="px-2.5 py-0.5">
                                {unreadCount} non lue{unreadCount > 1 ? 's' : ''}
                            </Badge>
                        )}
                    </div>
                    <p className="mt-1 text-sm text-white/40">
                        {total} notification{total > 1 ? 's' : ''} au total
                        {filteredCount !== total && ` • ${filteredCount} filtrée${filteredCount > 1 ? 's' : ''}`}
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    {unreadCount > 0 && (
                        <Button
                            onClick={markAllAsRead}
                            variant="outline"
                            size="sm"
                            className="border-[#F13544]/30 text-[#F13544] hover:bg-[#F13544]/10"
                        >
                            <Check className="w-4 h-4 mr-2" />
                            Tout marquer comme lu
                        </Button>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={refresh}
                        className="text-white/40 hover:text-white"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-white/40 hover:text-white">
                                <Settings className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48 bg-[#010B40] border-white/10">
                            <DropdownMenuItem className="text-white/60 hover:text-white hover:bg-white/5">
                                <Bell className="w-4 h-4 mr-2" />
                                Gérer les préférences
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-400/60 hover:text-red-400 hover:bg-red-500/10">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer toutes
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Barre de recherche et filtres */}
            <div className="space-y-3">
                <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute w-4 h-4 -translate-y-1/2 left-3 top-1/2 text-white/30" />
                        <Input
                            type="text"
                            placeholder="Rechercher une notification..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-[#F13544]"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm('')}
                                className="absolute -translate-y-1/2 right-3 top-1/2 text-white/30 hover:text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            'border-white/10 text-white/60 hover:text-white',
                            showFilters && 'border-[#F13544]/50 bg-[#F13544]/10 text-[#F13544]'
                        )}
                    >
                        <Filter className="w-4 h-4 mr-2" />
                        Filtres
                        {(typeFilter !== 'all' || priorityFilter !== 'all') && (
                            <Badge variant="destructive" className="ml-1 px-1.5 py-0 text-[10px]">
                                {[typeFilter !== 'all', priorityFilter !== 'all'].filter(Boolean).length}
                            </Badge>
                        )}
                    </Button>
                </div>

                {/* Panneau de filtres */}
                {showFilters && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="p-4 space-y-3 border rounded-xl border-white/10 bg-white/5 overflow-hidden"
                    >
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5 block">
                                    Type
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                    {NOTIFICATION_TYPES.map((type) => {
                                        const Icon = type.icon
                                        return (
                                            <button
                                                key={type.value}
                                                onClick={() => setTypeFilter(type.value)}
                                                className={cn(
                                                    'px-3 py-1 rounded-full text-xs font-medium transition-colors flex items-center gap-1',
                                                    typeFilter === type.value
                                                        ? 'bg-[#F13544] text-white'
                                                        : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                                                )}
                                            >
                                                <Icon className="w-3 h-3" />
                                                {type.label}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-white/40 uppercase tracking-wider mb-1.5 block">
                                    Priorité
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                    {PRIORITY_FILTERS.map((priority) => (
                                        <button
                                            key={priority.value}
                                            onClick={() => setPriorityFilter(priority.value)}
                                            className={cn(
                                                'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                                                priorityFilter === priority.value
                                                    ? 'bg-[#F13544] text-white'
                                                    : 'bg-white/5 text-white/40 hover:bg-white/10 hover:text-white'
                                            )}
                                        >
                                            {priority.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={() => {
                                    setTypeFilter('all')
                                    setPriorityFilter('all')
                                }}
                                className="text-xs transition-colors text-white/30 hover:text-white/60"
                            >
                                Réinitialiser les filtres
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Liste des notifications */}
            <AnimatePresence mode="wait">
                {filteredNotifications.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="py-16 text-center border bg-white/5 rounded-2xl border-white/10"
                    >
                        <Bell className="w-16 h-16 mx-auto mb-4 text-white/10" />
                        <h3 className="text-lg font-medium text-white/60">
                            {notifications.length === 0 ? 'Aucune notification' : 'Aucune notification ne correspond aux filtres'}
                        </h3>
                        <p className="mt-1 text-sm text-white/30">
                            {notifications.length === 0
                                ? 'Vous n\'avez pas encore de notifications'
                                : 'Essayez de modifier vos filtres de recherche'}
                        </p>
                        {notifications.length > 0 && filteredNotifications.length === 0 && (
                            <button
                                onClick={() => {
                                    setSearchTerm('')
                                    setTypeFilter('all')
                                    setPriorityFilter('all')
                                }}
                                className="mt-4 text-sm text-[#F13544] hover:underline"
                            >
                                Réinitialiser les filtres
                            </button>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="space-y-3"
                    >
                        {filteredNotifications.map((notification) => {
                            const isExpanded = expandedId === notification.id
                            return (
                                <NotificationItem
                                    key={notification.id}
                                    notification={notification}
                                    onMarkAsRead={markAsRead}
                                    onDelete={deleteNotification}
                                    onToggleExpand={(id: string) => setExpandedId(isExpanded ? null : id)}
                                    isExpanded={isExpanded}
                                />
                            )
                        })}

                        {/* Charger plus */}
                        {hasMore && (
                            <button
                                onClick={loadMore}
                                className="w-full py-3 text-sm transition-colors border rounded-lg text-white/40 hover:text-white/60 border-white/10 hover:bg-white/5"
                            >
                                Charger plus de notifications
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}