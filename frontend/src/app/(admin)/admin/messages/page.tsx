// src/app/(admin)/admin/messages/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Search,
    Mail,
    CheckCircle,
    Clock,
    Trash2,
    Eye,
    Reply,
    Filter,
    X,
    Loader2,
    RefreshCw,
    Send,
    Flag,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Inbox,
    MessageSquare,
    Calendar,
    Tag,
    User,
    Phone,
    FileText,
    MoreVertical,
    Globe,
    Sparkles,
    TrendingUp,
    ArrowUpRight,
    Shield,
    Zap,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
    DialogFooter,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Separator } from '@/components/ui/separator'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'
import { messagesService } from '@/services/messages.service'
import type { ContactMessage, MessageStats, MessageFilters } from '@/types/message.types'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'

// ─── ICÔNE HANDSHAKE CUSTOM ────────────────────────────────────────────────────
function Handshake(props: React.SVGProps<SVGSVGElement>) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z" />
        </svg>
    )
}

// ─── CONSTANTES ────────────────────────────────────────────────────────────────
const CATEGORIES = [
    { value: 'general', label: 'Général', color: '#64748B', bg: 'bg-slate-100', icon: MessageSquare },
    { value: 'formation', label: 'Formation', color: '#2563EB', bg: 'bg-blue-50', icon: FileText },
    { value: 'partenariat', label: 'Partenariat', color: '#059669', bg: 'bg-emerald-50', icon: Handshake },
    { value: 'presse', label: 'Presse', color: '#D97706', bg: 'bg-amber-50', icon: Globe },
    { value: 'technique', label: 'Technique', color: '#DC2626', bg: 'bg-red-50', icon: AlertCircle },
    { value: 'autre', label: 'Autre', color: '#7C3AED', bg: 'bg-violet-50', icon: MoreVertical },
]

const PRIORITIES = [
    { value: 'low', label: 'Basse', color: '#059669', bg: 'bg-emerald-50', dot: 'bg-emerald-400' },
    { value: 'medium', label: 'Moyenne', color: '#D97706', bg: 'bg-amber-50', dot: 'bg-amber-400' },
    { value: 'high', label: 'Haute', color: '#DC2626', bg: 'bg-red-50', dot: 'bg-red-400' },
]

// ─── BADGE STATUT ──────────────────────────────────────────────────────────────
function StatusBadge({ isRead, isReplied }: { isRead: boolean; isReplied: boolean }) {
    if (isReplied) return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3" />
            Répondu
        </span>
    )
    if (isRead) return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">
            <Eye className="w-3 h-3" />
            Lu
        </span>
    )
    return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            Non lu
        </span>
    )
}

// ─── BADGE PRIORITÉ ────────────────────────────────────────────────────────────
function PriorityBadge({ priority }: { priority: string }) {
    const cfg = PRIORITIES.find(p => p.value === priority) ?? PRIORITIES[1]
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg}`} style={{ color: cfg.color }}>
            <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
            {cfg.label}
        </span>
    )
}

// ─── BADGE CATÉGORIE ───────────────────────────────────────────────────────────
function CategoryBadge({ category }: { category: string }) {
    const cfg = CATEGORIES.find(c => c.value === category) ?? CATEGORIES[0]
    const Icon = cfg.icon
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${cfg.bg}`} style={{ color: cfg.color }}>
            <Icon className="w-3 h-3" />
            {cfg.label}
        </span>
    )
}

