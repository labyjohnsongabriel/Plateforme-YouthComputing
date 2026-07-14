// src/app/(admin)/admin/membres/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Search, Download, Mail, MoreHorizontal, UserPlus, Loader2,
    RefreshCw, Filter, X, CheckCircle, XCircle, Calendar,
    Users, TrendingUp, Activity, Edit, Trash2, Eye, Shield,
    User, Star, Award, Clock, ChevronLeft, ChevronRight,
    Building2, Briefcase, Phone, Mail as MailIcon, 
    Globe, Linkedin, Github, Twitter, Crown, Sparkles,
    BookOpen, Code, Hand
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
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { teamMembersService } from '@/services/team.service'
import type { TeamMember, TeamMemberFilters } from '@/types/team.types'

// ✅ IMPORTER LE COMPOSANT UserAvatar CORRIGÉ
import { UserAvatar } from '@/components/ui/UserAvatar'

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const COLORS = {
    navy: '#010B40',
    crimson: '#F13544',
    gold: '#F59E0B',
    emerald: '#10B981',
    slate: '#F1F4FB',
    bone: '#FAFBFE',
    ink: '#0F1521',
    muted: '#6B7A99',
    line: '#E4E9F4',
}

const GRADIENT_PRIMARY = `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`

// ─── CONFIGURATIONS ──────────────────────────────────────────────────────────
const DEPARTMENTS = [
    { value: 'direction', label: 'Direction', icon: Building2, color: '#06B6D4', bg: 'bg-cyan-500' },
    { value: 'pedagogie', label: 'Pédagogie', icon: BookOpen, color: '#8B5CF6', bg: 'bg-purple-500' },
    { value: 'communication', label: 'Communication', icon: Globe, color: '#10B981', bg: 'bg-emerald-500' },
    { value: 'technique', label: 'Technique', icon: Code, color: '#3B82F6', bg: 'bg-blue-500' },
    { value: 'administration', label: 'Administration', icon: Shield, color: '#F59E0B', bg: 'bg-amber-500' },
    { value: 'partenariat', label: 'Partenariat', icon: Hand, color: '#EC4899', bg: 'bg-pink-500' },
]

const ROLES = [
    { value: 'president', label: 'Président' },
    { value: 'vice_president', label: 'Vice-Président' },
    { value: 'secretaire', label: 'Secrétaire Général' },
    { value: 'tresorier', label: 'Trésorier' },
    { value: 'responsable_pedagogie', label: 'Responsable Pédagogie' },
    { value: 'responsable_communication', label: 'Responsable Communication' },
    { value: 'responsable_technique', label: 'Responsable Technique' },
    { value: 'membre', label: 'Membre' },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getDepartmentLabel = (value: string) => {
    const dept = DEPARTMENTS.find(d => d.value === value)
    return dept?.label || value
}

const getDepartmentColor = (value: string) => {
    const dept = DEPARTMENTS.find(d => d.value === value)
    return dept?.color || '#6B7280'
}

const getDepartmentBg = (value: string) => {
    const dept = DEPARTMENTS.find(d => d.value === value)
    return dept?.bg || 'bg-gray-500'
}

const formatDate = (dateString: string) => {
    if (!dateString) return '—'
    try {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        })
    } catch {
        return '—'
    }
}

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// StatCard
function StatCard({ title, value, icon: Icon, color, subtitle, trend }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <Card className="border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500">{title}</p>
                            <p className="text-2xl font-bold" style={{ color: COLORS.navy }}>{value}</p>
                            {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
                            {trend && (
                                <div className="flex items-center gap-1 mt-1">
                                    <TrendingUp className="w-3 h-3 text-emerald-500" />
                                    <span className="text-xs text-emerald-600">{trend}</span>
                                </div>
                            )}
                        </div>
                        <div className="p-3 rounded-xl" style={{ background: `${color}15` }}>
                            <Icon className="w-6 h-6" style={{ color }} />
                        </div>
                    </div>
                    <Progress value={65} className="h-1 mt-4 bg-gray-100" />
                </CardContent>
            </Card>
        </motion.div>
    )
}

// StatusBadge
function StatusBadge({ isActive }: { isActive: boolean }) {
    if (isActive) {
        return (
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 flex items-center gap-1 w-fit px-2.5 py-1">
                <CheckCircle className="h-3 w-3" />
                Actif
            </Badge>
        )
    }
    return (
        <Badge variant="outline" className="text-gray-400 border-gray-200 flex items-center gap-1 w-fit px-2.5 py-1">
            <XCircle className="h-3 w-3" />
            Inactif
        </Badge>
    )
}

// FounderBadge
function FounderBadge({ isFounder }: { isFounder: boolean }) {
    if (!isFounder) return null
    return (
        <Badge className="bg-amber-50 text-amber-700 border-amber-200 flex items-center gap-1">
            <Crown className="h-3 w-3" />
            Fondateur
        </Badge>
    )
}

