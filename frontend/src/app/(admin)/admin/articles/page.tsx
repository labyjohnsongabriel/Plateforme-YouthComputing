'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Plus, Edit, Trash2, Eye, Search, Filter, X, Loader2,
    RefreshCw, CheckCircle, XCircle, Star, TrendingUp,
    Calendar, Tag, AlertTriangle, Globe, EyeOff,
    Sparkles, BookOpen, BarChart3, FileText, ChevronLeft,
    ChevronRight, MoreVertical, Zap
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { articlesService } from '@/services/articles.service'
import type { Article, ArticleFilters } from '@/types/article.types'
import {
    formatDate, formatRelativeTime, formatNumber,
    truncateText, getCategoryLabel,
} from '@/lib/utils'

// ─── TYPES ────────────────────────────────────────────────────────────────────
type DialogType = 'delete' | 'publish' | 'unpublish' | 'feature' | 'unfeature' | null

interface DialogState {
    type: DialogType
    articleId: string | null
    articleTitle: string
    extra?: boolean
}

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const CATEGORIES = [
    { value: 'actualite', label: 'Actualités', color: '#3B82F6' },
    { value: 'evenement', label: 'Événements', color: '#8B5CF6' },
    { value: 'ressource', label: 'Ressources', color: '#10B981' },
    { value: 'tutoriel', label: 'Tutoriels', color: '#F59E0B' },
    { value: 'annonce', label: 'Annonces', color: '#EF4444' },
    { value: 'formation', label: 'Formations', color: '#06B6D4' },
    { value: 'communaute', label: 'Communauté', color: '#EC4899' },
    { value: 'autre', label: 'Autre', color: '#6B7280' },
]

const DIALOG_CONFIG = {
    delete: {
        icon: <Trash2 className="h-6 w-6" />,
        iconBg: 'bg-red-500/10',
        iconColor: 'text-red-500',
        title: 'Supprimer l\'article',
        message: (title: string) => `Vous êtes sur le point de supprimer définitivement "${title}". Cette action est irréversible.`,
        confirmLabel: 'Supprimer',
        confirmClass: 'bg-red-500 hover:bg-red-600 text-white',
        cancelLabel: 'Annuler',
    },
    publish: {
        icon: <Globe className="h-6 w-6" />,
        iconBg: 'bg-emerald-500/10',
        iconColor: 'text-emerald-500',
        title: 'Publier l\'article',
        message: (title: string) => `"${title}" sera visible par tous les visiteurs du blog.`,
        confirmLabel: 'Publier',
        confirmClass: 'bg-emerald-500 hover:bg-emerald-600 text-white',
        cancelLabel: 'Annuler',
    },
    unpublish: {
        icon: <EyeOff className="h-6 w-6" />,
        iconBg: 'bg-amber-500/10',
        iconColor: 'text-amber-500',
        title: 'Dépublier l\'article',
        message: (title: string) => `"${title}" passera en brouillon et ne sera plus visible publiquement.`,
        confirmLabel: 'Dépublier',
        confirmClass: 'bg-amber-500 hover:bg-amber-600 text-white',
        cancelLabel: 'Annuler',
    },
    feature: {
        icon: <Sparkles className="h-6 w-6" />,
        iconBg: 'bg-yellow-500/10',
        iconColor: 'text-yellow-500',
        title: 'Mettre en avant',
        message: (title: string) => `"${title}" sera mis en avant sur la page d'accueil du blog.`,
        confirmLabel: 'Mettre en avant',
        confirmClass: 'bg-yellow-500 hover:bg-yellow-600 text-white',
        cancelLabel: 'Annuler',
    },
    unfeature: {
        icon: <Star className="h-6 w-6" />,
        iconBg: 'bg-gray-500/10',
        iconColor: 'text-gray-500',
        title: 'Retirer de la une',
        message: (title: string) => `"${title}" ne sera plus affiché en avant sur la page d'accueil.`,
        confirmLabel: 'Retirer',
        confirmClass: 'bg-gray-600 hover:bg-gray-700 text-white',
        cancelLabel: 'Annuler',
    },
}

