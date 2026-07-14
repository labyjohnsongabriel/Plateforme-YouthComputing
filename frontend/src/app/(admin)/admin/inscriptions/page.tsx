// src/app/(admin)/admin/inscriptions/page.tsx
'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Search, Users, CheckCircle, XCircle, Clock, Mail, Phone,
    Calendar, Bell, MoreVertical, Loader2, Download, Eye,
    Edit, Trash2, Send, UserCheck, UserX, Filter, RefreshCw,
    TrendingUp, AlertCircle, Printer, FileText, ChevronLeft,
    ChevronRight, Sparkles, Award, BarChart3, Shield, Star,
    CreditCard, DollarSign, Wallet, Smartphone, Banknote,
    Copy, GraduationCap, Check, X, MessageCircle, Zap
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import api from '@/services/http/api'

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const NAVY = '#010B40'
const RED = '#F13544'
const GRADIENT_PRIMARY = `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)`

// ─── CONFIGURATIONS ──────────────────────────────────────────────────────────
const statusConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
    en_attente: { label: 'En attente', color: 'text-amber-700', icon: Clock, bg: 'bg-amber-50 border-amber-200' },
    confirme: { label: 'Confirmé', color: 'text-emerald-700', icon: CheckCircle, bg: 'bg-emerald-50 border-emerald-200' },
    annule: { label: 'Annulé', color: 'text-red-700', icon: XCircle, bg: 'bg-red-50 border-red-200' },
    liste_attente: { label: 'Liste d\'attente', color: 'text-blue-700', icon: Users, bg: 'bg-blue-50 border-blue-200' },
    absent: { label: 'Absent', color: 'text-gray-700', icon: UserX, bg: 'bg-gray-50 border-gray-200' },
    complete: { label: 'Complété', color: 'text-purple-700', icon: UserCheck, bg: 'bg-purple-50 border-purple-200' },
}

const paymentStatusConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
    non_requis: { label: 'Non requis', color: 'text-gray-500', icon: Clock, bg: 'bg-gray-50 border-gray-200' },
    en_attente: { label: 'En attente', color: 'text-amber-600', icon: Clock, bg: 'bg-amber-50 border-amber-200' },
    paye: { label: 'Payé', color: 'text-emerald-600', icon: CheckCircle, bg: 'bg-emerald-50 border-emerald-200' },
    rembourse: { label: 'Remboursé', color: 'text-blue-600', icon: RefreshCw, bg: 'bg-blue-50 border-blue-200' },
    echoue: { label: 'Échoué', color: 'text-red-600', icon: XCircle, bg: 'bg-red-50 border-red-200' },
}

const PAYMENT_METHODS: Array<{ id: string; name: string; icon: any; color: string; description: string }> = [
    { id: 'orange_money', name: 'Orange Money', icon: Smartphone, color: '#FF6600', description: 'Paiement via Orange Money' },
    { id: 'mvola', name: 'MVola', icon: Wallet, color: '#00A859', description: 'Paiement via MVola' },
    { id: 'mobile_money', name: 'Mobile Money', icon: Smartphone, color: '#3498DB', description: 'Paiement Mobile Money' },
    { id: 'bank_transfer', name: 'Virement bancaire', icon: Banknote, color: '#9B59B6', description: 'Virement bancaire' },
    { id: 'card', name: 'Carte bancaire', icon: CreditCard, color: '#E67E22', description: 'Paiement par carte' },
    { id: 'cash', name: 'Espèces', icon: DollarSign, color: '#27AE60', description: 'Paiement en espèces' },
]

// ─── ANIMATIONS ──────────────────────────────────────────────────────────────
const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
}

