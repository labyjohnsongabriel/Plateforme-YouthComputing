'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import {
    Plus, Edit, Trash2, Eye, Search, X, Loader2,
    RefreshCw, CheckCircle, XCircle, Star, TrendingUp,
    Globe, EyeOff, Sparkles, Rocket, Users, Clock,
    ChevronLeft, ChevronRight, Activity, AlertTriangle,
    Building2, Mail, Phone, MapPin, Link as LinkIcon,
    Filter, Crown, Shield, Award, Hand, Upload, Image,
    DollarSign, Briefcase, GraduationCap, Lightbulb,
    Smartphone, Laptop, Database, Cloud, Code, Save
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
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
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { partnerService } from '@/services/partner.service'
import type { Partner, PartnerStats } from '@/types/partner.types'

// ─── COULEURS ──────────────────────────────────────────────────────────────
const NAVY = '#010B40'
const RED = '#F13544'

// ─── CONSTANTES ──────────────────────────────────────────────────────────────

const PARTNER_TYPES = [
    { value: 'financier', label: 'Partenaire Financier', icon: DollarSign, color: '#10B981', description: 'Soutien financier' },
    { value: 'technique', label: 'Partenaire Technique', icon: Code, color: '#3B82F6', description: 'Expertise technologique' },
    { value: 'institutionnel', label: 'Partenaire Institutionnel', icon: Building2, color: '#8B5CF6', description: 'Institutions et organisations' },
    { value: 'mediatique', label: 'Partenaire Média', icon: Globe, color: '#EC4899', description: 'Couverture médiatique' },
    { value: 'formation', label: 'Partenaire Formation', icon: GraduationCap, color: '#F59E0B', description: 'Programmes de formation' },
    { value: 'recherche', label: 'Partenaire Recherche', icon: Lightbulb, color: '#06B6D4', description: 'Projets de recherche' },
]

const STATUS_FILTERS = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'active', label: 'Actifs' },
    { value: 'inactive', label: 'Inactifs' },
]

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
                            <p className="text-2xl font-bold text-[#010B40]">{value}</p>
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

