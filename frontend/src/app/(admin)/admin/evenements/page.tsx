// src/app/(admin)/admin/evenements/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Plus, Edit, Trash2, Eye, Search, Filter, X, Loader2,
    RefreshCw, CheckCircle, XCircle, Star, TrendingUp,
    Calendar, Tag, Globe, EyeOff, Sparkles, Clock,
    MapPin, Users, DollarSign, ChevronLeft, ChevronRight,
    ArrowUpRight, Zap, Award, Rocket, Gift, Crown, Flame
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'
import { eventsService } from '@/services/events.service'
import type { Event, EventFilters } from '@/types/event.types'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'

// ─── TYPES ────────────────────────────────────────────────────────────────────
type DialogType = 'delete' | 'publish' | 'unpublish' | 'feature' | 'unfeature' | null

interface DialogState {
    type: DialogType
    eventId: string | null
    eventTitle: string
    extra?: boolean
}

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const EVENT_TYPES = [
    { value: 'formation', label: 'Formation', color: '#3B82F6', icon: BookOpen },
    { value: 'conference', label: 'Conférence', color: '#8B5CF6', icon: Users },
    { value: 'atelier', label: 'Atelier', color: '#10B981', icon: Hammer },
    { value: 'hackathon', label: 'Hackathon', color: '#EF4444', icon: Code },
    { value: 'meetup', label: 'Meetup', color: '#F59E0B', icon: Users },
    { value: 'y2c_activity', label: 'Activité Y2C', color: '#EC4899', icon: Heart },
    { value: 'autre', label: 'Autre', color: '#6B7280', icon: MoreHorizontal },
]

// Import manquant
import { BookOpen, Hammer, Code, Heart, MoreHorizontal } from 'lucide-react'

const LOCATION_TYPES = [
    { value: 'physique', label: '🏛️ Physique' },
    { value: 'en_ligne', label: '💻 En ligne' },
    { value: 'hybride', label: '🔄 Hybride' },
]

const DIALOG_CONFIG = {
    delete: {
        icon: <Trash2 className="w-6 h-6" />,
        iconBg: 'bg-red-500/10',
        iconColor: 'text-red-500',
        title: 'Supprimer l\'événement',
        message: (title: string) => `Vous êtes sur le point de supprimer définitivement "${title}". Cette action est irréversible.`,
        confirmLabel: 'Supprimer',
        confirmClass: 'bg-gradient-to-r from-red-500 to-rose-600 hover:shadow-lg hover:shadow-red-500/30',
        cancelLabel: 'Annuler',
    },
    publish: {
        icon: <Globe className="w-6 h-6" />,
        iconBg: 'bg-emerald-500/10',
        iconColor: 'text-emerald-500',
        title: 'Publier l\'événement',
        message: (title: string) => `"${title}" sera visible par tous les visiteurs.`,
        confirmLabel: 'Publier',
        confirmClass: 'bg-gradient-to-r from-emerald-500 to-green-600 hover:shadow-lg hover:shadow-emerald-500/30',
        cancelLabel: 'Annuler',
    },
    unpublish: {
        icon: <EyeOff className="w-6 h-6" />,
        iconBg: 'bg-amber-500/10',
        iconColor: 'text-amber-500',
        title: 'Dépublier l\'événement',
        message: (title: string) => `"${title}" ne sera plus visible publiquement.`,
        confirmLabel: 'Dépublier',
        confirmClass: 'bg-gradient-to-r from-amber-500 to-orange-600 hover:shadow-lg hover:shadow-amber-500/30',
        cancelLabel: 'Annuler',
    },
    feature: {
        icon: <Award className="w-6 h-6" />,
        iconBg: 'bg-yellow-500/10',
        iconColor: 'text-yellow-500',
        title: 'Mettre en avant',
        message: (title: string) => `"${title}" sera mis en avant sur la page d'accueil.`,
        confirmLabel: 'Mettre en avant',
        confirmClass: 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:shadow-lg hover:shadow-yellow-500/30',
        cancelLabel: 'Annuler',
    },
    unfeature: {
        icon: <Star className="w-6 h-6" />,
        iconBg: 'bg-gray-500/10',
        iconColor: 'text-gray-500',
        title: 'Retirer de la une',
        message: (title: string) => `"${title}" ne sera plus affiché en avant.`,
        confirmLabel: 'Retirer',
        confirmClass: 'bg-gradient-to-r from-gray-500 to-gray-600 hover:shadow-lg hover:shadow-gray-500/30',
        cancelLabel: 'Annuler',
    },
}