// ✅ MemberRow CORRIGÉ avec UserAvatar
function MemberRow({ member, index, onEdit, onDelete, onView, onToggleStatus }: any) {
    const [showActions, setShowActions] = useState(false)

    return (
        <motion.tr
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="hover:bg-gray-50/50 transition-colors group border-b border-gray-100"
            onMouseEnter={() => setShowActions(true)}
            onMouseLeave={() => setShowActions(false)}
        >
            <TableCell className="py-4 px-4">
                <div className="flex items-center gap-3">
                    {/* ✅ UTILISER UserAvatar AVEC LES BONNES PROPS */}
                    <UserAvatar 
                        user={member}
                        size="md"
                        showStatus={member.isActive}
                        status={member.isActive ? 'online' : 'offline'}
                        className="border-2 border-gray-100"
                    />
                    <div>
                        <p className="font-semibold text-sm" style={{ color: COLORS.navy }}>
                            {member.firstName} {member.lastName}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <MailIcon className="w-3 h-3 text-gray-400" />
                            <p className="text-xs text-gray-500">{member.email}</p>
                        </div>
                        <div className="flex gap-1 mt-1">
                            {member.isFounder && <FounderBadge isFounder={member.isFounder} />}
                        </div>
                    </div>
                </div>
            </TableCell>
            <TableCell className="py-4 px-4">
                <div>
                    <p className="font-medium text-sm text-gray-800">{member.position || '—'}</p>
                    {member.specialty && (
                        <p className="text-xs text-gray-400">{member.specialty}</p>
                    )}
                    {member.role && (
                        <Badge variant="secondary" className="text-[10px] mt-1">
                            {ROLES.find(r => r.value === member.role)?.label || member.role}
                        </Badge>
                    )}
                </div>
            </TableCell>
            <TableCell className="py-4 px-4">
                <Badge 
                    className="text-white border-0 px-2.5 py-1"
                    style={{ background: getDepartmentColor(member.department) }}
                >
                    {getDepartmentLabel(member.department)}
                </Badge>
            </TableCell>
            <TableCell className="py-4 px-4">
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Phone className="w-3 h-3 text-gray-400" />
                    {member.phone || '—'}
                </div>
            </TableCell>
            <TableCell className="py-4 px-4">
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Calendar className="w-3 h-3 text-gray-400" />
                    {formatDate(member.joinedAt || member.createdAt)}
                </div>
            </TableCell>
            <TableCell className="py-4 px-4">
                <StatusBadge isActive={member.isActive} />
            </TableCell>
            <TableCell className="py-4 px-4 text-right">
                <div className="flex items-center justify-end gap-1">
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 rounded-lg hover:bg-blue-50"
                        title="Voir le profil"
                        onClick={() => onView(member._id)}
                    >
                        <Eye className="h-4 w-4 text-blue-500" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 rounded-lg hover:bg-amber-50"
                        title="Modifier"
                        onClick={() => onEdit(member._id)}
                    >
                        <Edit className="h-4 w-4 text-amber-500" />
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 rounded-lg hover:bg-emerald-50"
                        title={member.isActive ? 'Désactiver' : 'Activer'}
                        onClick={() => onToggleStatus(member._id, member.isActive)}
                    >
                        {member.isActive ? (
                            <XCircle className="h-4 w-4 text-orange-500" />
                        ) : (
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                        )}
                    </Button>
                    <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0 rounded-lg hover:bg-red-50"
                        title="Supprimer"
                        onClick={() => onDelete(member)}
                    >
                        <Trash2 className="h-4 w-4 text-red-400 hover:text-red-600" />
                    </Button>
                </div>
            </TableCell>
        </motion.tr>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function AdminMembresPage() {
    const router = useRouter()
    const { toast } = useToast()
    const [members, setMembers] = useState<TeamMember[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [departmentFilter, setDepartmentFilter] = useState<string>('all')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [showFilters, setShowFilters] = useState(false)
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; member: TeamMember | null }>({
        open: false,
        member: null
    })
    const [isDeleting, setIsDeleting] = useState(false)

    // ─── LOAD MEMBERS ──────────────────────────────────────────────────────
    const loadMembers = useCallback(async () => {
        setIsLoading(true)
        try {
            const filters: TeamMemberFilters = {
                page: pagination.page,
                limit: pagination.limit,
                search: searchTerm || undefined,
                department: departmentFilter !== 'all' ? departmentFilter : undefined,
                status: statusFilter !== 'all' ? statusFilter : undefined,
            }

            const response = await teamMembersService.getTeamMembers(filters)
            setMembers(response.data || [])
            setPagination(response.pagination || { page: 1, limit: 10, total: 0, pages: 0 })
        } catch (error) {
            console.error('Error loading members:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de charger les membres',
                variant: 'destructive'
            })
        } finally {
            setIsLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, departmentFilter, statusFilter, toast])

    useEffect(() => {
        loadMembers()
    }, [loadMembers])

    // ─── HANDLERS ──────────────────────────────────────────────────────────
    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadMembers()
        setTimeout(() => setIsRefreshing(false), 500)
        toast({
            title: 'Actualisé',
            description: 'La liste des membres a été actualisée',
            variant: 'success'
        })
    }

    const handleToggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            await teamMembersService.toggleTeamMemberStatus(id, !currentStatus)
            toast({
                title: 'Succès',
                description: currentStatus ? 'Membre désactivé' : 'Membre activé',
                variant: 'success'
            })
            loadMembers()
        } catch (error) {
            toast({
                title: 'Erreur',
                description: 'Impossible de modifier le statut',
                variant: 'destructive'
            })
        }
    }

    const handleDelete = async () => {
        if (!deleteDialog.member) return
        setIsDeleting(true)
        try {
            await teamMembersService.deleteTeamMember(deleteDialog.member._id)
            toast({
                title: 'Succès',
                description: 'Membre supprimé avec succès',
                variant: 'success'
            })
            setDeleteDialog({ open: false, member: null })
            loadMembers()
        } catch (error) {
            console.error('Error deleting member:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de supprimer le membre',
                variant: 'destructive'
            })
        } finally {
            setIsDeleting(false)
        }
    }

    const handleView = (id: string) => {
        window.open(`/membres/${id}`, '_blank')
    }

    const handleEdit = (id: string) => {
        router.push(`/admin/membres/${id}/edit`)
    }

    const handleResetFilters = () => {
        setSearchTerm('')
        setDepartmentFilter('all')
        setStatusFilter('all')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= pagination.pages) {
            setPagination(prev => ({ ...prev, page: newPage }))
        }
    }

    // ─── STATISTIQUES ──────────────────────────────────────────────────────
    const activeCount = members.filter(m => m.isActive).length
    const inactiveCount = members.filter(m => !m.isActive).length
    const founderCount = members.filter(m => m.isFounder).length
    const hasActiveFilters = searchTerm || departmentFilter !== 'all' || statusFilter !== 'all'

    // ─── RENDER ────────────────────────────────────────────────────────────

    if (isLoading && members.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des membres...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen">
            {/* ─── HEADER ───────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl p-6 text-white"
                style={{ background: GRADIENT_PRIMARY }}
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.1)_0px,transparent_60%)]" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <Users className="w-4 h-4 text-white/80" />
                            <span className="text-sm font-medium text-white/80">Administration · Équipe</span>
                        </div>
                        <h1 className="text-3xl md:text-4xl font-bold">Gestion des membres</h1>
                        <p className="text-white/70 mt-1">
                            {pagination.total} membres au total · {activeCount} actifs
                        </p>
                    </div>
                    <div className="flex gap-3">
                        <Button
                            variant="outline"
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 rounded-xl"
                        >
                            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Actualiser
                        </Button>
                        <Link href="/admin/membres/nouveau">
                            <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-lg font-semibold rounded-xl">
                                <UserPlus className="w-4 h-4 mr-2" />
                                Ajouter un membre
                            </Button>
                        </Link>
                    </div>
                </div>
            </motion.div>

            {/* ─── STATS ───────────────────────────────────────────────────── */}
            <div className="grid gap-4 md:grid-cols-4">
                <StatCard 
                    title="Total membres" 
                    value={pagination.total || 0} 
                    icon={Users}
                    color={COLORS.navy}
                />
                <StatCard 
                    title="Membres actifs" 
                    value={activeCount} 
                    icon={CheckCircle}
                    color={COLORS.emerald}
                    subtitle={`${inactiveCount} inactifs`}
                />
                <StatCard 
                    title="Fondateurs" 
                    value={founderCount} 
                    icon={Crown}
                    color={COLORS.gold}
                />
                <StatCard 
                    title="Départements" 
                    value={DEPARTMENTS.length} 
                    icon={Building2}
                    color={COLORS.crimson}
                    subtitle="Services représentés"
                />
            </div>

            {/* ─── FILTRES ──────────────────────────────────────────────────── */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-5">
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <Input
                                placeholder="Rechercher un membre..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 rounded-xl border-gray-200 focus:border-[#F13544] focus:ring-[#F13544] transition-all"
                            />
                        </div>

                        <Button 
                            variant="outline" 
                            onClick={() => setShowFilters(!showFilters)} 
                            className={`rounded-xl ${showFilters ? 'bg-gray-100 border-[#F13544]' : ''}`}
                        >
                            <Filter className="w-4 h-4 mr-2" />
                            Filtres
                            {hasActiveFilters && (
                                <Badge className="ml-2 bg-[#F13544] text-white text-[10px] px-1.5">
                                    {[searchTerm, departmentFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length}
                                </Badge>
                            )}
                        </Button>

                        {hasActiveFilters && (
                            <Button variant="ghost" onClick={handleResetFilters} className="text-[#F13544] hover:text-[#F13544]/80 hover:bg-[#F13544]/10 rounded-xl">
                                <X className="w-4 h-4 mr-2" />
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
                                className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4 overflow-hidden"
                            >
                                <div className="flex-1 min-w-[150px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Département</label>
                                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                                        <SelectTrigger className="rounded-lg">
                                            <SelectValue placeholder="Tous les départements" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Tous les départements</SelectItem>
                                            {DEPARTMENTS.map(d => (
                                                <SelectItem key={d.value} value={d.value}>
                                                    {d.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="flex-1 min-w-[150px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1.5">Statut</label>
                                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                                        <SelectTrigger className="rounded-lg">
                                            <SelectValue placeholder="Tous les statuts" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Tous les statuts</SelectItem>
                                            <SelectItem value="active">Actifs</SelectItem>
                                            <SelectItem value="inactive">Inactifs</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </CardContent>
            </Card>

            {/* ─── TABLEAU ──────────────────────────────────────────────────── */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0 overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100/50">
                                <TableHead className="font-semibold py-4 px-4">Membre</TableHead>
                                <TableHead className="font-semibold py-4 px-4">Fonction</TableHead>
                                <TableHead className="font-semibold py-4 px-4">Département</TableHead>
                                <TableHead className="font-semibold py-4 px-4">Téléphone</TableHead>
                                <TableHead className="font-semibold py-4 px-4">Date d'arrivée</TableHead>
                                <TableHead className="font-semibold py-4 px-4">Statut</TableHead>
                                <TableHead className="font-semibold py-4 px-4 text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence mode="wait">
                                {members.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-16">
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                className="flex flex-col items-center gap-3"
                                            >
                                                <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                                                    <Users className="w-10 h-10 text-gray-300" />
                                                </div>
                                                <p className="text-gray-500 font-medium">Aucun membre trouvé</p>
                                                <p className="text-sm text-gray-400">Essayez de modifier vos filtres</p>
                                                {hasActiveFilters && (
                                                    <Button variant="link" onClick={handleResetFilters} className="text-[#F13544]">
                                                        Réinitialiser les filtres
                                                    </Button>
                                                )}
                                            </motion.div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    members.map((member, index) => (
                                        <MemberRow
                                            key={member._id}
                                            member={member}
                                            index={index}
                                            onEdit={handleEdit}
                                            onDelete={(m: TeamMember) => setDeleteDialog({ open: true, member: m })}
                                            onView={handleView}
                                            onToggleStatus={handleToggleStatus}
                                        />
                                    ))
                                )}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* ─── PAGINATION ──────────────────────────────────────────────── */}
            {pagination.pages > 1 && !isLoading && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl p-4 shadow-lg border border-gray-100">
                    <p className="text-sm text-gray-500">
                        Affichage de <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> à{' '}
                        <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> sur{' '}
                        <strong>{pagination.total}</strong> membres
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(pagination.page - 1)}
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
                                        onClick={() => handlePageChange(pageNum)}
                                        className={`w-9 h-9 p-0 rounded-lg ${
                                            pagination.page === pageNum ? 'bg-[#F13544] text-white hover:bg-[#F13544]/90' : ''
                                        }`}
                                    >
                                        {pageNum}
                                    </Button>
                                )
                            })}
                            {pagination.pages > 5 && (
                                <>
                                    <span className="px-2 text-gray-400">...</span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handlePageChange(pagination.pages)}
                                        className="w-9 h-9 p-0 rounded-lg"
                                    >
                                        {pagination.pages}
                                    </Button>
                                </>
                            )}
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePageChange(pagination.page + 1)}
                            disabled={pagination.page >= pagination.pages}
                            className="rounded-lg"
                        >
                            Suivant
                            <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </div>
                </div>
            )}

            {/* ─── DIALOGUE DE SUPPRESSION ────────────────────────────────── */}
            <AlertDialog open={deleteDialog.open} onOpenChange={(open) => !open && setDeleteDialog({ open: false, member: null })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="w-5 h-5" />
                            Supprimer le membre
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer le membre{' '}
                            <strong className="text-[#010B40]">
                                {deleteDialog.member?.firstName} {deleteDialog.member?.lastName}
                            </strong> ?
                            <br />
                            Cette action est irréversible et supprimera toutes les données associées.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-500 text-white hover:bg-red-600"
                            disabled={isDeleting}
                        >
                            {isDeleting ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}