// ─── STAT CARD ─────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, gradient, accent, onClick, subtitle }: {
    label: string
    value: number
    icon: React.ReactNode
    gradient: string
    accent: string
    onClick?: () => void
    subtitle?: string
}) {
    return (
        <div
            onClick={onClick}
            className={`relative overflow-hidden rounded-2xl p-5 cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group ${gradient}`}
        >
            <div className="absolute w-24 h-24 transition-opacity duration-300 rounded-full -right-4 -top-4 opacity-10 group-hover:opacity-20" style={{ backgroundColor: accent }} />
            <div className="absolute rounded-full -right-1 -bottom-2 h-14 w-14 opacity-5" style={{ backgroundColor: accent }} />

            <div className="relative flex items-start justify-between">
                <div>
                    <p className="mb-1 text-xs font-semibold tracking-widest uppercase text-white/60">{label}</p>
                    <p className="text-3xl font-black leading-none text-white">{value}</p>
                    {subtitle && <p className="text-xs text-white/50 mt-1.5">{subtitle}</p>}
                </div>
                <div className="rounded-xl p-2.5 bg-white/10 backdrop-blur-sm text-white group-hover:bg-white/20 transition-colors duration-200">
                    {icon}
                </div>
            </div>

            {onClick && (
                <div className="flex items-center gap-1 mt-4 text-xs font-medium transition-colors duration-200 text-white/60 group-hover:text-white/90">
                    <ArrowUpRight className="w-3 h-3" />
                    Voir les messages
                </div>
            )}
        </div>
    )
}