// ─── DIALOG DE CONFIRMATION ─────────────────────────────────────────────────
function ConfirmDialog({
    dialog,
    onConfirm,
    onCancel,
    isLoading,
}: {
    dialog: DialogState
    onConfirm: () => void
    onCancel: () => void
    isLoading: boolean
}) {
    if (!dialog.type) return null
    const cfg = DIALOG_CONFIG[dialog.type]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="relative w-full max-w-md"
            >
                <div className="relative overflow-hidden bg-white border border-gray-100 shadow-2xl rounded-2xl">
                    <div className={`h-1 w-full ${
                        dialog.type === 'delete' ? 'bg-red-500' :
                        dialog.type === 'publish' ? 'bg-emerald-500' :
                        dialog.type === 'unpublish' ? 'bg-amber-500' :
                        dialog.type === 'feature' ? 'bg-yellow-500' : 'bg-gray-500'
                    }`} />
                    <div className="p-6">
                        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${cfg.iconBg}`}>
                            <span className={cfg.iconColor}>{cfg.icon}</span>
                        </div>
                        <div className="text-center">
                            <h3 className="mb-2 text-lg font-bold text-gray-900">{cfg.title}</h3>
                            <p className="text-sm leading-relaxed text-gray-500">
                                {cfg.message(dialog.eventTitle)}
                            </p>
                        </div>
                        <div className="flex gap-3 mt-6">
                            <button
                                onClick={onCancel}
                                disabled={isLoading}
                                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                {cfg.cancelLabel}
                            </button>
                            <button
                                onClick={onConfirm}
                                disabled={isLoading}
                                className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-all duration-300 disabled:opacity-50 ${cfg.confirmClass}`}
                            >
                                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {cfg.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}

// ─── BADGES ──────────────────────────────────────────────────────────────────
function StatusBadge({ isPublished }: { isPublished: boolean }) {
    if (isPublished) {
        return (
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-50">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1.5" />
                Publié
            </Badge>
        )
    }
    return (
        <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-50">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 mr-1.5" />
            Brouillon
        </Badge>
    )
}

function EventTypeBadge({ type }: { type: string }) {
    const eventType = EVENT_TYPES.find(t => t.value === type)
    const color = eventType?.color || '#6B7280'
    const label = eventType?.label || type
    const Icon = eventType?.icon || Tag
    return (
        <Badge
            className="font-medium border-0"
            style={{ backgroundColor: `${color}15`, color }}
        >
            <Icon className="w-3 h-3 mr-1" />
            {label}
        </Badge>
    )
}

function LocationBadge({ type }: { type: string }) {
    const labels: Record<string, string> = {
        physique: '🏛️ Physique',
        en_ligne: '💻 En ligne',
        hybride: '🔄 Hybride',
    }
    return (
        <Badge variant="outline" className="text-gray-600 border-gray-200 bg-gray-50">
            {labels[type] || type}
        </Badge>
    )
}