// PartnerCard
function PartnerCard({ partner, onEdit, onDelete, onToggleActive, onToggleFeatured, index }: any) {
    const typeInfo = PARTNER_TYPES.find(t => t.value === partner.type)
    const TypeIcon = typeInfo?.icon || Building2

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -4 }}
            className="group"
        >
            <Card className="border border-gray-100 hover:border-[#F13544]/40 hover:shadow-xl transition-all duration-300">
                <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div 
                                className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                                style={{ backgroundColor: `${typeInfo?.color || '#6B7280'}15` }}
                            >
                                {partner.logo ? (
                                    <img src={partner.logo} alt={partner.name} className="w-10 h-10 object-contain" />
                                ) : (
                                    <TypeIcon className="w-6 h-6" style={{ color: typeInfo?.color || '#6B7280' }} />
                                )}
                            </div>
                            <div>
                                <h3 className="font-bold text-[#010B40] group-hover:text-[#F13544] transition-colors">
                                    {partner.name}
                                </h3>
                                <div className="flex flex-wrap items-center gap-2 mt-1">
                                    <Badge 
                                        className="text-xs border-0"
                                        style={{ 
                                            backgroundColor: `${typeInfo?.color || '#6B7280'}15`, 
                                            color: typeInfo?.color || '#6B7280' 
                                        }}
                                    >
                                        {typeInfo?.label || partner.type}
                                    </Badge>
                                    {partner.isFeatured && (
                                        <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">
                                            <Star className="w-3 h-3 mr-1 fill-yellow-500" />
                                            Une
                                        </Badge>
                                    )}
                                    {partner.isActive ? (
                                        <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">
                                            <CheckCircle className="w-3 h-3 mr-1" />
                                            Actif
                                        </Badge>
                                    ) : (
                                        <Badge className="bg-gray-500/10 text-gray-600 border-gray-200">
                                            <XCircle className="w-3 h-3 mr-1" />
                                            Inactif
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-1">
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onToggleFeatured(partner)}
                                className="hover:bg-yellow-50"
                                title={partner.isFeatured ? 'Retirer de la une' : 'Mettre en avant'}
                            >
                                <Star className={`h-4 w-4 ${partner.isFeatured ? 'fill-yellow-500 text-yellow-500' : 'text-gray-400'}`} />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onToggleActive(partner)}
                                className="hover:bg-emerald-50"
                                title={partner.isActive ? 'Désactiver' : 'Activer'}
                            >
                                {partner.isActive ? <EyeOff className="h-4 w-4 text-gray-400" /> : <Eye className="h-4 w-4 text-emerald-500" />}
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onEdit(partner)}
                                className="hover:bg-indigo-50"
                            >
                                <Edit className="h-4 w-4 text-indigo-500" />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => onDelete(partner)}
                                className="hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4 text-red-400 hover:text-red-600" />
                            </Button>
                        </div>
                    </div>

                    <p className="text-sm text-gray-500 mt-3 line-clamp-2">{partner.description}</p>

                    <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-gray-100">
                        {partner.website && (
                            <a href={partner.website} target="_blank" rel="noopener noreferrer" 
                                className="text-xs text-gray-400 hover:text-[#F13544] flex items-center gap-1 transition-colors"
                            >
                                <LinkIcon className="w-3 h-3" />
                                Site web
                            </a>
                        )}
                        {partner.email && (
                            <a href={`mailto:${partner.email}`} 
                                className="text-xs text-gray-400 hover:text-[#F13544] flex items-center gap-1 transition-colors"
                            >
                                <Mail className="w-3 h-3" />
                                {partner.email}
                            </a>
                        )}
                        {partner.phone && (
                            <a href={`tel:${partner.phone}`} 
                                className="text-xs text-gray-400 hover:text-[#F13544] flex items-center gap-1 transition-colors"
                            >
                                <Phone className="w-3 h-3" />
                                {partner.phone}
                            </a>
                        )}
                        <span className="text-xs text-gray-400 ml-auto">
                            Ordre: {partner.order || 0}
                        </span>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function AdminPartenairesPage() {
    const { toast } = useToast()
    const [partners, setPartners] = useState<Partner[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [typeFilter, setTypeFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [editingPartner, setEditingPartner] = useState<Partner | null>(null)
    const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 })
    const [stats, setStats] = useState<PartnerStats | null>(null)
    const [activeTab, setActiveTab] = useState('all')
    const [showFilters, setShowFilters] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        type: '',
        description: '',
        logo: '',
        website: '',
        email: '',
        phone: '',
        address: '',
        isActive: true,
        isFeatured: false,
        order: 0
    })

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadPartners = useCallback(async () => {
        setLoading(true)
        try {
            const filters: any = {
                page: pagination.page,
                limit: pagination.limit
            }
            if (searchTerm) filters.search = searchTerm
            if (typeFilter !== 'all') filters.type = typeFilter
            if (statusFilter !== 'all') filters.isActive = statusFilter === 'active'
            if (activeTab !== 'all') {
                if (activeTab === 'active') filters.isActive = true
                else if (activeTab === 'inactive') filters.isActive = false
                else if (activeTab === 'featured') filters.isFeatured = true
            }

            const response = await partnerService.getPartners(filters)
            setPartners(response.data || [])
            setPagination(response.pagination || { page: 1, limit: 12, total: 0, pages: 0 })
        } catch (error) {
            console.error('Error loading partners:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de charger les partenaires',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, typeFilter, statusFilter, activeTab, toast])

    const loadStats = useCallback(async () => {
        try {
            const statsData = await partnerService.getStats()
            setStats(statsData)
        } catch (error) {
            console.error('Error loading stats:', error)
        }
    }, [])

    useEffect(() => {
        loadPartners()
        loadStats()
    }, [loadPartners, loadStats])

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadPartners()
        await loadStats()
        setTimeout(() => setIsRefreshing(false), 800)
        toast({
            title: 'Succès',
            description: 'Liste actualisée',
            variant: 'success'
        })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            if (editingPartner) {
                await partnerService.updatePartner(editingPartner._id, formData)
                toast({
                    title: 'Succès',
                    description: 'Partenaire mis à jour avec succès',
                    variant: 'success'
                })
            } else {
                await partnerService.createPartner(formData)
                toast({
                    title: 'Succès',
                    description: 'Partenaire créé avec succès',
                    variant: 'success'
                })
            }
            setIsDialogOpen(false)
            setEditingPartner(null)
            resetForm()
            loadPartners()
            loadStats()
        } catch (error: any) {
            console.error('Error saving partner:', error)
            toast({
                title: 'Erreur',
                description: error.response?.data?.message || 'Une erreur est survenue',
                variant: 'destructive'
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleDelete = async () => {
        if (!selectedPartner) return
        setSubmitting(true)
        try {
            await partnerService.deletePartner(selectedPartner._id)
            toast({
                title: 'Succès',
                description: 'Partenaire supprimé avec succès',
                variant: 'success'
            })
            setIsDeleteDialogOpen(false)
            setSelectedPartner(null)
            loadPartners()
            loadStats()
        } catch (error) {
            console.error('Error deleting partner:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de supprimer le partenaire',
                variant: 'destructive'
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleToggleActive = async (partner: Partner) => {
        try {
            const updated = await partnerService.toggleActive(partner._id)
            toast({
                title: 'Succès',
                description: `Partenaire ${updated.isActive ? 'activé' : 'désactivé'} avec succès`,
                variant: 'success'
            })
            loadPartners()
            loadStats()
        } catch (error) {
            console.error('Error toggling active:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de modifier le statut',
                variant: 'destructive'
            })
        }
    }

    const handleToggleFeatured = async (partner: Partner) => {
        try {
            const updated = await partnerService.toggleFeatured(partner._id)
            toast({
                title: 'Succès',
                description: `Partenaire ${updated.isFeatured ? 'mis en avant' : 'retiré des favoris'}`,
                variant: 'success'
            })
            loadPartners()
            loadStats()
        } catch (error) {
            console.error('Error toggling featured:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de modifier le statut',
                variant: 'destructive'
            })
        }
    }

    const openCreateDialog = () => {
        setEditingPartner(null)
        resetForm()
        setIsDialogOpen(true)
    }

    const openEditDialog = (partner: Partner) => {
        setEditingPartner(partner)
        setFormData({
            name: partner.name,
            type: partner.type,
            description: partner.description,
            logo: partner.logo || '',
            website: partner.website || '',
            email: partner.email || '',
            phone: partner.phone || '',
            address: partner.address || '',
            isActive: partner.isActive,
            isFeatured: partner.isFeatured,
            order: partner.order || 0
        })
        setIsDialogOpen(true)
    }

    const openDeleteDialog = (partner: Partner) => {
        setSelectedPartner(partner)
        setIsDeleteDialogOpen(true)
    }

    const resetForm = () => {
        setFormData({
            name: '',
            type: '',
            description: '',
            logo: '',
            website: '',
            email: '',
            phone: '',
            address: '',
            isActive: true,
            isFeatured: false,
            order: 0
        })
    }

    const resetFilters = () => {
        setSearchTerm('')
        setTypeFilter('all')
        setStatusFilter('all')
        setActiveTab('all')
        setPagination(prev => ({ ...prev, page: 1 }))
    }

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= pagination.pages) {
            setPagination(prev => ({ ...prev, page }))
        }
    }

    const hasActiveFilters = searchTerm || typeFilter !== 'all' || statusFilter !== 'all' || activeTab !== 'all'

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (loading && partners.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">Chargement des partenaires...</p>
                </div>
            </div>
        )
    }

    return (
        <>
            {/* ─── DIALOGUE SUPPRESSION ────────────────────────────────────── */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="w-5 h-5" />
                            Supprimer le partenaire
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer le partenaire{' '}
                            <strong className="text-[#010B40]">"{selectedPartner?.name}"</strong> ?
                            <br />
                            Cette action est irréversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-500 text-white hover:bg-red-600"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* ─── DIALOGUE FORMULAIRE ────────────────────────────────────── */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-[#F13544]/10 flex items-center justify-center">
                                {editingPartner ? <Edit className="w-5 h-5 text-[#F13544]" /> : <Plus className="w-5 h-5 text-[#F13544]" />}
                            </div>
                            <DialogTitle className="text-xl">
                                {editingPartner ? 'Modifier le partenaire' : 'Ajouter un partenaire'}
                            </DialogTitle>
                        </div>
                        <DialogDescription>
                            {editingPartner ? 'Mettez à jour les informations du partenaire' : 'Créez un nouveau partenaire'}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-5 mt-4">
                        <div>
                            <Label className="text-sm font-medium">Nom du partenaire *</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Ex: UNESCO"
                                className="mt-1 rounded-lg"
                                required
                            />
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Type de partenaire *</Label>
                            <Select 
                                value={formData.type} 
                                onValueChange={(value) => setFormData({ ...formData, type: value })}
                            >
                                <SelectTrigger className="mt-1 rounded-lg">
                                    <SelectValue placeholder="Sélectionner un type" />
                                </SelectTrigger>
                                <SelectContent>
                                    {PARTNER_TYPES.map((type) => {
                                        const Icon = type.icon
                                        return (
                                            <SelectItem key={type.value} value={type.value}>
                                                <div className="flex items-center gap-2">
                                                    <Icon className="w-4 h-4" style={{ color: type.color }} />
                                                    <span>{type.label}</span>
                                                </div>
                                            </SelectItem>
                                        )
                                    })}
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Description *</Label>
                            <Textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Description du partenaire et de son engagement..."
                                rows={3}
                                className="mt-1 rounded-lg resize-none"
                                required
                            />
                            <p className="text-xs text-gray-400 mt-1">
                                {formData.description.length}/500 caractères
                            </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label className="text-sm font-medium">Logo / Icône</Label>
                                <Input
                                    value={formData.logo}
                                    onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                                    placeholder="URL du logo ou emoji"
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Site web</Label>
                                <Input
                                    value={formData.website}
                                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                    placeholder="https://..."
                                    className="mt-1 rounded-lg"
                                    type="url"
                                />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label className="text-sm font-medium">Email</Label>
                                <Input
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    placeholder="contact@partenaire.com"
                                    className="mt-1 rounded-lg"
                                    type="email"
                                />
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Téléphone</Label>
                                <Input
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+261 34 12 345 67"
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Adresse</Label>
                            <Input
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                placeholder="Antananarivo, Madagascar"
                                className="mt-1 rounded-lg"
                            />
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <Label className="text-sm font-medium">Ordre d'affichage</Label>
                                <Input
                                    type="number"
                                    value={formData.order}
                                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                                    className="mt-1 rounded-lg"
                                    min={0}
                                />
                            </div>
                        </div>

                        <div className="space-y-3 p-4 bg-gray-50 rounded-xl">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">Partenaire actif</p>
                                    <p className="text-xs text-gray-400">Visible sur le site</p>
                                </div>
                                <Switch
                                    checked={formData.isActive}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                                />
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">Mettre en avant</p>
                                    <p className="text-xs text-gray-400">Affiché à la une</p>
                                </div>
                                <Switch
                                    checked={formData.isFeatured}
                                    onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                                />
                            </div>
                        </div>

                        <DialogFooter className="gap-2 mt-6">
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="rounded-xl">
                                Annuler
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-[#F13544] hover:bg-[#F13544]/90 rounded-xl"
                            >
                                {submitting ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4 mr-2" />
                                )}
                                {editingPartner ? 'Mettre à jour' : 'Ajouter'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* ─── PAGE PRINCIPALE ──────────────────────────────────────────── */}

            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50/30 p-6 space-y-6">
                
                {/* ─── HEADER ───────────────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl p-8 text-white"
                    style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)` }}
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                    <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.1)_0px,transparent_60%)]" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Hand className="w-4 h-4 text-white/80" />
                                <span className="text-sm font-medium text-white/80">Administration · Partenaires</span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold">Gestion des partenaires</h1>
                            <p className="text-white/70 mt-2">
                                {pagination.total} partenaire{pagination.total !== 1 ? 's' : ''} au total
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
                            <Button
                                onClick={openCreateDialog}
                                className="bg-white text-[#010B40] hover:bg-white/90 shadow-lg font-semibold rounded-xl"
                            >
                                <Plus className="w-4 h-4 mr-2" />
                                Ajouter un partenaire
                            </Button>
                        </div>
                    </div>
                </motion.div>

                {/* ─── STATS ────────────────────────────────────────────────── */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <StatCard 
                        title="Total partenaires" 
                        value={stats?.total || 0} 
                        icon={Hand}
                        color={NAVY}
                        subtitle="Tous confondus"
                    />
                    <StatCard 
                        title="Partenaires actifs" 
                        value={stats?.active || 0} 
                        icon={CheckCircle}
                        color="#10B981"
                        subtitle={`${stats?.inactive || 0} inactifs`}
                    />
                    <StatCard 
                        title="À la une" 
                        value={stats?.featured || 0} 
                        icon={Star}
                        color="#F59E0B"
                        subtitle="Mis en avant"
                    />
                    <StatCard 
                        title="Types" 
                        value={stats?.byType?.length || 0} 
                        icon={Building2}
                        color="#8B5CF6"
                        subtitle="Catégories différentes"
                        trend="+2 nouveaux"
                    />
                </div>

                {/* ─── RÉPARTITION PAR TYPE ────────────────────────────────── */}
                {stats?.byType && stats.byType.length > 0 && (
                    <div className="flex flex-wrap gap-3 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                            <Filter className="w-3.5 h-3.5" />
                            Répartition :
                        </span>
                        {stats.byType.map((item, index) => {
                            const typeInfo = PARTNER_TYPES.find(t => t.value === item.type)
                            const Icon = typeInfo?.icon || Building2
                            return (
                                <Badge 
                                    key={index}
                                    className="px-3 py-1.5"
                                    style={{ 
                                        backgroundColor: `${typeInfo?.color || '#6B7280'}15`, 
                                        color: typeInfo?.color || '#6B7280' 
                                    }}
                                >
                                    <Icon className="w-3 h-3 mr-1" />
                                    {typeInfo?.label || item.type}: <strong className="ml-1">{item.count}</strong>
                                </Badge>
                            )
                        })}
                    </div>
                )}

                {/* ─── TABS ─────────────────────────────────────────────────── */}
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
                            <TabsTrigger value="active" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white transition-all">
                                Actifs
                            </TabsTrigger>
                            <TabsTrigger value="inactive" className="rounded-lg data-[state=active]:bg-gray-500 data-[state=active]:text-white transition-all">
                                Inactifs
                            </TabsTrigger>
                            <TabsTrigger value="featured" className="rounded-lg data-[state=active]:bg-yellow-500 data-[state=active]:text-white transition-all">
                                <Star className="w-3 h-3 mr-1" />
                                À la une
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </motion.div>

                {/* ─── FILTRES ───────────────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <CardContent className="p-5">
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-[200px]">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            placeholder="Rechercher un partenaire..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10 rounded-xl border-gray-200 focus:border-[#F13544] focus:ring-[#F13544] transition-all"
                                        />
                                    </div>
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
                                            {[searchTerm, typeFilter !== 'all', statusFilter !== 'all', activeTab !== 'all'].filter(Boolean).length}
                                        </Badge>
                                    )}
                                </Button>

                                {hasActiveFilters && (
                                    <Button variant="ghost" onClick={resetFilters} className="text-[#F13544] hover:text-[#F13544]/80 hover:bg-[#F13544]/10 rounded-xl">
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
                                            <label className="block text-xs font-medium text-gray-500 mb-1.5">Type</label>
                                            <Select value={typeFilter} onValueChange={setTypeFilter}>
                                                <SelectTrigger className="rounded-lg">
                                                    <SelectValue placeholder="Tous les types" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">Tous les types</SelectItem>
                                                    {PARTNER_TYPES.map((type) => {
                                                        const Icon = type.icon
                                                        return (
                                                            <SelectItem key={type.value} value={type.value}>
                                                                <div className="flex items-center gap-2">
                                                                    <Icon className="w-4 h-4" style={{ color: type.color }} />
                                                                    {type.label}
                                                                </div>
                                                            </SelectItem>
                                                        )
                                                    })}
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
                                                    {STATUS_FILTERS.map((filter) => (
                                                        <SelectItem key={filter.value} value={filter.value}>
                                                            {filter.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* ─── GRILLE PARTENAIRES ──────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    {partners.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
                                <Hand className="w-12 h-12 text-gray-300" />
                            </div>
                            <h3 className="text-xl font-bold text-[#010B40] mb-2">Aucun partenaire trouvé</h3>
                            <p className="text-gray-500 mb-6">
                                {hasActiveFilters ? 'Essayez de modifier vos filtres' : 'Commencez par ajouter votre premier partenaire'}
                            </p>
                            {hasActiveFilters ? (
                                <Button onClick={resetFilters} variant="outline" className="border-[#F13544] text-[#F13544] hover:bg-[#F13544] hover:text-white rounded-xl">
                                    Réinitialiser les filtres
                                </Button>
                            ) : (
                                <Button onClick={openCreateDialog} className="bg-[#F13544] hover:bg-[#F13544]/90 text-white rounded-xl">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Ajouter un partenaire
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {partners.map((partner, index) => (
                                <PartnerCard
                                    key={partner._id}
                                    partner={partner}
                                    index={index}
                                    onEdit={openEditDialog}
                                    onDelete={openDeleteDialog}
                                    onToggleActive={handleToggleActive}
                                    onToggleFeatured={handleToggleFeatured}
                                />
                            ))}
                        </div>
                    )}
                </motion.div>

                {/* ─── PAGINATION ───────────────────────────────────────────── */}
                {pagination.pages > 1 && !loading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl p-4 shadow-lg border border-gray-100"
                    >
                        <p className="text-sm text-gray-500">
                            Affichage de <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> à{' '}
                            <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> sur{' '}
                            <strong>{pagination.total}</strong> partenaires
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
                    </motion.div>
                )}
            </div>
        </>
    )
}