const staggerContainer = {
    animate: {
        transition: { staggerChildren: 0.1 }
    }
}

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Registration {
    _id: string
    registrationNumber: string
    userName: string
    userEmail: string
    userPhone?: string
    motivation?: string
    status: 'en_attente' | 'confirme' | 'annule' | 'liste_attente' | 'absent' | 'complete'
    paymentStatus: 'non_requis' | 'en_attente' | 'paye' | 'rembourse' | 'echoue'
    paymentMethod?: string
    paymentAmount?: number
    paymentDate?: string
    paymentReference?: string
    session: {
        _id: string
        title: string
        startDate: string
        endDate: string
        price?: number
        location?: string
    }
    formation?: {
        _id: string
        title: string
        category?: string
        price?: number
    }
    createdAt: string
    attendedAt?: string
    notes?: string
}

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// StatsCard
function StatsCard({ title, value, icon: Icon, gradient, subtitle, delay = 0 }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            whileHover={{ y: -4 }}
        >
            <Card className="relative overflow-hidden border-0 bg-white shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br opacity-5" style={{ background: GRADIENT_PRIMARY }} />
                <CardContent className="p-6 relative">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">{title}</p>
                            <p className="text-3xl font-bold" style={{ color: NAVY }}>{value.toLocaleString()}</p>
                            {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
                        </div>
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                            <Icon className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <Progress value={65} className="h-1 mt-4 bg-gray-100" />
                </CardContent>
            </Card>
        </motion.div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function AdminRegistrationsPage() {
    const { toast } = useToast()
    const [registrations, setRegistrations] = useState<Registration[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedSession, setSelectedSession] = useState<string>('all')
    const [sessions, setSessions] = useState<Array<{ _id: string; title: string }>>([])
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
    const [emailDialogOpen, setEmailDialogOpen] = useState(false)
    const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
    const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null)
    const [actionLoading, setActionLoading] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })
    const [activeTab, setActiveTab] = useState('all')

    // ─── LOAD DATA ──────────────────────────────────────────────────────────
    const loadRegistrations = useCallback(async () => {
        setLoading(true)
        try {
            const statusFilter = activeTab !== 'all' ? activeTab : undefined
            const response = await api.get('/registrations', {
                params: {
                    page: pagination.page,
                    limit: pagination.limit,
                    status: statusFilter,
                    search: searchTerm || undefined,
                }
            })
            setRegistrations(response.data?.data || [])
            setPagination(response.data?.pagination || { page: 1, limit: 10, total: 0, pages: 0 })
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de charger les inscriptions', variant: 'destructive' })
        } finally {
            setLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, activeTab, toast])

    const loadSessions = useCallback(async () => {
        try {
            const response = await api.get('/sessions?limit=100')
            setSessions(response.data?.data || [])
        } catch (error) {
            console.error('Error loading sessions:', error)
        }
    }, [])

    useEffect(() => {
        loadRegistrations()
        loadSessions()
    }, [loadRegistrations, loadSessions])

    // ─── HANDLERS ──────────────────────────────────────────────────────────
    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadRegistrations()
        setTimeout(() => setIsRefreshing(false), 800)
        toast({ title: 'Succès', description: 'Liste actualisée' })
    }

    const handleUpdateStatus = async (id: string, status: string) => {
        setActionLoading(true)
        try {
            await api.put(`/registrations/${id}`, { status })
            toast({ title: 'Succès', description: 'Statut mis à jour' })
            loadRegistrations()
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de mettre à jour', variant: 'destructive' })
        } finally {
            setActionLoading(false)
        }
    }

    const handleConfirm = async (id: string) => {
        setActionLoading(true)
        try {
            await api.post(`/registrations/${id}/confirm`)
            toast({ title: 'Succès', description: 'Inscription confirmée' })
            loadRegistrations()
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de confirmer', variant: 'destructive' })
        } finally {
            setActionLoading(false)
        }
    }

    const handleCancel = async (id: string) => {
        setActionLoading(true)
        try {
            await api.post(`/registrations/${id}/cancel`)
            toast({ title: 'Succès', description: 'Inscription annulée' })
            loadRegistrations()
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || "Impossible d'annuler", variant: 'destructive' })
        } finally {
            setActionLoading(false)
        }
    }

    const handleDelete = async () => {
        if (!selectedRegistration) return
        setActionLoading(true)
        try {
            await api.delete(`/registrations/${selectedRegistration._id}`)
            toast({ title: 'Succès', description: 'Inscription supprimée' })
            loadRegistrations()
            setDeleteDialogOpen(false)
            setSelectedRegistration(null)
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de supprimer', variant: 'destructive' })
        } finally {
            setActionLoading(false)
        }
    }

    const handleSendEmail = async (id: string, emailData: { subject: string; message: string }) => {
        return await api.post(`/registrations/${id}/send-email`, emailData)
    }

    const handleSendReminder = async (id: string) => {
        setActionLoading(true)
        try {
            await api.post(`/registrations/${id}/reminder`)
            toast({ title: 'Succès', description: 'Rappel envoyé' })
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || "Impossible d'envoyer le rappel", variant: 'destructive' })
        } finally {
            setActionLoading(false)
        }
    }

    const handleProcessPayment = async (id: string, paymentData: any) => {
        setActionLoading(true)
        try {
            await api.post(`/registrations/${id}/payment`, paymentData)
            toast({ title: 'Succès', description: 'Paiement enregistré avec succès' })
            loadRegistrations()
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Erreur lors du paiement', variant: 'destructive' })
            throw error
        } finally {
            setActionLoading(false)
        }
    }

    const handleExport = async () => {
        try {
            const response = await api.get('/registrations/export', { responseType: 'blob' })
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `inscriptions_${Date.now()}.csv`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            toast({ title: 'Succès', description: 'Export lancé' })
        } catch (error: any) {
            toast({ title: 'Erreur', description: error.response?.data?.message || "Impossible d'exporter", variant: 'destructive' })
        }
    }

    const resetFilters = () => {
        setSearchTerm('')
        setSelectedSession('all')
        setActiveTab('all')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    // ─── STATS ─────────────────────────────────────────────────────────────
    const stats = {
        total: pagination.total,
        en_attente: registrations.filter(r => r.status === 'en_attente').length,
        confirme: registrations.filter(r => r.status === 'confirme').length,
        complete: registrations.filter(r => r.status === 'complete').length,
        annule: registrations.filter(r => r.status === 'annule').length,
        paye: registrations.filter(r => r.paymentStatus === 'paye').length,
        total_payments: registrations.reduce((sum, r) => sum + (r.paymentAmount || 0), 0),
    }

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (loading && registrations.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <Loader2 className="w-16 h-16 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des inscriptions...</p>
                </div>
            </div>
        )
    }

    return (
        <>
            {/* ─── DIALOGUES ──────────────────────────────────────────────── */}

            {/* Dialog Détails */}
            <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-[#F13544]/10 flex items-center justify-center">
                                <FileText className="w-5 h-5 text-[#F13544]" />
                            </div>
                            <DialogTitle className="text-xl">Détails de l'inscription</DialogTitle>
                        </div>
                        <DialogDescription>
                            Informations complètes sur l'inscription de {selectedRegistration?.userName}
                        </DialogDescription>
                    </DialogHeader>

                    {selectedRegistration && (
                        <div className="space-y-6 mt-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="p-3 bg-gray-50 rounded-lg">
                                    <Label className="text-xs text-gray-400 uppercase">N° inscription</Label>
                                    <p className="font-mono font-semibold text-[#010B40] mt-1">{selectedRegistration.registrationNumber}</p>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-lg">
                                    <Label className="text-xs text-gray-400 uppercase">Date d'inscription</Label>
                                    <p className="font-medium text-gray-700 mt-1">{new Date(selectedRegistration.createdAt).toLocaleString('fr-FR')}</p>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-[#010B40] mb-3 flex items-center gap-2">
                                    <Users className="w-4 h-4 text-[#F13544]" />
                                    Informations apprenant
                                </h3>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                        <Label className="text-xs text-gray-400">Nom complet</Label>
                                        <p className="font-medium text-gray-800">{selectedRegistration.userName}</p>
                                    </div>
                                    <div>
                                        <Label className="text-xs text-gray-400">Email</Label>
                                        <p className="font-medium text-gray-800">{selectedRegistration.userEmail}</p>
                                    </div>
                                    {selectedRegistration.userPhone && (
                                        <div>
                                            <Label className="text-xs text-gray-400">Téléphone</Label>
                                            <p className="font-medium text-gray-800">{selectedRegistration.userPhone}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-sm font-semibold text-[#010B40] mb-3 flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4 text-[#F13544]" />
                                    Formation
                                </h3>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <div>
                                        <Label className="text-xs text-gray-400">Formation</Label>
                                        <p className="font-medium text-gray-800">{selectedRegistration.formation?.title || 'Formation'}</p>
                                    </div>
                                    <div>
                                        <Label className="text-xs text-gray-400">Session</Label>
                                        <p className="font-medium text-gray-800">{selectedRegistration.session?.title}</p>
                                    </div>
                                    {selectedRegistration.session?.startDate && (
                                        <div>
                                            <Label className="text-xs text-gray-400">Dates</Label>
                                            <p className="text-gray-700">
                                                {new Date(selectedRegistration.session.startDate).toLocaleDateString('fr-FR')} - {new Date(selectedRegistration.session.endDate).toLocaleDateString('fr-FR')}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <div className="p-3 rounded-lg bg-gray-50">
                                    <Label className="text-xs text-gray-400 uppercase">Statut inscription</Label>
                                    <div className="flex items-center gap-2 mt-1">
                                        {(() => {
                                            const StatusIcon = statusConfig[selectedRegistration.status]?.icon
                                            return StatusIcon ? <StatusIcon className="w-4 h-4" /> : null
                                        })()}
                                        <span className={statusConfig[selectedRegistration.status]?.color || ""}>
                                            {statusConfig[selectedRegistration.status]?.label || "Non défini"}
                                        </span>
                                    </div>
                                </div>
                                <div className="p-3 rounded-lg bg-gray-50">
                                    <Label className="text-xs text-gray-400 uppercase">Statut paiement</Label>
                                    <div className="flex items-center gap-2 mt-1">
                                        {(() => {
                                            const PaymentIcon = paymentStatusConfig[selectedRegistration.paymentStatus]?.icon
                                            return PaymentIcon ? <PaymentIcon className="w-4 h-4" /> : null
                                        })()}
                                        <span className={paymentStatusConfig[selectedRegistration.paymentStatus]?.color || ""}>
                                            {paymentStatusConfig[selectedRegistration.paymentStatus]?.label || "Non défini"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {selectedRegistration.motivation && (
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase">Motivation</Label>
                                    <div className="mt-2 p-4 bg-gray-50 rounded-xl text-gray-600 text-sm leading-relaxed">
                                        "{selectedRegistration.motivation}"
                                    </div>
                                </div>
                            )}

                            {selectedRegistration.notes && (
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase">Notes internes</Label>
                                    <div className="mt-2 p-3 bg-amber-50 rounded-lg text-amber-800 text-sm">
                                        📝 {selectedRegistration.notes}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter className="mt-6">
                        <Button variant="outline" onClick={() => setDetailsDialogOpen(false)} className="rounded-xl">
                            Fermer
                        </Button>
                        {selectedRegistration && (
                            <Button
                                onClick={() => {
                                    setDetailsDialogOpen(false)
                                    setTimeout(() => {
                                        setSelectedRegistration(selectedRegistration)
                                        setEmailDialogOpen(true)
                                    }, 100)
                                }}
                                className="bg-[#F13544] hover:bg-[#F13544]/90 rounded-xl"
                            >
                                <Mail className="w-4 h-4 mr-2" />
                                Contacter l'apprenant
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog Email */}
            <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
                <DialogContent className="rounded-2xl max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            <div className="w-8 h-8 rounded-full bg-[#F13544]/10 flex items-center justify-center">
                                <Send className="w-4 h-4 text-[#F13544]" />
                            </div>
                            Envoyer un email
                        </DialogTitle>
                        <DialogDescription>
                            À: <span className="font-semibold text-[#010B40]">{selectedRegistration?.userEmail}</span>
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 mt-4">
                        <div>
                            <Label>Objet</Label>
                            <Input
                                placeholder="Objet de l'email"
                                className="mt-1 rounded-lg"
                            />
                        </div>
                        <div>
                            <Label>Message</Label>
                            <Textarea
                                placeholder="Votre message..."
                                rows={8}
                                className="mt-1 rounded-lg resize-none"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2 mt-6">
                        <Button variant="outline" onClick={() => setEmailDialogOpen(false)} className="rounded-xl">
                            Annuler
                        </Button>
                        <Button className="bg-[#F13544] hover:bg-[#F13544]/90 rounded-xl">
                            <Send className="w-4 h-4 mr-2" />
                            Envoyer l'email
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog Paiement */}
            <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                <DialogContent className="rounded-2xl max-w-lg">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                                <CreditCard className="w-5 h-5 text-emerald-600" />
                            </div>
                            <DialogTitle className="text-xl">Gestion du paiement</DialogTitle>
                        </div>
                        <DialogDescription>
                            {selectedRegistration?.userName} - {selectedRegistration?.formation?.title}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6">
                        <div className="p-4 bg-gradient-to-r from-[#010B40]/5 to-[#F13544]/5 rounded-xl">
                            <p className="text-sm text-gray-500">Montant à payer</p>
                            <p className="text-3xl font-bold text-[#010B40]">
                                {selectedRegistration?.formation?.price?.toLocaleString() || 0} Ar
                            </p>
                        </div>

                        <div>
                            <Label className="text-sm font-semibold mb-2 block">Mode de paiement</Label>
                            <div className="grid grid-cols-2 gap-3">
                                {PAYMENT_METHODS.map((method) => {
                                    const MethodIcon = method.icon
                                    return (
                                        <button
                                            key={method.id}
                                            className="p-3 rounded-xl border-2 border-gray-200 hover:border-[#F13544] transition-all text-left"
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                <MethodIcon className="w-5 h-5" style={{ color: method.color }} />
                                                <span className="font-medium text-sm">{method.name}</span>
                                            </div>
                                            <p className="text-xs text-gray-400">{method.description}</p>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div>
                            <Label>Référence de transaction (optionnel)</Label>
                            <Input
                                placeholder="Ex: TRX-123456789"
                                className="mt-1 rounded-lg"
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                Numéro de transaction fourni par le service de paiement
                            </p>
                        </div>
                    </div>

                    <DialogFooter className="gap-2 mt-4">
                        <Button variant="outline" onClick={() => setPaymentDialogOpen(false)} className="rounded-xl">
                            Annuler
                        </Button>
                        <Button className="bg-emerald-600 hover:bg-emerald-700 rounded-xl">
                            <Check className="w-4 h-4 mr-2" />
                            Confirmer le paiement
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog Suppression */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="rounded-2xl max-w-md">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                <Trash2 className="w-5 h-5 text-red-500" />
                            </div>
                            <DialogTitle className="text-xl">Confirmer la suppression</DialogTitle>
                        </div>
                        <DialogDescription className="text-gray-600">
                            Êtes-vous sûr de vouloir supprimer l'inscription de{' '}
                            <strong className="text-[#010B40]">{selectedRegistration?.userName}</strong> ?
                        </DialogDescription>
                    </DialogHeader>
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                        <p className="text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Cette action est irréversible.
                        </p>
                    </div>
                    <DialogFooter className="gap-2 mt-4">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
                            Annuler
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={actionLoading}
                            className="bg-red-500 text-white hover:bg-red-600 rounded-xl"
                        >
                            {actionLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ─── PAGE PRINCIPALE ──────────────────────────────────────────── */}

            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen"
            >
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl p-8 text-white"
                    style={{ background: GRADIENT_PRIMARY }}
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                    <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.1)_0px,transparent_60%)]" />

                    <div className="relative z-10">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="p-1 rounded-lg bg-white/20 backdrop-blur-sm">
                                        <Shield className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-medium text-white/80">Administration</span>
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold">Gestion des inscriptions</h1>
                                <p className="text-white/70 mt-2">Gérez et suivez toutes les inscriptions aux formations</p>
                            </div>
                            <div className="flex gap-3">
                                <Button
                                    variant="outline"
                                    onClick={handleExport}
                                    className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 rounded-xl"
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    Exporter CSV
                                </Button>
                                <Button
                                    onClick={() => window.print()}
                                    variant="outline"
                                    className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 rounded-xl"
                                >
                                    <Printer className="w-4 h-4 mr-2" />
                                    Imprimer
                                </Button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Cards */}
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
                >
                    <StatsCard
                        title="Total inscriptions"
                        value={stats.total}
                        icon={Users}
                        gradient="from-[#010B40] to-[#F13544]"
                        subtitle="Toutes confondues"
                        delay={0}
                    />
                    <StatsCard
                        title="En attente"
                        value={stats.en_attente}
                        icon={Clock}
                        gradient="from-amber-500 to-orange-500"
                        subtitle={`${stats.en_attente} à traiter`}
                        delay={0.1}
                    />
                    <StatsCard
                        title="Confirmées"
                        value={stats.confirme}
                        icon={CheckCircle}
                        gradient="from-emerald-500 to-teal-500"
                        subtitle={`${stats.paye} paiements reçus`}
                        delay={0.2}
                    />
                    <StatsCard
                        title="Complétées"
                        value={stats.complete}
                        icon={UserCheck}
                        gradient="from-purple-500 to-pink-500"
                        subtitle={`${stats.annule} annulées`}
                        delay={0.3}
                    />
                </motion.div>

                {/* Tabs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                            <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                                Tous
                            </TabsTrigger>
                            <TabsTrigger value="en_attente" className="rounded-lg data-[state=active]:bg-amber-500 data-[state=active]:text-white transition-all">
                                En attente
                            </TabsTrigger>
                            <TabsTrigger value="confirme" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white transition-all">
                                Confirmés
                            </TabsTrigger>
                            <TabsTrigger value="complete" className="rounded-lg data-[state=active]:bg-purple-500 data-[state=active]:text-white transition-all">
                                Complétés
                            </TabsTrigger>
                            <TabsTrigger value="annule" className="rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white transition-all">
                                Annulés
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </motion.div>

                {/* Filters */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <CardContent className="p-5">
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-[250px]">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            placeholder="Rechercher par nom, email ou numéro d'inscription..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10 rounded-xl border-gray-200 focus:border-[#F13544] focus:ring-[#F13544] transition-all"
                                        />
                                    </div>
                                </div>
                                <Select value={selectedSession} onValueChange={setSelectedSession}>
                                    <SelectTrigger className="w-[220px] rounded-xl">
                                        <SelectValue placeholder="Filtrer par session" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        <SelectItem value="all">Toutes les sessions</SelectItem>
                                        {sessions.map((session) => (
                                            <SelectItem key={session._id} value={session._id}>
                                                {session.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing} className="rounded-xl">
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                                    Actualiser
                                </Button>
                                {activeTab !== 'all' && (
                                    <Button variant="ghost" onClick={resetFilters} className="rounded-xl text-[#F13544] hover:text-[#F13544]/80 hover:bg-[#F13544]/10">
                                        <X className="w-4 h-4 mr-2" />
                                        Réinitialiser
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Table */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <CardContent className="p-0 overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100/50">
                                        <TableHead className="font-semibold py-4">N° inscription</TableHead>
                                        <TableHead className="font-semibold py-4">Apprenant</TableHead>
                                        <TableHead className="font-semibold py-4">Contact</TableHead>
                                        <TableHead className="font-semibold py-4">Formation / Session</TableHead>
                                        <TableHead className="font-semibold py-4">Statut</TableHead>
                                        <TableHead className="font-semibold py-4">Paiement</TableHead>
                                        <TableHead className="font-semibold py-4">Date</TableHead>
                                        <TableHead className="font-semibold py-4 text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <AnimatePresence mode="wait">
                                        {registrations.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={8} className="text-center py-16">
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="flex flex-col items-center gap-3"
                                                    >
                                                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                                                            <AlertCircle className="w-10 h-10 text-gray-300" />
                                                        </div>
                                                        <p className="text-gray-500 font-medium">Aucune inscription trouvée</p>
                                                        <p className="text-sm text-gray-400">Essayez de modifier vos filtres de recherche</p>
                                                    </motion.div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            registrations.map((reg, index) => {
                                                const StatusIcon = statusConfig[reg.status]?.icon || Clock
                                                const statusInfo = statusConfig[reg.status] || statusConfig.en_attente
                                                const PaymentIcon = paymentStatusConfig[reg.paymentStatus]?.icon || Clock
                                                const paymentInfo = paymentStatusConfig[reg.paymentStatus] || paymentStatusConfig.non_requis

                                                return (
                                                    <motion.tr
                                                        key={reg._id}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        transition={{ delay: index * 0.05, duration: 0.3 }}
                                                        className="hover:bg-gray-50/50 transition-colors group border-b border-gray-100"
                                                    >
                                                        <TableCell className="font-mono text-xs font-semibold" style={{ color: NAVY }}>
                                                            {reg.registrationNumber}
                                                        </TableCell>
                                                        <TableCell>
                                                            <div>
                                                                <p className="font-semibold" style={{ color: NAVY }}>{reg.userName}</p>
                                                                {reg.userPhone && (
                                                                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                                                                        <Smartphone className="w-3 h-3" />
                                                                        {reg.userPhone}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className="flex items-center gap-2">
                                                                <Mail className="w-3 h-3 text-gray-400" />
                                                                <span className="text-sm text-gray-600 truncate max-w-[150px]">{reg.userEmail}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div>
                                                                <p className="font-medium" style={{ color: NAVY }}>{reg.formation?.title || 'Formation'}</p>
                                                                <p className="text-xs text-gray-500">{reg.session?.title}</p>
                                                                {reg.session?.startDate && (
                                                                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                                                                        <Calendar className="w-3 h-3" />
                                                                        {new Date(reg.session.startDate).toLocaleDateString('fr-FR')}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge className={`${statusInfo.bg} border-0 font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit`}>
                                                                <StatusIcon className="w-3 h-3" />
                                                                <span className={statusInfo.color}>{statusInfo.label}</span>
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge className={`${paymentInfo.bg} border-0 font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit cursor-pointer hover:opacity-80 transition-opacity`}>
                                                                <PaymentIcon className="w-3 h-3" />
                                                                {paymentInfo.label}
                                                            </Badge>
                                                        </TableCell>
                                                        <TableCell className="text-sm text-gray-500">
                                                            {new Date(reg.createdAt).toLocaleDateString('fr-FR')}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                                                                        <MoreVertical className="w-4 h-4 text-gray-400" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end" className="w-64 rounded-xl shadow-lg border-0">
                                                                    <DropdownMenuItem onClick={() => {
                                                                        setSelectedRegistration(reg)
                                                                        setDetailsDialogOpen(true)
                                                                    }} className="rounded-lg cursor-pointer">
                                                                        <Eye className="w-4 h-4 mr-2 text-blue-500" />
                                                                        Voir détails
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => {
                                                                        setSelectedRegistration(reg)
                                                                        setPaymentDialogOpen(true)
                                                                    }} className="rounded-lg cursor-pointer">
                                                                        <CreditCard className="w-4 h-4 mr-2 text-emerald-500" />
                                                                        Gérer le paiement
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem onClick={() => {
                                                                        setSelectedRegistration(reg)
                                                                        setEmailDialogOpen(true)
                                                                    }} className="rounded-lg cursor-pointer">
                                                                        <Send className="w-4 h-4 mr-2 text-green-500" />
                                                                        Envoyer un email
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSeparator />
                                                                    {reg.status === 'en_attente' && (
                                                                        <DropdownMenuItem onClick={() => handleConfirm(reg._id)} className="rounded-lg cursor-pointer">
                                                                            <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
                                                                            Confirmer
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    {reg.status !== 'annule' && reg.status !== 'complete' && (
                                                                        <DropdownMenuItem onClick={() => handleCancel(reg._id)} className="rounded-lg cursor-pointer">
                                                                            <XCircle className="w-4 h-4 mr-2 text-red-500" />
                                                                            Annuler
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                    <DropdownMenuItem onClick={() => handleSendReminder(reg._id)} className="rounded-lg cursor-pointer">
                                                                        <Bell className="w-4 h-4 mr-2 text-blue-500" />
                                                                        Rappel
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuSub>
                                                                        <DropdownMenuSubTrigger className="rounded-lg">
                                                                            <Edit className="w-4 h-4 mr-2 text-amber-500" />
                                                                            Changer le statut
                                                                        </DropdownMenuSubTrigger>
                                                                        <DropdownMenuSubContent className="rounded-xl shadow-lg">
                                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'en_attente')}>
                                                                                <Clock className="w-3 h-3 mr-2 text-amber-500" />
                                                                                En attente
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'confirme')}>
                                                                                <CheckCircle className="w-3 h-3 mr-2 text-emerald-500" />
                                                                                Confirmé
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'complete')}>
                                                                                <UserCheck className="w-3 h-3 mr-2 text-purple-500" />
                                                                                Complété
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'absent')}>
                                                                                <UserX className="w-3 h-3 mr-2 text-gray-500" />
                                                                                Absent
                                                                            </DropdownMenuItem>
                                                                            <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'annule')}>
                                                                                <XCircle className="w-3 h-3 mr-2 text-red-500" />
                                                                                Annulé
                                                                            </DropdownMenuItem>
                                                                        </DropdownMenuSubContent>
                                                                    </DropdownMenuSub>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        onClick={() => {
                                                                            setSelectedRegistration(reg)
                                                                            setDeleteDialogOpen(true)
                                                                        }}
                                                                        className="rounded-lg cursor-pointer text-red-600 focus:text-red-600"
                                                                    >
                                                                        <Trash2 className="w-4 h-4 mr-2" />
                                                                        Supprimer
                                                                    </DropdownMenuItem>
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        </TableCell>
                                                    </motion.tr>
                                                )
                                            })
                                        )}
                                    </AnimatePresence>
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl p-4 shadow-lg border border-gray-100"
                    >
                        <p className="text-sm text-gray-500">
                            Affichage de <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> à{' '}
                            <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> sur{' '}
                            <strong>{pagination.total}</strong> inscriptions
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                disabled={pagination.page <= 1}
                                className="rounded-lg"
                            >
                                <ChevronLeft className="w-4 h-4 mr-1" />
                                Précédent
                            </Button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                    const pageNum = i + 1
                                    return (
                                        <Button
                                            key={pageNum}
                                            variant={pagination.page === pageNum ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                                            className={`w-9 h-9 p-0 rounded-lg ${pagination.page === pageNum ? 'bg-[#F13544] text-white hover:bg-[#F13544]/90' : ''}`}
                                        >
                                            {pageNum}
                                        </Button>
                                    )
                                })}
                                {pagination.pages > 5 && <span className="px-2 text-gray-400">...</span>}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                disabled={pagination.page >= pagination.pages}
                                className="rounded-lg"
                            >
                                Suivant
                                <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                        </div>
                    </motion.div>
                )}
            </motion.div>
        </>
    )
}