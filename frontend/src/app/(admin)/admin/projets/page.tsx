// src/app/(admin)/admin/projets/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Plus, Edit, Trash2, Eye, Search, Filter, X, Loader2,
    RefreshCw, CheckCircle, XCircle, Star, TrendingUp,
    Calendar, Tag, Globe, EyeOff, Sparkles, Rocket,
    Users, Clock, ChevronLeft, ChevronRight, Activity,
    AlertTriangle, DollarSign, Target, MapPin
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { projectsService } from '@/services/projects.service'
import type { Project, ProjectFilters } from '@/types/project.types'
import { formatDate } from '@/lib/utils'
import { Button } from '@/components/ui/button'

// ─── TYPES ────────────────────────────────────────────────────────────────────
type DialogType = 'delete' | 'publish' | 'unpublish' | 'feature' | 'unfeature' | null

interface DialogState {
    type: DialogType
    projectId: string | null
    projectTitle: string
    extra?: boolean
}

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const CATEGORIES = [
    { value: 'education', label: 'Éducation', color: '#3B82F6' },
    { value: 'sante', label: 'Santé', color: '#10B981' },
    { value: 'agriculture', label: 'Agriculture', color: '#F59E0B' },
    { value: 'tech', label: 'Tech', color: '#8B5CF6' },
    { value: 'social', label: 'Social', color: '#EC4899' },
    { value: 'environnement', label: 'Environnement', color: '#06B6D4' },
]

const STATUSES = [
    { value: 'planifie', label: 'Planifié', color: '#3B82F6' },
    { value: 'en_cours', label: 'En cours', color: '#F59E0B' },
    { value: 'termine', label: 'Terminé', color: '#10B981' },
    { value: 'suspendu', label: 'Suspendu', color: '#EF4444' },
]