// ─── STAT CARD ──────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color, sub, trend }: {
    label: string
    value: string | number
    icon: React.ReactNode
    color: string
    sub?: string
    trend?: { value: number; isPositive: boolean }
}) {
    return (
        <motion.div
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="relative p-5 overflow-hidden transition-all duration-300 bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-lg group"
        >
            <div className="absolute top-0 right-0 w-32 h-32 transition-opacity duration-500 translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-current to-transparent opacity-5 blur-2xl group-hover:opacity-10"
                style={{ color }} />
            <div className="relative flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium tracking-wider text-gray-400 uppercase">{label}</p>
                    <p className="mt-1.5 text-2xl font-black" style={{ color }}>{value}</p>
                    {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
                    {trend && (
                        <p className={`mt-1 text-xs font-medium flex items-center gap-1 ${trend.isPositive ? 'text-emerald-500' : 'text-red-500'}`}>
                            {trend.isPositive ? <TrendingUp className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3 rotate-45" />}
                            {trend.value}%
                        </p>
                    )}
                </div>
                <div className="rounded-xl p-2.5 transition-all duration-300 group-hover:scale-110"
                    style={{ backgroundColor: `${color}15` }}>
                    <span style={{ color }}>{icon}</span>
                </div>
            </div>
            <div className="absolute bottom-0 left-0 h-0.5 w-1/3 rounded-full transition-all duration-300 group-hover:w-1/2"
                style={{ backgroundColor: color }} />
        </motion.div>
    )
}

// ─── COMPOSANT DE RECHERCHE AVEC ANIMATION ──────────────────────────────────
function SearchBar({ value, onChange, onReset }: {
    value: string
    onChange: (val: string) => void
    onReset: () => void
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative flex-1 min-w-[220px]"
        >
            <div className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#F13544]">
                <Search className="w-4 h-4" />
            </div>
            <input
                type="text"
                placeholder="Rechercher un événement..."
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-10 text-sm text-gray-800 placeholder-gray-400 transition-all duration-200 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/20 hover:border-gray-300"
            />
            {value && (
                <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={onReset}
                    className="absolute text-gray-400 transition-colors -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
                >
                    <X className="h-3.5 w-3.5" />
                </motion.button>
            )}
        </motion.div>
    )
}

// ─── BOUTON D'ACTION RAPIDE ──────────────────────────────────────────────────
function ActionButton({ onClick, icon, label, color }: {
    onClick: () => void
    icon: React.ReactNode
    label: string
    color?: string
}) {
    return (
        <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClick}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 text-sm font-medium hover:border-[#F13544] hover:text-[#F13544] hover:shadow-md transition-all duration-300"
        >
            {icon}
            {label}
        </motion.button>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function AdminEvenementsPage() {
    const { user } = useAuth()
    const { isConnected } = useSocket()
    const [events, setEvents] = useState<Event[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isActionLoading, setIsActionLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [typeFilter, setTypeFilter] = useState<string>('all')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [showFilters, setShowFilters] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [dialog, setDialog] = useState<DialogState>({
        type: null, eventId: null, eventTitle: '', extra: false,
    })
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [editingEvent, setEditingEvent] = useState<Event | null>(null)
    const [formData, setFormData] = useState({
        title: '', description: '', eventType: '', startDatetime: '', endDatetime: '',
        locationType: 'physique', locationAddress: '', locationCity: '', onlineLink: '',
        maxAttendees: '', isPaid: false, price: '', isPublished: false, isFeatured: false, tags: '',
    })
    const [pagination, setPagination] = useState({
        page: 1, limit: 10, total: 0, pages: 0,
    })

    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')
    const canDelete = ['admin', 'super_admin'].includes(user?.role || '')

    const loadEvents = useCallback(async () => {
        setIsLoading(true)
        try {
            const filters: EventFilters = { page: pagination.page, limit: pagination.limit }
            if (searchTerm) filters.search = searchTerm
            if (typeFilter !== 'all') filters.eventType = typeFilter
            if (statusFilter !== 'all') filters.isPublished = statusFilter === 'published'

            const response = await eventsService.getEvents(filters)
            setEvents(response.data)
            setPagination(response.pagination)
        } catch (error) {
            console.error('Error loading events:', error)
            toast.error('Erreur lors du chargement')
        } finally {
            setIsLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, typeFilter, statusFilter])

    useEffect(() => { loadEvents() }, [loadEvents])

    // WebSocket events
    useEffect(() => {
        if (!isConnected) return

        const handleEventUpdate = (event: CustomEvent) => {
            toast.success(`🔄 ${event.detail.message || 'Événement mis à jour'}`)
            loadEvents()
        }

        const handleNewEvent = (event: CustomEvent) => {
            toast.success(`🎉 ${event.detail.message || 'Nouvel événement créé'}`)
            loadEvents()
        }

        window.addEventListener('event-updated', handleEventUpdate as EventListener)
        window.addEventListener('event-created', handleNewEvent as EventListener)

        return () => {
            window.removeEventListener('event-updated', handleEventUpdate as EventListener)
            window.removeEventListener('event-created', handleNewEvent as EventListener)
        }
    }, [isConnected, loadEvents])

    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadEvents()
        setTimeout(() => setIsRefreshing(false), 800)
        toast.success('Liste actualisée')
    }

    const openDialog = (type: DialogType, event: Event, extra?: boolean) => {
        setDialog({ type, eventId: event._id, eventTitle: event.title, extra })
    }

    const closeDialog = () => {
        setDialog({ type: null, eventId: null, eventTitle: '' })
    }

    const handleConfirm = async () => {
        if (!dialog.type || !dialog.eventId) return
        setIsActionLoading(true)
        try {
            switch (dialog.type) {
                case 'delete':
                    await eventsService.deleteEvent(dialog.eventId)
                    toast.success('Événement supprimé')
                    break
                case 'publish':
                    await eventsService.publishEvent(dialog.eventId)
                    toast.success('Événement publié')
                    break
                case 'unpublish':
                    await eventsService.unpublishEvent(dialog.eventId)
                    toast.success('Événement dépublié')
                    break
                case 'feature':
                    await eventsService.featureEvent(dialog.eventId)
                    toast.success('Événement mis en avant')
                    break
                case 'unfeature':
                    await eventsService.unfeatureEvent(dialog.eventId)
                    toast.success('Événement retiré de la une')
                    break
            }
            closeDialog()
            await loadEvents()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Une erreur est survenue')
        } finally {
            setIsActionLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsActionLoading(true)
        try {
            const eventData = {
                title: formData.title,
                description: formData.description,
                eventType: formData.eventType,
                startDatetime: formData.startDatetime,
                endDatetime: formData.endDatetime,
                location: {
                    type: formData.locationType,
                    address: formData.locationAddress,
                    city: formData.locationCity,
                    onlineLink: formData.onlineLink,
                },
                maxAttendees: parseInt(formData.maxAttendees) || undefined,
                isPaid: formData.isPaid,
                price: formData.isPaid ? { amount: parseInt(formData.price) || 0, currency: 'MGA' } : undefined,
                isPublished: formData.isPublished,
                isFeatured: formData.isFeatured,
                tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
            }

            if (editingEvent) {
                await eventsService.updateEvent(editingEvent._id, eventData)
                toast.success('Événement mis à jour')
            } else {
                await eventsService.createEvent(eventData)
                toast.success('Événement créé')
            }
            setIsFormOpen(false)
            resetForm()
            loadEvents()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Erreur lors de l\'enregistrement')
        } finally {
            setIsActionLoading(false)
        }
    }

    const resetForm = () => {
        setEditingEvent(null)
        setFormData({
            title: '', description: '', eventType: '', startDatetime: '', endDatetime: '',
            locationType: 'physique', locationAddress: '', locationCity: '', onlineLink: '',
            maxAttendees: '', isPaid: false, price: '', isPublished: false, isFeatured: false, tags: '',
        })
    }

    const handleEdit = (event: Event) => {
        setEditingEvent(event)
        setFormData({
            title: event.title,
            description: event.description,
            eventType: event.eventType,
            startDatetime: event.startDatetime?.slice(0, 16) || '',
            endDatetime: event.endDatetime?.slice(0, 16) || '',
            locationType: event.location?.type || 'physique',
            locationAddress: event.location?.address || '',
            locationCity: event.location?.city || '',
            onlineLink: event.location?.onlineLink || '',
            maxAttendees: event.maxAttendees?.toString() || '',
            isPaid: event.isPaid,
            price: event.price?.amount?.toString() || '',
            isPublished: event.isPublished,
            isFeatured: event.isFeatured,
            tags: event.tags?.join(', ') || '',
        })
        setIsFormOpen(true)
    }

    const handlePageChange = (p: number) => {
        if (p >= 1 && p <= pagination.pages)
            setPagination(prev => ({ ...prev, page: p }))
    }

    const handleResetFilters = () => {
        setSearchTerm('')
        setTypeFilter('all')
        setStatusFilter('all')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    const stats = {
        total: pagination.total,
        published: events.filter(e => e.isPublished).length,
        upcoming: events.filter(e => new Date(e.startDatetime) > new Date()).length,
        featured: events.filter(e => e.isFeatured).length,
    }

    return (
        <>
            <ConfirmDialog
                dialog={dialog}
                onConfirm={handleConfirm}
                onCancel={closeDialog}
                isLoading={isActionLoading}
            />

            <div className="min-h-screen bg-gradient-to-b from-[#F7F8FC] to-white p-6 space-y-6">

                {/* ─── HEADER ─── */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-3 mb-1">
                            <div className="h-8 w-1 rounded-full bg-gradient-to-b from-[#F13544] to-[#010B40]" />
                            <h1 className="text-2xl font-black text-[#010B40] tracking-tight flex items-center gap-2">
                                Gestion des Événements
                                {isConnected && (
                                    <span className="flex items-center gap-1.5 text-xs text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-full">
                                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        Live
                                    </span>
                                )}
                            </h1>
                        </div>
                        <p className="flex items-center gap-2 ml-3 text-sm text-gray-400">
                            <span>{pagination.total} événement{pagination.total !== 1 ? 's' : ''}</span>
                            <span className="w-1 h-1 bg-gray-300 rounded-full" />
                            <span>{stats.published} publiés</span>
                            <span className="w-1 h-1 bg-gray-300 rounded-full" />
                            <span>{stats.upcoming} à venir</span>
                        </p>
                    </motion.div>
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex gap-2"
                    >
                        <Button
                            variant="outline"
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="gap-2 border-gray-200 hover:border-[#F13544] hover:text-[#F13544] transition-all"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Actualiser
                        </Button>
                        {canEdit && (
                            <Button
                                onClick={() => setIsFormOpen(true)}
                                className="bg-gradient-to-r from-[#F13544] to-[#c0253a] hover:shadow-lg hover:shadow-[#F13544]/30 transition-all duration-300"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Nouvel événement
                            </Button>
                        )}
                    </motion.div>
                </div>

                {/* ─── STATS CARDS ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 gap-4 md:grid-cols-4"
                >
                    <StatCard
                        label="Total"
                        value={stats.total}
                        icon={<Calendar className="w-5 h-5" />}
                        color="#010B40"
                        sub="événements"
                    />
                    <StatCard
                        label="Publiés"
                        value={stats.published}
                        icon={<Globe className="w-5 h-5" />}
                        color="#10B981"
                        sub="en ligne"
                        trend={{ value: 12, isPositive: true }}
                    />
                    <StatCard
                        label="À venir"
                        value={stats.upcoming}
                        icon={<Rocket className="w-5 h-5" />}
                        color="#3B82F6"
                        sub="prochainement"
                    />
                    <StatCard
                        label="À la une"
                        value={stats.featured}
                        icon={<Crown className="w-5 h-5" />}
                        color="#F59E0B"
                        sub="mis en avant"
                    />
                </motion.div>

                {/* ─── FILTRES ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="p-4 transition-shadow bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md"
                >
                    <div className="flex flex-wrap gap-3">
                        <SearchBar
                            value={searchTerm}
                            onChange={setSearchTerm}
                            onReset={() => setSearchTerm('')}
                        />

                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                            className={`gap-2 transition-all ${showFilters ? 'border-[#F13544] bg-[#F13544]/5 text-[#F13544]' : 'border-gray-200'}`}
                        >
                            <Filter className="w-4 h-4" />
                            Filtres
                            {(typeFilter !== 'all' || statusFilter !== 'all') && (
                                <Badge className="bg-[#F13544] text-white px-1.5 py-0 h-5 min-w-5 flex items-center justify-center">
                                    {[typeFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length}
                                </Badge>
                            )}
                        </Button>

                        {(searchTerm || typeFilter !== 'all' || statusFilter !== 'all') && (
                            <Button variant="ghost" onClick={handleResetFilters} className="gap-2 text-gray-500 hover:text-[#F13544]">
                                <X className="h-3.5 w-3.5" />
                                Réinitialiser
                            </Button>
                        )}
                    </div>

                    <AnimatePresence>
                        {showFilters && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="flex flex-wrap gap-4 pt-4 mt-4 overflow-hidden border-t border-gray-100"
                            >
                                <div className="flex-1 min-w-[160px]">
                                    <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Type</label>
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 transition-all focus:border-[#F13544] focus:outline-none focus:ring-2 focus:ring-[#F13544]/20"
                                    >
                                        <option value="all">Tous les types</option>
                                        {EVENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                    </select>
                                </div>
                                <div className="flex-1 min-w-[160px]">
                                    <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Statut</label>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 transition-all focus:border-[#F13544] focus:outline-none focus:ring-2 focus:ring-[#F13544]/20"
                                    >
                                        <option value="all">Tous</option>
                                        <option value="published">Publiés</option>
                                        <option value="draft">Brouillons</option>
                                    </select>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* ─── TABLEAU ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="overflow-hidden transition-shadow bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md"
                >
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center gap-3 py-20">
                            <div className="relative w-12 h-12">
                                <div className="absolute inset-0 rounded-full border-2 border-[#F13544]/20" />
                                <div className="absolute inset-0 rounded-full border-2 border-t-[#F13544] animate-spin" />
                            </div>
                            <p className="text-sm text-gray-400">Chargement des événements...</p>
                        </div>
                    ) : events.length === 0 ? (
                        <div className="flex flex-col items-center justify-center gap-4 py-20">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F13544]/10 to-[#010B40]/10">
                                <Calendar className="h-8 w-8 text-[#F13544]" />
                            </div>
                            <div className="text-center">
                                <p className="font-semibold text-gray-700">Aucun événement trouvé</p>
                                <p className="mt-1 text-sm text-gray-400">
                                    {searchTerm || typeFilter !== 'all' || statusFilter !== 'all'
                                        ? 'Essayez de modifier vos filtres'
                                        : 'Commencez par créer votre premier événement'}
                                </p>
                            </div>
                            {canEdit && (
                                <Button
                                    onClick={() => setIsFormOpen(true)}
                                    variant="outline"
                                    className="mt-2 border-[#F13544] text-[#F13544] hover:bg-[#F13544]/10"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Créer un événement
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gradient-to-r from-gray-50 to-gray-100/50">
                                        <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Événement</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Type</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Date</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Lieu</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Participants</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Statut</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    <AnimatePresence>
                                        {events.map((event, index) => (
                                            <motion.tr
                                                key={event._id}
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="group hover:bg-[#F13544]/5 transition-colors duration-200"
                                            >
                                                <td className="px-5 py-4 w-[30%]">
                                                    <div className="flex items-start gap-3">
                                                        {event.isFeatured && (
                                                            <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 shadow-sm">
                                                                <Flame className="w-3 h-3 text-white" />
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-[#010B40] text-sm leading-tight line-clamp-2 group-hover:text-[#F13544] transition-colors">
                                                                {event.title}
                                                            </p>
                                                            {event.isFeatured && (
                                                                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">
                                                                    <Sparkles className="h-2.5 w-2.5" />
                                                                    À la une
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <EventTypeBadge type={event.eventType} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex flex-col gap-0.5">
                                                        <div className="flex items-center gap-1 text-xs font-medium text-gray-600">
                                                            <Calendar className="w-3 h-3 text-gray-400" />
                                                            {formatDate(event.startDatetime)}
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 pl-4">
                                                            {new Date(event.startDatetime).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <LocationBadge type={event.location?.type || 'physique'} />
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <div className="flex items-center justify-center gap-1.5">
                                                        <Users className="h-3.5 w-3.5 text-gray-400" />
                                                        <span className="text-sm font-semibold text-gray-700">
                                                            {event.currentAttendees || 0}/{event.maxAttendees || '∞'}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <StatusBadge isPublished={event.isPublished} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center justify-center gap-0.5">
                                                        <ActionButton
                                                            onClick={() => window.open(`/evenements/${event.slug}`, '_blank')}
                                                            icon={<Eye className="w-4 h-4" />}
                                                            label=""
                                                        />

                                                        {canEdit && (
                                                            <>
                                                                <ActionButton
                                                                    onClick={() => handleEdit(event)}
                                                                    icon={<Edit className="w-4 h-4" />}
                                                                    label=""
                                                                />

                                                                <ActionButton
                                                                    onClick={() => openDialog(event.isPublished ? 'unpublish' : 'publish', event)}
                                                                    icon={event.isPublished ? <EyeOff className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
                                                                    label=""
                                                                    color={event.isPublished ? '#F59E0B' : '#10B981'}
                                                                />

                                                                <ActionButton
                                                                    onClick={() => openDialog(event.isFeatured ? 'unfeature' : 'feature', event)}
                                                                    icon={<Star className={`h-4 w-4 ${event.isFeatured ? 'fill-yellow-500 text-yellow-500' : ''}`} />}
                                                                    label=""
                                                                />
                                                            </>
                                                        )}

                                                        {canDelete && (
                                                            <ActionButton
                                                                onClick={() => openDialog('delete', event)}
                                                                icon={<Trash2 className="w-4 h-4 text-red-500" />}
                                                                label=""
                                                                color="#EF4444"
                                                            />
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>

                {/* ─── PAGINATION ─── */}
                {pagination.pages > 1 && !isLoading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-between gap-4 p-4 bg-white border border-gray-100 shadow-sm sm:flex-row rounded-2xl"
                    >
                        <p className="text-sm text-gray-400">
                            Affichage <span className="font-semibold text-gray-700">
                                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}
                            </span> sur <span className="font-semibold text-gray-700">{pagination.total}</span> événements
                        </p>
                        <div className="flex items-center gap-1.5">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                                className="border-gray-200 hover:border-[#F13544] hover:text-[#F13544]"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>

                            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                let p: number
                                if (pagination.pages <= 5) p = i + 1
                                else if (pagination.page <= 3) p = i + 1
                                else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i
                                else p = pagination.page - 2 + i
                                const isActive = pagination.page === p
                                return (
                                    <Button
                                        key={p}
                                        variant={isActive ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => handlePageChange(p)}
                                        className={`min-w-[36px] ${isActive ? 'bg-[#F13544] hover:bg-[#F13544]/90 text-white shadow-md shadow-[#F13544]/25' : 'border-gray-200 hover:border-[#F13544] hover:text-[#F13544]'}`}
                                    >
                                        {p}
                                    </Button>
                                )
                            })}

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page >= pagination.pages}
                                className="border-gray-200 hover:border-[#F13544] hover:text-[#F13544]"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                    </motion.div>
                )}

                {/* ─── MODAL FORMULAIRE ─── */}
                <AnimatePresence>
                    {isFormOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                                onClick={() => setIsFormOpen(false)}
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl bg-white shadow-2xl flex flex-col"
                            >
                                <div className="h-1 w-full bg-gradient-to-r from-[#F13544] to-[#010B40]" />
                                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">
                                            {editingEvent ? 'Modifier l\'événement' : 'Créer un événement'}
                                        </h2>
                                        <p className="text-xs text-gray-400">
                                            {editingEvent ? 'Modifiez les informations' : 'Remplissez les informations ci-dessous'}
                                        </p>
                                    </div>
                                    <button onClick={() => setIsFormOpen(false)} className="p-1 transition-colors rounded-lg hover:bg-gray-100">
                                        <X className="w-5 h-5 text-gray-400" />
                                    </button>
                                </div>
                                <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4 overflow-y-auto">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="col-span-2">
                                            <Label className="text-sm font-semibold">Titre *</Label>
                                            <Input
                                                value={formData.title}
                                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                                placeholder="Ex: Hackathon Y2C 2024"
                                                required
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <Label className="text-sm font-semibold">Description *</Label>
                                            <Textarea
                                                rows={4}
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                placeholder="Description détaillée..."
                                                required
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20 resize-none"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Type *</Label>
                                            <Select value={formData.eventType} onValueChange={(v) => setFormData({ ...formData, eventType: v })}>
                                                <SelectTrigger className="mt-1 border-gray-200"><SelectValue placeholder="Sélectionner" /></SelectTrigger>
                                                <SelectContent>
                                                    {EVENT_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Places max</Label>
                                            <Input
                                                type="number"
                                                value={formData.maxAttendees}
                                                onChange={(e) => setFormData({ ...formData, maxAttendees: e.target.value })}
                                                placeholder="Illimité"
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Date début *</Label>
                                            <Input
                                                type="datetime-local"
                                                value={formData.startDatetime}
                                                onChange={(e) => setFormData({ ...formData, startDatetime: e.target.value })}
                                                required
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Date fin *</Label>
                                            <Input
                                                type="datetime-local"
                                                value={formData.endDatetime}
                                                onChange={(e) => setFormData({ ...formData, endDatetime: e.target.value })}
                                                required
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Type de lieu</Label>
                                            <Select value={formData.locationType} onValueChange={(v) => setFormData({ ...formData, locationType: v })}>
                                                <SelectTrigger className="mt-1 border-gray-200"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    {LOCATION_TYPES.map(l => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-sm font-semibold">Ville</Label>
                                            <Input
                                                value={formData.locationCity}
                                                onChange={(e) => setFormData({ ...formData, locationCity: e.target.value })}
                                                placeholder="Antananarivo"
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                            />
                                        </div>
                                        {formData.locationType !== 'en_ligne' && (
                                            <div className="col-span-2">
                                                <Label className="text-sm font-semibold">Adresse</Label>
                                                <Input
                                                    value={formData.locationAddress}
                                                    onChange={(e) => setFormData({ ...formData, locationAddress: e.target.value })}
                                                    placeholder="123 rue Example"
                                                    className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                                />
                                            </div>
                                        )}
                                        {formData.locationType !== 'physique' && (
                                            <div className="col-span-2">
                                                <Label className="text-sm font-semibold">Lien de réunion</Label>
                                                <Input
                                                    value={formData.onlineLink}
                                                    onChange={(e) => setFormData({ ...formData, onlineLink: e.target.value })}
                                                    placeholder="https://meet.google.com/..."
                                                    className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                                />
                                            </div>
                                        )}
                                        <div className="col-span-2">
                                            <Label className="text-sm font-semibold">Tags</Label>
                                            <Input
                                                value={formData.tags}
                                                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                                placeholder="séparés par des virgules"
                                                className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                            />
                                        </div>
                                        <div className="flex flex-col col-span-2 gap-3 p-4 border border-gray-100 bg-gray-50 rounded-xl">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label className="font-medium">Payant</Label>
                                                    <p className="text-xs text-gray-400">L'événement nécessite un paiement</p>
                                                </div>
                                                <Switch checked={formData.isPaid} onCheckedChange={(c) => setFormData({ ...formData, isPaid: c })} />
                                            </div>
                                            {formData.isPaid && (
                                                <div>
                                                    <Label>Prix (Ar)</Label>
                                                    <Input
                                                        type="number"
                                                        value={formData.price}
                                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                        placeholder="10000"
                                                        className="mt-1 border-gray-200 focus:border-[#F13544] focus:ring-[#F13544]/20"
                                                    />
                                                </div>
                                            )}
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label className="font-medium">Publié</Label>
                                                    <p className="text-xs text-gray-400">Visible par tous les visiteurs</p>
                                                </div>
                                                <Switch checked={formData.isPublished} onCheckedChange={(c) => setFormData({ ...formData, isPublished: c })} />
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <Label className="font-medium">À la une</Label>
                                                    <p className="text-xs text-gray-400">Mis en avant sur la page d'accueil</p>
                                                </div>
                                                <Switch checked={formData.isFeatured} onCheckedChange={(c) => setFormData({ ...formData, isFeatured: c })} />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                        <Button variant="outline" type="button" onClick={() => setIsFormOpen(false)} className="border-gray-200">
                                            Annuler
                                        </Button>
                                        <Button type="submit" className="bg-gradient-to-r from-[#F13544] to-[#c0253a] hover:shadow-lg hover:shadow-[#F13544]/30 transition-all duration-300" disabled={isActionLoading}>
                                            {isActionLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                            {editingEvent ? 'Mettre à jour' : 'Créer'}
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>
            </div>
        </>
    )
}