// ─── COMPOSANT DIALOG ─────────────────────────────────────────────────────────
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
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onCancel}
            />
            {/* Modal */}
            <div className="relative w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
                    {/* Top accent bar */}
                    <div className={`h-1 w-full ${dialog.type === 'delete' ? 'bg-red-500' :
                            dialog.type === 'publish' ? 'bg-emerald-500' :
                                dialog.type === 'unpublish' ? 'bg-amber-500' :
                                    dialog.type === 'feature' ? 'bg-yellow-500' :
                                        'bg-gray-500'
                        }`} />

                    <div className="p-6">
                        {/* Icon */}
                        <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${cfg.iconBg}`}>
                            <span className={cfg.iconColor}>{cfg.icon}</span>
                        </div>

                        {/* Content */}
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">{cfg.title}</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                {cfg.message(dialog.articleTitle)}
                            </p>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex gap-3">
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
function StatusBadge({ isPublished }: { isPublished: boolean }) {
    if (isPublished) {
        return (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Publié
            </span>
        )
    }
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Brouillon
        </span>
    )
}

// ─── BADGE CATÉGORIE ──────────────────────────────────────────────────────────
function CategoryBadge({ category }: { category: string }) {
    const cat = CATEGORIES.find(c => c.value === category)
    const color = cat?.color || '#6B7280'
    const label = cat?.label || getCategoryLabel(category)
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
            {/* decorative bar */}
            <div className="absolute bottom-0 left-0 h-0.5 w-1/3 rounded-full" style={{ backgroundColor: color }} />
        </div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function AdminArticlesPage() {
    const { user } = useAuth()
    const [articles, setArticles] = useState<Article[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isActionLoading, setIsActionLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [categoryFilter, setCategoryFilter] = useState<string>('all')
    const [showFilters, setShowFilters] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [dialog, setDialog] = useState<DialogState>({
        type: null, articleId: null, articleTitle: '', extra: false,
    })
    const [pagination, setPagination] = useState({
        page: 1, limit: 10, total: 0, pages: 0,
    })

    // ── Chargement ──────────────────────────────────────────────────────────
    const loadArticles = useCallback(async () => {
        setIsLoading(true)
        try {
            const filters: ArticleFilters = { page: pagination.page, limit: pagination.limit }
            if (searchTerm) filters.search = searchTerm
            if (statusFilter !== 'all') filters.status = statusFilter as 'published' | 'draft'
            if (categoryFilter !== 'all') filters.category = categoryFilter

            const response = await articlesService.getArticles(filters)
            setArticles(response.data)
            setPagination(response.pagination)
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Erreur lors du chargement')
        } finally {
            setIsLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, statusFilter, categoryFilter])

    useEffect(() => { loadArticles() }, [loadArticles])

    // ── Refresh ─────────────────────────────────────────────────────────────
    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadArticles()
        setTimeout(() => setIsRefreshing(false), 800)
        toast.success('Liste actualisée')
    }

    // ── Ouvrir dialog ────────────────────────────────────────────────────────
    const openDialog = (type: DialogType, article: Article, extra?: boolean) => {
        setDialog({ type, articleId: article._id, articleTitle: article.title, extra })
    }

    const closeDialog = () => {
        setDialog({ type: null, articleId: null, articleTitle: '' })
    }

    // ── Confirmer action ─────────────────────────────────────────────────────
    const handleConfirm = async () => {
        if (!dialog.type || !dialog.articleId) return
        setIsActionLoading(true)
        try {
            switch (dialog.type) {
                case 'delete':
                    await articlesService.deleteArticle(dialog.articleId)
                    toast.success('Article supprimé')
                    break
                case 'publish':
                    await articlesService.publishArticle(dialog.articleId)
                    toast.success('Article publié avec succès')
                    break
                case 'unpublish':
                    await articlesService.unpublishArticle(dialog.articleId)
                    toast.success('Article dépublié')
                    break
                case 'feature':
                    await articlesService.featureArticle(dialog.articleId)
                    toast.success('Article mis en avant')
                    break
                case 'unfeature':
                    await articlesService.unfeatureArticle(dialog.articleId)
                    toast.success('Article retiré de la une')
                    break
            }
            closeDialog()
            await loadArticles()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Une erreur est survenue')
        } finally {
            setIsActionLoading(false)
        }
    }

    // ── Pagination ───────────────────────────────────────────────────────────
    const handlePageChange = (p: number) => {
        if (p >= 1 && p <= pagination.pages)
            setPagination(prev => ({ ...prev, page: p }))
    }

    const handleResetFilters = () => {
        setSearchTerm('')
        setStatusFilter('all')
        setCategoryFilter('all')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    // ── Permissions ──────────────────────────────────────────────────────────
    const canCreate = ['admin', 'super_admin', 'editor', 'contributor'].includes(user?.role || '')
    const canPublish = ['admin', 'super_admin', 'editor'].includes(user?.role || '')

    // ── Stats locales ────────────────────────────────────────────────────────
    const publishedCount = articles.filter(a => a.isPublished).length
    const draftCount = articles.filter(a => !a.isPublished).length
    const featuredCount = articles.filter(a => a.isFeatured).length
    const totalViews = articles.reduce((s, a) => s + (a.stats?.views || 0), 0)

    // ── Rendu ────────────────────────────────────────────────────────────────
    return (
        <>
            {/* ── Dialog de confirmation ── */}
            <ConfirmDialog
                dialog={dialog}
                onConfirm={handleConfirm}
                onCancel={closeDialog}
                isLoading={isActionLoading}
            />

            <div className="min-h-screen bg-[#F7F8FC] p-6 space-y-6">

                {/* ── HEADER ── */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-8 w-1 rounded-full bg-[#F13544]" />
                            <h1 className="text-2xl font-black text-[#010B40] tracking-tight">
                                Gestion des Articles
                            </h1>
                        </div>
                        <p className="ml-3 text-sm text-gray-400">
                            {pagination.total} article{pagination.total !== 1 ? 's' : ''} au total
                        </p>
                    </div>
                    {canCreate && (
                        <Link href="/admin/articles/nouveau">
                            <button className="group flex items-center gap-2 rounded-xl bg-[#F13544] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#F13544]/30 hover:bg-[#d42d3c] hover:shadow-[#F13544]/40 transition-all duration-200 active:scale-95">
                                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90 duration-200" />
                                Nouvel article
                            </button>
                        </Link>
                    )}
                </div>

                {/* ── STATS ── */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                    <StatCard
                        label="Total"
                        value={pagination.total}
                        icon={<BookOpen className="h-5 w-5" />}
                        color="#010B40"
                        sub="articles"
                    />
                    <StatCard
                        label="Publiés"
                        value={publishedCount}
                        icon={<Globe className="h-5 w-5" />}
                        color="#10B981"
                        sub="en ligne"
                    />
                    <StatCard
                        label="Brouillons"
                        value={draftCount}
                        icon={<FileText className="h-5 w-5" />}
                        color="#F59E0B"
                        sub="non publiés"
                    />
                    <StatCard
                        label="Vues totales"
                        value={formatNumber(totalViews)}
                        icon={<BarChart3 className="h-5 w-5" />}
                        color="#F13544"
                        sub={`${featuredCount} en avant`}
                    />
                </div>

                {/* ── FILTRES ── */}
                <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4">
                    <div className="flex flex-wrap gap-3">
                        {/* Search */}
                        <div className="relative flex-1 min-w-[220px]">
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher un article..."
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

                        {/* Filtre toggle */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 h-10 rounded-xl border px-4 text-sm font-medium transition-all ${showFilters
                                    ? 'border-[#F13544] bg-[#F13544]/5 text-[#F13544]'
                                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                                }`}
                        >
                            <Filter className="h-4 w-4" />
                            Filtres
                            {(statusFilter !== 'all' || categoryFilter !== 'all') && (
                                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#F13544] text-[10px] font-bold text-white">
                                    {[statusFilter !== 'all', categoryFilter !== 'all'].filter(Boolean).length}
                                </span>
                            )}
                        </button>

                        {/* Reset */}
                        {(searchTerm || statusFilter !== 'all' || categoryFilter !== 'all') && (
                            <button
                                onClick={handleResetFilters}
                                className="flex items-center gap-2 h-10 rounded-xl border border-gray-200 px-4 text-sm font-medium text-gray-500 hover:bg-gray-50 transition-colors"
                            >
                                <X className="h-3.5 w-3.5" />
                                Réinitialiser
                            </button>
                        )}

                        {/* Refresh */}
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 h-10 rounded-xl border border-gray-200 px-4 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Actualiser
                        </button>
                    </div>

                    {/* Filtres avancés */}
                    {showFilters && (
                        <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap gap-4">
                            <div className="flex-1 min-w-[160px]">
                                <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Statut</label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none"
                                >
                                    <option value="all">Tous les statuts</option>
                                    <option value="published">Publiés</option>
                                    <option value="draft">Brouillons</option>
                                </select>
                            </div>
                            <div className="flex-1 min-w-[160px]">
                                <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Catégorie</label>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none"
                                >
                                    <option value="all">Toutes les catégories</option>
                                    {CATEGORIES.map((cat) => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── TABLEAU ── */}
                <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <div className="relative h-12 w-12">
                                <div className="absolute inset-0 rounded-full border-2 border-[#F13544]/20" />
                                <div className="absolute inset-0 rounded-full border-2 border-t-[#F13544] animate-spin" />
                            </div>
                            <p className="text-sm text-gray-400">Chargement des articles...</p>
                        </div>
                    ) : articles.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                                <BookOpen className="h-8 w-8 text-gray-300" />
                            </div>
                            <div className="text-center">
                                <p className="font-semibold text-gray-700">Aucun article trouvé</p>
                                <p className="text-sm text-gray-400 mt-1">
                                    {searchTerm || statusFilter !== 'all' || categoryFilter !== 'all'
                                        ? 'Essayez de modifier vos filtres'
                                        : 'Commencez par créer votre premier article'}
                                </p>
                            </div>
                            {canCreate && (
                                <Link href="/admin/articles/nouveau">
                                    <button className="flex items-center gap-2 rounded-xl bg-[#F13544]/10 px-4 py-2 text-sm font-semibold text-[#F13544] hover:bg-[#F13544]/15 transition-colors">
                                        <Plus className="h-4 w-4" />
                                        Créer un article
                                    </button>
                                </Link>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/70">
                                        <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Article</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Auteur</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Catégorie</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Vues</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Date</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Statut</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {articles.map((article) => (
                                        <tr key={article._id} className="group hover:bg-blue-50/30 transition-colors duration-150">
                                            {/* Titre */}
                                            <td className="px-5 py-4 w-[30%]">
                                                <div className="flex items-start gap-3">
                                                    {article.isFeatured && (
                                                        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100">
                                                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-[#010B40] text-sm leading-tight line-clamp-2">
                                                            {truncateText(article.title, 70)}
                                                        </p>
                                                        {article.isFeatured && (
                                                            <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-yellow-600">
                                                                <Zap className="h-2.5 w-2.5" />
                                                                À la une
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Auteur */}
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-7 w-7 flex-shrink-0 rounded-lg bg-gradient-to-br from-[#F13544] to-[#010B40] flex items-center justify-center text-white text-xs font-bold">
                                                        {article.author?.firstName?.charAt(0) || article.author?.email?.charAt(0) || '?'}
                                                    </div>
                                                    <span className="text-sm text-gray-700 whitespace-nowrap">
                                                        {article.author?.firstName} {article.author?.lastName}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Catégorie */}
                                            <td className="px-4 py-4">
                                                <CategoryBadge category={article.category} />
                                            </td>

                                            {/* Vues */}
                                            <td className="px-4 py-4 text-center">
                                                <div className="flex items-center justify-center gap-1.5">
                                                    <TrendingUp className="h-3.5 w-3.5 text-gray-400" />
                                                    <span className="text-sm font-semibold text-gray-700">
                                                        {formatNumber(article.stats?.views || 0)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Date */}
                                            <td className="px-4 py-4">
                                                <div className="flex flex-col gap-0.5">
                                                    <div className="flex items-center gap-1 text-xs text-gray-600">
                                                        <Calendar className="h-3 w-3 text-gray-400" />
                                                        {article.publishedAt ? formatDate(article.publishedAt) : '—'}
                                                    </div>
                                                    <span className="text-[10px] text-gray-400 pl-4">
                                                        {formatRelativeTime(article.createdAt)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Statut */}
                                            <td className="px-4 py-4">
                                                <StatusBadge isPublished={article.isPublished} />
                                            </td>

                                            {/* Actions */}
                                            <td className="px-4 py-4">
                                                <div className="flex items-center justify-center gap-0.5">
                                                    {/* Voir */}
                                                    <Link href={`/blog/${article.slug}`} target="_blank">
                                                        <button
                                                            className="group/btn flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-all"
                                                            title="Voir l'article"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                    </Link>

                                                    {/* Modifier */}
                                                    <Link href={`/admin/articles/${article._id}`}>
                                                        <button
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                                                            title="Modifier"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </button>
                                                    </Link>

                                                    {/* Publier / Dépublier */}
                                                    {canPublish && (
                                                        article.isPublished ? (
                                                            <button
                                                                className="flex h-8 w-8 items-center justify-center rounded-lg text-amber-500 hover:bg-amber-50 hover:text-amber-600 transition-all"
                                                                onClick={() => openDialog('unpublish', article)}
                                                                title="Dépublier"
                                                            >
                                                                <EyeOff className="h-4 w-4" />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-500 hover:bg-emerald-50 hover:text-emerald-600 transition-all"
                                                                onClick={() => openDialog('publish', article)}
                                                                title="Publier"
                                                            >
                                                                <Globe className="h-4 w-4" />
                                                            </button>
                                                        )
                                                    )}

                                                    {/* En avant */}
                                                    {canPublish && (
                                                        <button
                                                            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${article.isFeatured
                                                                    ? 'text-yellow-500 hover:bg-yellow-50 hover:text-yellow-600'
                                                                    : 'text-gray-300 hover:bg-yellow-50 hover:text-yellow-500'
                                                                }`}
                                                            onClick={() => openDialog(article.isFeatured ? 'unfeature' : 'feature', article)}
                                                            title={article.isFeatured ? 'Retirer de la une' : 'Mettre en avant'}
                                                        >
                                                            <Star className={`h-4 w-4 ${article.isFeatured ? 'fill-yellow-500' : ''}`} />
                                                        </button>
                                                    )}

                                                    {/* Supprimer */}
                                                    <button
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-300 hover:bg-red-50 hover:text-red-500 transition-all"
                                                        onClick={() => openDialog('delete', article)}
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* ── PAGINATION ── */}
                {pagination.pages > 1 && !isLoading && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-gray-400">
                            Affichage <span className="font-semibold text-gray-700">
                                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}
                            </span> sur <span className="font-semibold text-gray-700">{pagination.total}</span> articles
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