// ─── COMPOSANT DIALOG DE CONFIRMATION UNIFORMISÉ ───────────────────────────────
function ConfirmDialog({
    isOpen,
    type,
    projectTitle,
    onConfirm,
    onCancel,
    isLoading,
}: {
    isOpen: boolean
    type: DialogType
    projectTitle: string
    onConfirm: () => void
    onCancel: () => void
    isLoading: boolean
}) {
    if (!isOpen || !type) return null

    const config = {
        delete: {
            icon: <Trash2 className="h-6 w-6" />,
            iconBg: 'bg-red-500/10',
            iconColor: 'text-red-500',
            title: 'Supprimer le projet',
            message: `Vous êtes sur le point de supprimer définitivement "${projectTitle}". Cette action est irréversible.`,
            confirmLabel: 'Supprimer',
            confirmClass: 'bg-red-500 hover:bg-red-600 text-white',
        },
        publish: {
            icon: <Globe className="h-6 w-6" />,
            iconBg: 'bg-emerald-500/10',
            iconColor: 'text-emerald-500',
            title: 'Publier le projet',
            message: `"${projectTitle}" sera visible par tous les visiteurs.`,
            confirmLabel: 'Publier',
            confirmClass: 'bg-emerald-500 hover:bg-emerald-600 text-white',
        },
        unpublish: {
            icon: <EyeOff className="h-6 w-6" />,
            iconBg: 'bg-amber-500/10',
            iconColor: 'text-amber-500',
            title: 'Dépublier le projet',
            message: `"${projectTitle}" ne sera plus visible publiquement.`,
            confirmLabel: 'Dépublier',
            confirmClass: 'bg-amber-500 hover:bg-amber-600 text-white',
        },
        feature: {
            icon: <Sparkles className="h-6 w-6" />,
            iconBg: 'bg-yellow-500/10',
            iconColor: 'text-yellow-500',
            title: 'Mettre en avant',
            message: `"${projectTitle}" sera mis en avant sur la page d'accueil.`,
            confirmLabel: 'Mettre en avant',
            confirmClass: 'bg-yellow-500 hover:bg-yellow-600 text-white',
        },
        unfeature: {
            icon: <Star className="h-6 w-6" />,
            iconBg: 'bg-gray-500/10',
            iconColor: 'text-gray-500',
            title: 'Retirer de la une',
            message: `"${projectTitle}" ne sera plus affiché en avant.`,
            confirmLabel: 'Retirer',
            confirmClass: 'bg-gray-600 hover:bg-gray-700 text-white',
        },
    }

    const cfg = config[type]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative w-full max-w-md">
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
                    <div className={`h-1 w-full ${type === 'delete' ? 'bg-red-500' :
                            type === 'publish' ? 'bg-emerald-500' :
                                type === 'unpublish' ? 'bg-amber-500' :
                                    type === 'feature' ? 'bg-yellow-500' : 'bg-gray-500'
                        }`} />
                    <div className="p-6">
                        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${cfg.iconBg}`}>
                            <span className={cfg.iconColor}>{cfg.icon}</span>
                        </div>
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">{cfg.title}</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                {cfg.message}
                            </p>
                        </div>
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={onCancel}
                                disabled={isLoading}
                                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={onConfirm}
                                disabled={isLoading}
                                className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${cfg.confirmClass}`}
                            >
                                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                                {cfg.confirmLabel}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// ─── BADGE STATUT ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
    const statusConfig: Record<string, { label: string; color: string; bg: string }> = {
        planifie: { label: 'Planifié', color: 'text-blue-600', bg: 'bg-blue-50' },
        en_cours: { label: 'En cours', color: 'text-amber-600', bg: 'bg-amber-50' },
        termine: { label: 'Terminé', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        suspendu: { label: 'Suspendu', color: 'text-red-600', bg: 'bg-red-50' },
    }
    const config = statusConfig[status] || { label: status, color: 'text-gray-600', bg: 'bg-gray-50' }
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full ${config.bg} px-2.5 py-1 text-xs font-semibold ${config.color} border border-current/20`}>
            <span className={`h-1.5 w-1.5 rounded-full ${config.color.replace('text-', 'bg-')} animate-pulse`} />
            {config.label}
        </span>
    )
}

// ─── BADGE CATÉGORIE ──────────────────────────────────────────────────────────
function CategoryBadge({ category }: { category: string }) {
    const cat = CATEGORIES.find(c => c.value === category)
    const color = cat?.color || '#6B7280'
    const label = cat?.label || category
    return (
        <span
            className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${color}18`, color, border: `1px solid ${color}30` }}
        >
            <Tag className="h-2.5 w-2.5" />
            {label}
        </span>
    )
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color, sub }: {
    label: string; value: string | number; icon: React.ReactNode; color: string; sub?: string
}) {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
                    <p className="mt-1.5 text-2xl font-black" style={{ color }}>{value}</p>
                    {sub && <p className="mt-0.5 text-xs text-gray-400">{sub}</p>}
                </div>
                <div className="rounded-xl p-2.5" style={{ backgroundColor: `${color}18` }}>
                    <span style={{ color }}>{icon}</span>
                </div>
            </div>
            <div className="absolute bottom-0 left-0 h-0.5 w-1/3 rounded-full" style={{ backgroundColor: color }} />
        </div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function AdminProjetsPage() {
    const { user } = useAuth()
    const [projects, setProjects] = useState<Project[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isActionLoading, setIsActionLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [categoryFilter, setCategoryFilter] = useState<string>('all')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [showFilters, setShowFilters] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)

    // État unifié pour le dialogue
    const [dialogOpen, setDialogOpen] = useState(false)
    const [dialogType, setDialogType] = useState<DialogType>(null)
    const [selectedProject, setSelectedProject] = useState<Project | null>(null)

    const [pagination, setPagination] = useState({
        page: 1, limit: 10, total: 0, pages: 0,
    })

    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')
    const canDelete = ['admin', 'super_admin'].includes(user?.role || '')

    const loadProjects = useCallback(async () => {
        setIsLoading(true)
        try {
            const filters: ProjectFilters = { page: pagination.page, limit: pagination.limit }
            if (searchTerm) filters.search = searchTerm
            if (categoryFilter !== 'all') filters.category = categoryFilter
            if (statusFilter !== 'all') filters.status = statusFilter

            const response = await projectsService.getProjects(filters)
            setProjects(response.data)
            setPagination(response.pagination)
        } catch (error) {
            console.error('Error loading projects:', error)
            toast.error('Erreur lors du chargement')
        } finally {
            setIsLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, categoryFilter, statusFilter])

    useEffect(() => { loadProjects() }, [loadProjects])

    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadProjects()
        setTimeout(() => setIsRefreshing(false), 800)
        toast.success('Liste actualisée')
    }

    // Gestion unifiée des dialogues
    const openDialog = (type: DialogType, project: Project) => {
        setSelectedProject(project)
        setDialogType(type)
        setDialogOpen(true)
    }

    const closeDialog = () => {
        setDialogOpen(false)
        setDialogType(null)
        setSelectedProject(null)
    }

    const handleConfirm = async () => {
        if (!dialogType || !selectedProject) return
        setIsActionLoading(true)
        try {
            switch (dialogType) {
                case 'delete':
                    await projectsService.deleteProject(selectedProject._id)
                    toast.success('Projet supprimé')
                    break
                case 'publish':
                    await projectsService.publishProject(selectedProject._id)
                    toast.success('Projet publié')
                    break
                case 'unpublish':
                    await projectsService.unpublishProject(selectedProject._id)
                    toast.success('Projet dépublié')
                    break
                case 'feature':
                    await projectsService.featureProject(selectedProject._id)
                    toast.success('Projet mis en avant')
                    break
                case 'unfeature':
                    await projectsService.unfeatureProject(selectedProject._id)
                    toast.success('Projet retiré des favoris')
                    break
            }
            closeDialog()
            await loadProjects()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Une erreur est survenue')
        } finally {
            setIsActionLoading(false)
        }
    }

    const handlePageChange = (p: number) => {
        if (p >= 1 && p <= pagination.pages) {
            setPagination(prev => ({ ...prev, page: p }))
        }
    }

    const handleResetFilters = () => {
        setSearchTerm('')
        setCategoryFilter('all')
        setStatusFilter('all')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    const stats = {
        total: pagination.total,
        published: projects.filter(p => p.isPublished).length,
        featured: projects.filter(p => p.isFeatured).length,
        ongoing: projects.filter(p => p.status === 'en_cours').length,
    }

    return (
        <>
            {/* Dialogue de confirmation unifié */}
            <ConfirmDialog
                isOpen={dialogOpen}
                type={dialogType}
                projectTitle={selectedProject?.title || ''}
                onConfirm={handleConfirm}
                onCancel={closeDialog}
                isLoading={isActionLoading}
            />

            <div className="min-h-screen bg-[#F7F8FC] p-6 space-y-6">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-8 w-1 rounded-full bg-[#F13544]" />
                            <h1 className="text-2xl font-black text-[#010B40] tracking-tight">
                                Gestion des Projets
                            </h1>
                        </div>
                        <p className="ml-3 text-sm text-gray-400">
                            {pagination.total} projet{pagination.total !== 1 ? 's' : ''} au total
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
                            <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Actualiser
                        </Button>
                        {canEdit && (
                            <Link href="/admin/projets/nouveau">
                                <Button className="bg-[#F13544] hover:bg-[#F13544]/90 shadow-lg shadow-[#F13544]/25">
                                    <Plus className="mr-2 h-4 w-4" />
                                    Nouveau projet
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* STATS */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <StatCard label="Total" value={stats.total} icon={<Rocket className="h-5 w-5" />} color="#010B40" sub="projets" />
                    <StatCard label="Publiés" value={stats.published} icon={<Globe className="h-5 w-5" />} color="#10B981" sub="en ligne" />
                    <StatCard label="En cours" value={stats.ongoing} icon={<Activity className="h-5 w-5" />} color="#F59E0B" sub="actifs" />
                    <StatCard label="À la une" value={stats.featured} icon={<Star className="h-5 w-5" />} color="#F13544" sub="mis en avant" />
                </div>

                {/* FILTRES */}
                <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4">
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-[220px]">
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un projet..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                            className={showFilters ? 'border-[#F13544] bg-[#F13544]/5 text-[#F13544]' : ''}
                        >
                            <Filter className="mr-2 h-4 w-4" />
                            Filtres
                            {(categoryFilter !== 'all' || statusFilter !== 'all') && (
                                <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F13544] text-[10px] font-bold text-white">
                                    {[categoryFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length}
                                </span>
                            )}
                        </Button>

                        {(searchTerm || categoryFilter !== 'all' || statusFilter !== 'all') && (
                            <Button variant="ghost" onClick={handleResetFilters}>
                                <X className="mr-2 h-4 w-4" />
                                Réinitialiser
                            </Button>
                        )}
                    </div>

                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4">
                            <div className="flex-1 min-w-[160px]">
                                <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Catégorie</label>
                                <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none">
                                    <option value="all">Toutes les catégories</option>
                                    {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                                </select>
                            </div>
                            <div className="flex-1 min-w-[160px]">
                                <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Statut</label>
                                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none">
                                    <option value="all">Tous</option>
                                    {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                                </select>
                            </div>
                        </div>
                    )}
                </div>

                {/* TABLEAU */}
                <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <div className="relative h-12 w-12">
                                <div className="absolute inset-0 rounded-full border-2 border-[#F13544]/20" />
                                <div className="absolute inset-0 rounded-full border-2 border-t-[#F13544] animate-spin" />
                            </div>
                            <p className="text-sm text-gray-400">Chargement des projets...</p>
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                                <Rocket className="h-8 w-8 text-gray-300" />
                            </div>
                            <div className="text-center">
                                <p className="font-semibold text-gray-700">Aucun projet trouvé</p>
                                <p className="text-sm text-gray-400 mt-1">
                                    {searchTerm ? 'Essayez de modifier votre recherche' : 'Commencez par créer votre premier projet'}
                                </p>
                            </div>
                            {canEdit && (
                                <Link href="/admin/projets/nouveau">
                                    <Button className="bg-[#F13544]/10 text-[#F13544] hover:bg-[#F13544]/20">
                                        <Plus className="mr-2 h-4 w-4" />
                                        Créer un projet
                                    </Button>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/70">
                                        <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Projet</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Catégorie</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Statut</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Année</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Membres</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Publié</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {projects.map((project) => (
                                        <tr key={project._id} className="group hover:bg-blue-50/30 transition-colors duration-150">
                                            <td className="px-5 py-4 w-[35%]">
                                                <div className="flex items-start gap-3">
                                                    {project.isFeatured && (
                                                        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100">
                                                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-[#010B40] text-sm leading-tight line-clamp-2">
                                                            {project.title}
                                                        </p>
                                                        {project.isFeatured && (
                                                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-yellow-600">
                                                                <Sparkles className="h-2.5 w-2.5" />
                                                                À la une
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <CategoryBadge category={project.category} />
                                            </td>
                                            <td className="px-4 py-4">
                                                <StatusBadge status={project.status} />
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-1 text-sm text-gray-600">
                                                    <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                                    {project.year || '—'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <Users className="h-3.5 w-3.5 text-gray-400" />
                                                    <span className="text-sm font-semibold text-gray-700">
                                                        {project.teamMembers?.length || 0}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                {project.isPublished ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                                        <CheckCircle className="h-3 w-3" /> Publié
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
                                                        <XCircle className="h-3 w-3" /> Brouillon
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center justify-center gap-0.5">
                                                    <Link href={`/projets/${project.slug}`} target="_blank">
                                                        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-all" title="Voir sur le site">
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                    </Link>

                                                    {canEdit && (
                                                        <>
                                                            <Link href={`/admin/projets/${project._id}`}>
                                                                <button className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all" title="Modifier">
                                                                    <Edit className="h-4 w-4" />
                                                                </button>
                                                            </Link>

                                                            {project.isPublished ? (
                                                                <button
                                                                    onClick={() => openDialog('unpublish', project)}
                                                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-amber-50 hover:text-amber-600 transition-all"
                                                                    title="Dépublier"
                                                                >
                                                                    <EyeOff className="h-4 w-4" />
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => openDialog('publish', project)}
                                                                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all"
                                                                    title="Publier"
                                                                >
                                                                    <Globe className="h-4 w-4" />
                                                                </button>
                                                            )}

                                                            <button
                                                                onClick={() => openDialog(project.isFeatured ? 'unfeature' : 'feature', project)}
                                                                className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${project.isFeatured ? 'text-yellow-500 hover:bg-yellow-50' : 'text-gray-400 hover:bg-yellow-50 hover:text-yellow-500'}`}
                                                                title={project.isFeatured ? 'Retirer de la une' : 'Mettre en avant'}
                                                            >
                                                                <Star className={`h-4 w-4 ${project.isFeatured ? 'fill-yellow-500' : ''}`} />
                                                            </button>
                                                        </>
                                                    )}

                                                    {canDelete && (
                                                        <button
                                                            onClick={() => openDialog('delete', project)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-300 hover:bg-red-50 hover:text-red-500 transition-all"
                                                            title="Supprimer"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* PAGINATION */}
                {pagination.pages > 1 && !isLoading && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-gray-400">
                            Affichage <span className="font-semibold text-gray-700">
                                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}
                            </span> sur <span className="font-semibold text-gray-700">{pagination.total}</span> projets
                        </p>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => handlePageChange(pagination.page - 1)}
                                disabled={pagination.page <= 1}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>

                            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                let p: number
                                if (pagination.pages <= 5) p = i + 1
                                else if (pagination.page <= 3) p = i + 1
                                else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i
                                else p = pagination.page - 2 + i
                                const isActive = pagination.page === p
                                return (
                                    <button
                                        key={p}
                                        onClick={() => handlePageChange(p)}
                                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition-all ${isActive
                                                ? 'bg-[#F13544] text-white shadow-lg shadow-[#F13544]/30'
                                                : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                )
                            })}

                            <button
                                onClick={() => handlePageChange(pagination.page + 1)}
                                disabled={pagination.page >= pagination.pages}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}