// ─── DIALOG DÉTAIL MESSAGE ─────────────────────────────────────────────────────
function MessageDetailDialog({ message, onClose, onReply, onRefresh }: {
    message: ContactMessage | null
    onClose: () => void
    onReply: (replyMessage: string) => Promise<void>
    onRefresh: () => void
}) {
    const [replyText, setReplyText] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [activeTab, setActiveTab] = useState<'details' | 'reply'>('details')
    const [isMarkingRead, setIsMarkingRead] = useState(false)

    useEffect(() => {
        if (!message) {
            setReplyText('')
            setActiveTab('details')
        }
    }, [message])

    if (!message) return null

    const handleMarkAsRead = async () => {
        setIsMarkingRead(true)
        try {
            await messagesService.markAsRead(message._id)
            toast.success('Message marqué comme lu')
            onRefresh()
        } catch {
            toast.error('Erreur lors du marquage')
        } finally {
            setIsMarkingRead(false)
        }
    }

    const handleSendReply = async () => {
        if (!replyText.trim()) { toast.error('Veuillez saisir une réponse'); return }
        setIsSending(true)
        try {
            await onReply(replyText)
            setReplyText('')
            setActiveTab('details')
        } finally {
            setIsSending(false)
        }
    }

    return (
        <Dialog open={!!message} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl max-h-[92vh] overflow-hidden flex flex-col p-0 rounded-2xl border-0 shadow-2xl">
                {/* Header */}
                <div className="relative overflow-hidden px-7 pt-7 pb-6 bg-gradient-to-br from-[#010B40] via-[#0D1B6E] to-[#1a0a2e]">
                    <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#F13544]/10" />
                    <div className="absolute bottom-0 w-16 h-16 rounded-full right-10 bg-white/5" />

                    <div className="relative">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="h-10 w-10 rounded-xl bg-[#F13544]/20 flex items-center justify-center border border-[#F13544]/30">
                                    <Mail className="h-5 w-5 text-[#F13544]" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-widest uppercase text-white/40">Message reçu</p>
                                    <p className="text-lg font-bold leading-tight text-white">{message.name}</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <span className="text-xs text-white/40 flex items-center gap-1.5">
                                <Calendar className="w-3 h-3" />
                                {formatDate(message.createdAt)}
                            </span>
                            <span className="text-xs text-white/40 flex items-center gap-1.5">
                                <Mail className="w-3 h-3" />
                                {message.email}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="pt-5 bg-white px-7">
                    <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
                        {[
                            { key: 'details', icon: Eye, label: 'Détails' },
                            { key: 'reply', icon: Reply, label: 'Répondre', disabled: message.isReplied },
                        ].map(tab => (
                            <button
                                key={tab.key}
                                disabled={tab.disabled}
                                onClick={() => setActiveTab(tab.key as any)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed ${activeTab === tab.key
                                        ? 'bg-white text-[#010B40] shadow-sm'
                                        : 'text-slate-500 hover:text-slate-700'
                                    }`}
                            >
                                <tab.icon className="h-3.5 w-3.5" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 py-5 space-y-5 overflow-y-auto bg-white px-7">
                    {activeTab === 'details' && (
                        <>
                            <div className="flex flex-wrap gap-2">
                                <CategoryBadge category={message.category} />
                                <PriorityBadge priority={message.priority} />
                                <StatusBadge isRead={message.isRead} isReplied={message.isReplied} />
                            </div>

                            <div className="p-4 border rounded-xl border-slate-100 bg-slate-50/70">
                                <p className="flex items-center gap-2 mb-3 text-xs font-bold tracking-widest uppercase text-slate-400">
                                    <User className="h-3.5 w-3.5" />
                                    Expéditeur
                                </p>
                                <div className="grid grid-cols-2 text-sm gap-x-6 gap-y-3">
                                    <div>
                                        <p className="text-xs text-slate-400 mb-0.5">Nom complet</p>
                                        <p className="font-semibold text-slate-800">{message.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400 mb-0.5">Adresse email</p>
                                        <a href={`mailto:${message.email}`} className="font-semibold text-[#F13544] hover:underline">{message.email}</a>
                                    </div>
                                    {message.phone && (
                                        <div>
                                            <p className="text-xs text-slate-400 mb-0.5">Téléphone</p>
                                            <a href={`tel:${message.phone}`} className="font-semibold text-slate-800 flex items-center gap-1.5">
                                                <Phone className="w-3 h-3 text-slate-400" />{message.phone}
                                            </a>
                                        </div>
                                    )}
                                    {message.ipAddress && (
                                        <div>
                                            <p className="text-xs text-slate-400 mb-0.5">Adresse IP</p>
                                            <p className="px-2 py-1 font-mono text-xs rounded-md bg-slate-200 text-slate-600 w-fit">{message.ipAddress}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <p className="flex items-center gap-2 mb-2 text-xs font-bold tracking-widest uppercase text-slate-400">
                                    <Tag className="h-3.5 w-3.5" />
                                    Sujet
                                </p>
                                <p className="px-4 py-3 text-base font-semibold border text-slate-800 bg-slate-50 border-slate-100 rounded-xl">{message.subject}</p>
                            </div>

                            <div>
                                <p className="flex items-center gap-2 mb-2 text-xs font-bold tracking-widest uppercase text-slate-400">
                                    <MessageSquare className="h-3.5 w-3.5" />
                                    Message
                                </p>
                                <div className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-4 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap min-h-[80px]">
                                    {message.message}
                                </div>
                            </div>

                            {message.isReplied && message.replyMessage && (
                                <div className="relative p-4 overflow-hidden border rounded-xl border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 rounded-l-xl" />
                                    <p className="flex items-center gap-2 pl-3 mb-2 text-xs font-bold tracking-widest uppercase text-emerald-600">
                                        <CheckCircle className="h-3.5 w-3.5" />
                                        Réponse envoyée · {formatDate(message.repliedAt)}
                                    </p>
                                    <p className="pl-3 text-sm whitespace-pre-wrap text-emerald-800">{message.replyMessage}</p>
                                </div>
                            )}
                        </>
                    )}

                    {activeTab === 'reply' && (
                        <div className="space-y-4">
                            <div className="flex items-start gap-3 px-4 py-3 border rounded-xl border-amber-200 bg-amber-50">
                                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-amber-700">
                                    Votre réponse sera transmise à <span className="font-semibold">{message.email}</span>
                                </p>
                            </div>
                            <div>
                                <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-slate-400">Votre réponse</label>
                                <Textarea
                                    rows={7}
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    placeholder="Rédigez votre réponse professionnelle ici..."
                                    className="resize-none border-slate-200 rounded-xl focus:ring-2 focus:ring-[#F13544]/20 focus:border-[#F13544] text-sm"
                                />
                                <div className="flex justify-between mt-1.5">
                                    <span className="text-xs text-slate-400">{replyText.length} caractères</span>
                                    <span className="text-xs text-slate-400">Max 1000</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 py-4 border-t px-7 bg-slate-50 border-slate-100">
                    <span className="font-mono text-xs text-slate-400">#{message._id.slice(-8).toUpperCase()}</span>
                    <div className="flex gap-2">
                        {!message.isRead && activeTab === 'details' && (
                            <Button variant="outline" size="sm" onClick={handleMarkAsRead} disabled={isMarkingRead} className="gap-2 text-sm rounded-lg border-slate-200">
                                {isMarkingRead ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle className="h-3.5 w-3.5" />}
                                Marquer comme lu
                            </Button>
                        )}
                        {activeTab === 'details' && !message.isReplied && (
                            <Button size="sm" onClick={() => setActiveTab('reply')} className="rounded-lg bg-gradient-to-r from-[#F13544] to-[#c0253a] text-white text-sm gap-2 hover:opacity-90">
                                <Reply className="h-3.5 w-3.5" />
                                Répondre
                            </Button>
                        )}
                        {activeTab === 'reply' && (
                            <>
                                <Button variant="outline" size="sm" onClick={() => setActiveTab('details')} className="text-sm rounded-lg border-slate-200">
                                    Annuler
                                </Button>
                                <Button size="sm" onClick={handleSendReply} disabled={isSending || !replyText.trim()} className="rounded-lg bg-gradient-to-r from-[#F13544] to-[#c0253a] text-white text-sm gap-2 hover:opacity-90">
                                    {isSending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                                    Envoyer
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ─── DIALOG FILTRES ────────────────────────────────────────────────────────────
function FiltersDialog({ filters, onApply, onReset }: {
    filters: MessageFilters
    onApply: (filters: MessageFilters) => void
    onReset: () => void
}) {
    const [localFilters, setLocalFilters] = useState<MessageFilters>(filters)
    const [isOpen, setIsOpen] = useState(false)

    const handleApply = () => {
        onApply(localFilters)
        setIsOpen(false)
        toast.success('Filtres appliqués')
    }

    const handleReset = () => {
        setLocalFilters({})
        onReset()
        setIsOpen(false)
        toast.success('Filtres réinitialisés')
    }

    const activeCount = Object.values(filters).filter(Boolean).length

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="relative gap-2 rounded-xl border-slate-200 hover:border-slate-300 text-slate-600">
                    <Filter className="w-4 h-4" />
                    Filtres
                    {activeCount > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-[#F13544] text-white text-[10px] font-bold flex items-center justify-center shadow-md">
                            {activeCount}
                        </span>
                    )}
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
                <div className="px-6 py-5 bg-gradient-to-r from-[#010B40] to-[#0D1B6E]">
                    <DialogTitle className="flex items-center gap-2 text-base font-bold text-white">
                        <Filter className="h-4 w-4 text-[#F13544]" />
                        Filtrer les messages
                    </DialogTitle>
                    <DialogDescription className="text-white/50 text-sm mt-0.5">
                        Affinez votre recherche
                    </DialogDescription>
                </div>
                <div className="px-6 py-5 space-y-5">
                    {[
                        {
                            label: 'Statut de lecture',
                            key: 'status',
                            options: [
                                { value: '', label: 'Tous les statuts' },
                                { value: 'unread', label: 'Non lus' },
                                { value: 'read', label: 'Lus' },
                                { value: 'replied', label: 'Répondus' },
                            ]
                        },
                        {
                            label: 'Catégorie',
                            key: 'category',
                            options: [
                                { value: '', label: 'Toutes les catégories' },
                                ...CATEGORIES.map(c => ({ value: c.value, label: c.label }))
                            ]
                        },
                        {
                            label: 'Niveau de priorité',
                            key: 'priority',
                            options: [
                                { value: '', label: 'Toutes les priorités' },
                                ...PRIORITIES.map(p => ({ value: p.value, label: p.label }))
                            ]
                        },
                    ].map(({ label, key, options }) => (
                        <div key={key}>
                            <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-slate-400">{label}</label>
                            <Select
                                value={(localFilters as any)[key] || ''}
                                onValueChange={(value) => setLocalFilters({ ...localFilters, [key]: value || undefined })}
                            >
                                <SelectTrigger className="text-sm rounded-xl border-slate-200">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    {options.map(o => (
                                        <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    ))}
                </div>
                <div className="flex gap-3 px-6 pb-6">
                    <Button variant="outline" onClick={handleReset} className="flex-1 rounded-xl border-slate-200">
                        Réinitialiser
                    </Button>
                    <Button onClick={handleApply} className="flex-1 rounded-xl bg-gradient-to-r from-[#F13544] to-[#c0253a] hover:opacity-90 text-white">
                        Appliquer
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function AdminMessagesPage() {
    const { user } = useAuth()
    const { isConnected } = useSocket()
    const [messages, setMessages] = useState<ContactMessage[]>([])
    const [stats, setStats] = useState<MessageStats | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })
    const [filters, setFilters] = useState<MessageFilters>({})

    const canReply = ['admin', 'super_admin', 'editor'].includes(user?.role || '')

    const loadMessages = useCallback(async () => {
        setIsLoading(true)
        try {
            const response = await messagesService.getMessages({
                page: pagination.page,
                limit: pagination.limit,
                search: searchTerm || undefined,
                ...filters
            })
            setMessages(response.data)
            setPagination(response.pagination)
        } catch (error) {
            toast.error('Erreur lors du chargement des messages')
        } finally {
            setIsLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, filters])

    const loadStats = useCallback(async () => {
        try {
            const statsData = await messagesService.getStats()
            setStats(statsData)
        } catch (error) {
            // Silencieux - les statistiques sont optionnelles
        }
    }, [])

    useEffect(() => {
        loadMessages()
        loadStats()
    }, [loadMessages, loadStats])

    // Écouter les événements WebSocket
    useEffect(() => {
        if (!isConnected) return

        const handleNewMessage = (event: CustomEvent) => {
            toast.success('📩 Nouveau message reçu')
            loadMessages()
            loadStats()
        }

        const handleMessageUpdated = (event: CustomEvent) => {
            loadMessages()
            loadStats()
        }

        window.addEventListener('new-message', handleNewMessage as EventListener)
        window.addEventListener('message-updated', handleMessageUpdated as EventListener)

        return () => {
            window.removeEventListener('new-message', handleNewMessage as EventListener)
            window.removeEventListener('message-updated', handleMessageUpdated as EventListener)
        }
    }, [isConnected, loadMessages, loadStats])

    const handleRefresh = async () => {
        setIsRefreshing(true)
        await Promise.all([loadMessages(), loadStats()])
        setIsRefreshing(false)
        toast.success('Messages actualisés')
    }

    const handleMarkAsRead = async (id: string) => {
        try {
            await messagesService.markAsRead(id)
            loadMessages()
            loadStats()
        } catch {
            toast.error('Erreur lors du marquage')
        }
    }

    const handleReply = async (id: string, replyMessage: string) => {
        try {
            await messagesService.replyToMessage(id, replyMessage)
            toast.success('Réponse envoyée avec succès ✓')
            setSelectedMessage(null)
            loadMessages()
            loadStats()
        } catch {
            toast.error("Erreur lors de l'envoi")
            throw new Error('Reply failed')
        }
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Confirmer la suppression de ce message ?')) return
        try {
            await messagesService.deleteMessage(id)
            toast.success('Message supprimé')
            loadMessages()
            loadStats()
        } catch {
            toast.error('Erreur lors de la suppression')
        }
    }

    const handleView = (message: ContactMessage) => {
        setSelectedMessage(message)
        if (!message.isRead) handleMarkAsRead(message._id)
    }

    const handleApplyFilters = (newFilters: MessageFilters) => {
        setFilters(newFilters)
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    const handleResetFilters = () => {
        setFilters({})
        setSearchTerm('')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    const hasActiveFilters = searchTerm || Object.keys(filters).length > 0

    return (
        <div className="min-h-screen p-6 space-y-6 bg-slate-50/50">

            {/* ── HEADER ── */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="h-8 w-1 rounded-full bg-gradient-to-b from-[#F13544] to-[#c0253a]" />
                        <h1 className="text-2xl font-black text-[#010B40] tracking-tight">Messages de contact</h1>
                        {isConnected && (
                            <span className="flex items-center gap-1.5 text-xs text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-full">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Live
                            </span>
                        )}
                    </div>
                    <p className="pl-3 text-sm text-slate-400">Centre de gestion des messages entrants</p>
                </div>
                <Button
                    variant="outline"
                    onClick={handleRefresh}
                    disabled={isRefreshing}
                    className="gap-2 font-medium shadow-sm rounded-xl border-slate-200 hover:border-slate-300 text-slate-600"
                >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Actualiser
                </Button>
            </div>

            {/* ── STAT CARDS ── */}
            {stats && (
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <StatCard
                        label="Total messages"
                        value={stats.total}
                        icon={<Inbox className="w-5 h-5" />}
                        gradient="bg-gradient-to-br from-[#010B40] via-[#0D1B6E] to-[#1a2580]"
                        accent="#4F6BFF"
                        onClick={handleResetFilters}
                        subtitle="Tous les messages"
                    />
                    <StatCard
                        label="Non lus"
                        value={stats.unread}
                        icon={<Clock className="w-5 h-5" />}
                        gradient="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600"
                        accent="#FCD34D"
                        onClick={() => handleApplyFilters({ status: 'unread' })}
                        subtitle="En attente de lecture"
                    />
                    <StatCard
                        label="Sans réponse"
                        value={stats.unreplied || 0}
                        icon={<MessageSquare className="w-5 h-5" />}
                        gradient="bg-gradient-to-br from-[#F13544] via-rose-600 to-red-700"
                        accent="#FDA4AF"
                        onClick={() => handleApplyFilters({ status: 'unreplied' })}
                        subtitle="Nécessitent une réponse"
                    />
                    <StatCard
                        label="Aujourd'hui"
                        value={stats.today || 0}
                        icon={<Sparkles className="w-5 h-5" />}
                        gradient="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700"
                        accent="#C4B5FD"
                        subtitle="Messages reçus"
                    />
                </div>
            )}

            {/* ── BARRE RECHERCHE + FILTRES ── */}
            <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        placeholder="Rechercher par nom, email ou sujet..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-10 rounded-xl border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-[#F13544]/20 focus:border-[#F13544] transition-all duration-200"
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
                <FiltersDialog filters={filters} onApply={handleApplyFilters} onReset={handleResetFilters} />
                {hasActiveFilters && (
                    <Button variant="ghost" onClick={handleResetFilters} className="gap-1.5 rounded-xl text-slate-500 hover:text-[#F13544] hover:bg-red-50">
                        <X className="h-3.5 w-3.5" />
                        Effacer
                    </Button>
                )}
            </div>

            {/* ── TABLE ── */}
            <div className="overflow-hidden bg-white border shadow-sm rounded-2xl border-slate-200">
                {isLoading ? (
                    <div className="flex flex-col items-center justify-center gap-3 py-20">
                        <div className="h-10 w-10 rounded-full border-2 border-[#F13544]/30 border-t-[#F13544] animate-spin" />
                        <p className="text-sm text-slate-400">Chargement des messages…</p>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="py-20 text-center">
                        <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100">
                            <Mail className="w-8 h-8 text-slate-300" />
                        </div>
                        <p className="font-semibold text-slate-600">Aucun message trouvé</p>
                        <p className="mt-1 text-sm text-slate-400">Modifiez vos critères de recherche</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="border-b bg-slate-50/80 hover:bg-slate-50/80 border-slate-100">
                                    <TableHead className="py-4 pl-6 text-xs font-bold tracking-widest uppercase text-slate-400">Expéditeur</TableHead>
                                    <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Sujet</TableHead>
                                    <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Catégorie</TableHead>
                                    <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Date</TableHead>
                                    <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Statut</TableHead>
                                    <TableHead className="text-xs font-bold tracking-widest uppercase text-slate-400">Priorité</TableHead>
                                    <TableHead className="pr-6 text-xs font-bold tracking-widest text-center uppercase text-slate-400">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {messages.map((message) => (
                                    <TableRow
                                        key={message._id}
                                        className={`border-b border-slate-50 transition-colors duration-150 hover:bg-slate-50/70 ${!message.isRead ? 'bg-amber-50/30' : ''}`}
                                    >
                                        <TableCell className="py-4 pl-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-8 w-8 rounded-lg flex items-center justify-center text-xs font-bold text-white bg-gradient-to-br from-[#010B40] to-[#1a2580] flex-shrink-0">
                                                    {message.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold leading-tight text-slate-800">{message.name}</p>
                                                    <p className="text-xs leading-tight text-slate-400">{message.email}</p>
                                                </div>
                                                {!message.isRead && (
                                                    <span className="h-2 w-2 rounded-full bg-[#F13544] flex-shrink-0" />
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <p className="max-w-[220px] truncate text-sm text-slate-700 font-medium">{message.subject}</p>
                                        </TableCell>
                                        <TableCell>
                                            <CategoryBadge category={message.category} />
                                        </TableCell>
                                        <TableCell>
                                            <span className="text-xs font-medium text-slate-500 whitespace-nowrap">{formatDate(message.createdAt)}</span>
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge isRead={message.isRead} isReplied={message.isReplied} />
                                        </TableCell>
                                        <TableCell>
                                            <PriorityBadge priority={message.priority} />
                                        </TableCell>
                                        <TableCell className="pr-6">
                                            <div className="flex items-center justify-center gap-1">
                                                <button
                                                    onClick={() => handleView(message)}
                                                    title="Voir le message"
                                                    className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#010B40] hover:bg-slate-100 transition-all duration-150"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                {canReply && !message.isReplied && (
                                                    <button
                                                        onClick={() => handleView(message)}
                                                        title="Répondre"
                                                        className="flex items-center justify-center w-8 h-8 transition-all duration-150 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50"
                                                    >
                                                        <Reply className="w-4 h-4" />
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDelete(message._id)}
                                                    title="Supprimer"
                                                    className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#F13544] hover:bg-red-50 transition-all duration-150"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </div>

            {/* ── PAGINATION ── */}
            {pagination.pages > 1 && !isLoading && (
                <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <p className="text-sm text-slate-400">
                        <span className="font-semibold text-slate-600">{(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}</span>
                        {' '}sur{' '}
                        <span className="font-semibold text-slate-600">{pagination.total}</span>
                        {' '}messages
                    </p>
                    <div className="flex items-center gap-1.5">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                            disabled={pagination.page <= 1}
                            className="gap-1 text-sm font-medium rounded-xl border-slate-200"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            Précédent
                        </Button>
                        {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                            let pageNum: number
                            if (pagination.pages <= 5) pageNum = i + 1
                            else if (pagination.page <= 3) pageNum = i + 1
                            else if (pagination.page >= pagination.pages - 2) pageNum = pagination.pages - 4 + i
                            else pageNum = pagination.page - 2 + i
                            const isActive = pagination.page === pageNum
                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setPagination(p => ({ ...p, page: pageNum }))}
                                    className={`h-8 w-8 rounded-lg text-sm font-semibold transition-all duration-150 ${isActive
                                            ? 'bg-gradient-to-br from-[#F13544] to-[#c0253a] text-white shadow-md'
                                            : 'border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700'
                                        }`}
                                >
                                    {pageNum}
                                </button>
                            )
                        })}
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                            disabled={pagination.page >= pagination.pages}
                            className="gap-1 text-sm font-medium rounded-xl border-slate-200"
                        >
                            Suivant
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* ── DIALOG DÉTAIL ── */}
            <MessageDetailDialog
                message={selectedMessage}
                onClose={() => setSelectedMessage(null)}
                onReply={(reply) => handleReply(selectedMessage!._id, reply)}
                onRefresh={() => { loadMessages(); loadStats() }}
            />
        </div>
    )
}