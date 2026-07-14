// src/app/(admin)/admin/formations/[slug]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowLeft, Edit, Trash2, Save, X, Plus, Calendar, Clock, Users,
    DollarSign, BookOpen, Target, Award, CheckCircle, Play, Video,
    FileText, Settings, Eye, Globe, Lock, Star, TrendingUp, Download,
    Printer, Share2, AlertCircle, Loader2, ChevronRight, ChevronLeft,
    MapPin, GraduationCap, Tag, Gift, BadgePercent, CreditCard,
    MessageCircle, Mail, Phone, UserCheck, UserX, Filter, RefreshCw
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Progress } from '@/components/ui/progress'
import { formatDate, formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { formationsService } from '@/services/formations.service'
import { sessionsService } from '@/services/sessions.service'
import type { Formation, FormationSession } from '@/types/formation.types'

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const CATEGORIES = [
    { value: 'programmation', label: 'Programmation', icon: '💻' },
    { value: 'data', label: 'Data Science', icon: '📊' },
    { value: 'cybersecurite', label: 'Cybersécurité', icon: '🔒' },
    { value: 'cloud', label: 'Cloud & DevOps', icon: '☁️' },
    { value: 'marketing', label: 'Marketing Digital', icon: '📈' },
    { value: 'design', label: 'Design', icon: '🎨' },
    { value: 'ia', label: 'Intelligence Artificielle', icon: '🤖' },
    { value: 'mobile', label: 'Développement Mobile', icon: '📱' },
]

const LEVELS = [
    { value: 'debutant', label: 'Débutant', icon: '🌱' },
    { value: 'intermediaire', label: 'Intermédiaire', icon: '⚡' },
    { value: 'avance', label: 'Avancé', icon: '🚀' },
    { value: 'expert', label: 'Expert', icon: '🏆' },
]

const SESSION_STATUS = {
    planifiee: { label: 'Planifiée', color: 'bg-blue-100 text-blue-700 border-blue-200' },
    en_cours: { label: 'En cours', color: 'bg-green-100 text-green-700 border-green-200' },
    terminee: { label: 'Terminée', color: 'bg-gray-100 text-gray-700 border-gray-200' },
    annulee: { label: 'Annulée', color: 'bg-red-100 text-red-700 border-red-200' },
    complete: { label: 'Complète', color: 'bg-amber-100 text-amber-700 border-amber-200' },
}

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

function StatsCard({ icon: Icon, label, value, color, subtitle }: { icon: any; label: string; value: string | number; color: string; subtitle?: string }) {
    return (
        <Card className="border-0 shadow-sm hover:shadow-md transition-all duration-300">
            <CardContent className="p-5">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
                        <p className="text-2xl font-bold text-[#010B40]">{value}</p>
                        {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
                    </div>
                    <div className={`rounded-xl ${color} p-3 text-white shadow-lg`}>
                        <Icon className="h-5 w-5" />
                    </div>
                </div>
                <Progress value={65} className="h-1 mt-4 bg-gray-100" />
            </CardContent>
        </Card>
    )
}

function SessionCard({ session, onEdit, onDelete }: { session: FormationSession; onEdit: () => void; onDelete: () => void }) {
    const status = SESSION_STATUS[session.status as keyof typeof SESSION_STATUS] || SESSION_STATUS.planifiee
    const currentStudents = session.currentStudents || 0
    const maxStudents = session.maxStudents || 0
    const fillPercent = maxStudents > 0 ? (currentStudents / maxStudents) * 100 : 0

    const getLocationText = (location: any) => {
        if (!location) return 'Lieu non spécifié'
        if (typeof location === 'string') return location
        if (location.city) return location.city
        if (location.type === 'en_ligne') return '📹 En ligne'
        if (location.type === 'physique') return '🏢 Présentiel'
        if (location.type === 'hybride') return '💻 Hybride'
        return 'Lieu non spécifié'
    }

    return (
        <Card className="border border-gray-100 hover:shadow-md transition-all duration-300">
            <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <h4 className="font-semibold text-[#010B40]">{session.title || `Session du ${formatDate(session.startDate)}`}</h4>
                            <Badge className={status.color}>{status.label}</Badge>
                            {fillPercent >= 90 && session.status !== 'complete' && (
                                <Badge variant="outline" className="text-red-600 border-red-300">
                                    <AlertCircle className="h-3 w-3 mr-1" />
                                    Presque pleine
                                </Badge>
                            )}
                        </div>
                        {session.description && (
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{session.description}</p>
                        )}
                        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1.5">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDate(session.startDate)} - {formatDate(session.endDate)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <MapPin className="h-4 w-4" />
                                <span>{getLocationText(session.location)}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                                <Users className="h-4 w-4" />
                                <span>{currentStudents}/{maxStudents} places</span>
                            </div>
                            {session.price && session.price > 0 && (
                                <div className="flex items-center gap-1.5">
                                    <CreditCard className="h-4 w-4" />
                                    <span>{session.price.toLocaleString()} Ar</span>
                                </div>
                            )}
                        </div>
                        <div className="mt-3 w-48">
                            <div className="flex justify-between text-xs mb-1">
                                <span className="text-gray-400">Remplissage</span>
                                <span className={`font-semibold ${fillPercent >= 90 ? 'text-red-600' : fillPercent >= 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                    {Math.round(fillPercent)}%
                                </span>
                            </div>
                            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-700 ${
                                        fillPercent >= 90 ? 'bg-red-500' : 
                                        fillPercent >= 70 ? 'bg-amber-500' : 
                                        'bg-emerald-500'
                                    }`}
                                    style={{ width: `${fillPercent}%` }}
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                        <Button size="sm" variant="ghost" onClick={onEdit} className="hover:bg-indigo-50 hover:text-indigo-600">
                            <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={onDelete} className="hover:bg-red-50 hover:text-red-600">
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function FormationDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { user } = useAuth()
    const slug = params.slug as string

    const [formation, setFormation] = useState<Formation | null>(null)
    const [sessions, setSessions] = useState<FormationSession[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
    const [editingSession, setEditingSession] = useState<FormationSession | null>(null)
    const [activeTab, setActiveTab] = useState('overview')
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        content: '',
        category: '',
        level: '',
        duration: '',
        price: '',
        isFree: false,
        isPublished: false,
        isFeatured: false,
        prerequisites: [] as string[],
        objectives: [] as string[],
    })
    const [sessionForm, setSessionForm] = useState({
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        maxStudents: 30,
        price: '',
        isFree: false,
        location: {
            type: 'physique' as const,
            address: '',
            city: '',
            onlineLink: '',
            platform: '',
        },
        status: 'planifiee' as const,
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')
    const canDelete = ['admin', 'super_admin'].includes(user?.role || '')

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadData = useCallback(async () => {
        if (!slug) return
        setIsLoading(true)
        try {
            const formationData = await formationsService.getFormationBySlug(slug)
            setFormation(formationData)
            setFormData({
                title: formationData.title,
                description: formationData.description,
                content: formationData.content || '',
                category: formationData.category,
                level: formationData.level,
                duration: formationData.duration,
                price: formationData.price?.amount?.toString() || '0',
                isFree: formationData.price?.isFree || false,
                isPublished: formationData.isPublished || false,
                isFeatured: formationData.isFeatured || false,
                prerequisites: formationData.prerequisites || [],
                objectives: formationData.objectives || [],
            })

            const sessionsData = await sessionsService.getFormationSessions(formationData._id)
            setSessions(sessionsData || [])
        } catch (error) {
            console.error('Error loading formation:', error)
            toast.error('Erreur lors du chargement de la formation')
            router.push('/admin/formations')
        } finally {
            setIsLoading(false)
        }
    }, [slug, router])

    useEffect(() => {
        loadData()
    }, [loadData])

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handleUpdate = async () => {
        if (!formation) return
        setIsSubmitting(true)
        try {
            const updateData = {
                title: formData.title,
                description: formData.description,
                content: formData.content,
                category: formData.category,
                level: formData.level,
                duration: formData.duration,
                price: { amount: parseInt(formData.price) || 0, isFree: formData.isFree, currency: 'Ar' },
                isPublished: formData.isPublished,
                isFeatured: formData.isFeatured,
                prerequisites: formData.prerequisites,
                objectives: formData.objectives,
            }
            await formationsService.updateFormation(formation._id, updateData)
            toast.success('Formation mise à jour avec succès')
            setIsEditing(false)
            loadData()
        } catch (error) {
            console.error('Update error:', error)
            toast.error('Erreur lors de la mise à jour')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDelete = async () => {
        if (!formation) return
        setIsSubmitting(true)
        try {
            await formationsService.deleteFormation(formation._id)
            toast.success('Formation supprimée avec succès')
            router.push('/admin/formations')
        } catch (error) {
            console.error('Delete error:', error)
            toast.error('Erreur lors de la suppression')
        } finally {
            setIsSubmitting(false)
            setIsDeleteDialogOpen(false)
        }
    }

    const handleTogglePublish = async () => {
        if (!formation) return
        try {
            await formationsService.updateFormation(formation._id, { isPublished: !formation.isPublished })
            toast.success(formation.isPublished ? 'Formation dépubliée' : 'Formation publiée')
            loadData()
        } catch (error) {
            console.error('Toggle publish error:', error)
            toast.error('Erreur lors de l\'opération')
        }
    }

    const handleToggleFeature = async () => {
        if (!formation) return
        try {
            await formationsService.updateFormation(formation._id, { isFeatured: !formation.isFeatured })
            toast.success(formation.isFeatured ? 'Retiré des favoris' : 'Mis en avant')
            loadData()
        } catch (error) {
            console.error('Toggle feature error:', error)
            toast.error('Erreur lors de l\'opération')
        }
    }

    const handleSessionSubmit = async () => {
        if (!formation) return
        setIsSubmitting(true)
        try {
            const sessionData = {
                ...sessionForm,
                formation: formation._id,
                price: sessionForm.isFree ? 0 : parseInt(sessionForm.price) || 0,
                currentStudents: editingSession?.currentStudents || 0,
            }
            
            if (editingSession) {
                await sessionsService.updateSession(editingSession._id, sessionData)
                toast.success('Session mise à jour avec succès')
            } else {
                await sessionsService.createSession(sessionData)
                toast.success('Session créée avec succès')
            }
            setIsSessionDialogOpen(false)
            setEditingSession(null)
            resetSessionForm()
            loadData()
        } catch (error) {
            console.error('Session error:', error)
            toast.error('Erreur lors de l\'enregistrement de la session')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleDeleteSession = async (sessionId: string) => {
        if (!confirm('Supprimer cette session ?')) return
        try {
            await sessionsService.deleteSession(sessionId)
            toast.success('Session supprimée avec succès')
            loadData()
        } catch (error) {
            console.error('Delete session error:', error)
            toast.error('Erreur lors de la suppression')
        }
    }

    const resetSessionForm = () => {
        setSessionForm({
            title: '',
            description: '',
            startDate: '',
            endDate: '',
            maxStudents: 30,
            price: '',
            isFree: false,
            location: { type: 'physique', address: '', city: '', onlineLink: '', platform: '' },
            status: 'planifiee',
        })
    }

    const openEditSession = (session: FormationSession) => {
        setEditingSession(session)
        setSessionForm({
            title: session.title || '',
            description: session.description || '',
            startDate: session.startDate?.split('T')[0] || '',
            endDate: session.endDate?.split('T')[0] || '',
            maxStudents: session.maxStudents || 30,
            price: session.price?.toString() || '',
            isFree: session.isFree || false,
            location: session.location || { type: 'physique', address: '', city: '', onlineLink: '', platform: '' },
            status: session.status || 'planifiee',
        })
        setIsSessionDialogOpen(true)
    }

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement de la formation...</p>
                </div>
            </div>
        )
    }

    if (!formation) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] gap-4">
                <AlertCircle className="h-16 w-16 text-gray-400" />
                <h2 className="text-xl font-bold text-gray-700">Formation non trouvée</h2>
                <p className="text-gray-500">La formation que vous recherchez n'existe pas.</p>
                <Link href="/admin/formations">
                    <Button className="bg-[#F13544] hover:bg-[#F13544]/80">
                        Retour à la liste
                    </Button>
                </Link>
            </div>
        )
    }

    const totalStudents = formation.stats?.students || 0
    const totalSessions = sessions.length
    const isFree = formation.price?.isFree || false
    const price = formation.price?.amount || 0

    return (
        <div className="space-y-6 p-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen">
            {/* ─── HEADER ───────────────────────────────────────────────────── */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/admin/formations">
                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-[#F13544]">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour
                        </Button>
                    </Link>
                    <div>
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-2xl font-bold text-[#010B40]">
                                {isEditing ? 'Modifier la formation' : formation.title}
                            </h1>
                            {formation.isFeatured && (
                                <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-300">
                                    <Star className="mr-1 h-3 w-3 fill-yellow-500" />
                                    À la une
                                </Badge>
                            )}
                            {formation.isPublished ? (
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-300">
                                    <Globe className="mr-1 h-3 w-3" />
                                    Publié
                                </Badge>
                            ) : (
                                <Badge className="bg-amber-500/10 text-amber-600 border-amber-300">
                                    <EyeOff className="mr-1 h-3 w-3" />
                                    Brouillon
                                </Badge>
                            )}
                            {isFree ? (
                                <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-300">
                                    <Gift className="mr-1 h-3 w-3" />
                                    Gratuit
                                </Badge>
                            ) : (
                                <Badge className="bg-blue-500/10 text-blue-600 border-blue-300">
                                    <CreditCard className="mr-1 h-3 w-3" />
                                    {price.toLocaleString()} Ar
                                </Badge>
                            )}
                        </div>
                        <p className="text-gray-500 mt-1">{formation.category} · {formation.level}</p>
                    </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                    {canEdit && !isEditing && (
                        <>
                            <Button variant="outline" onClick={() => setIsEditing(true)} className="border-indigo-200 text-indigo-600 hover:bg-indigo-50">
                                <Edit className="mr-2 h-4 w-4" />
                                Modifier
                            </Button>
                            <Button variant="outline" onClick={handleTogglePublish} className="border-emerald-200 text-emerald-600 hover:bg-emerald-50">
                                {formation.isPublished ? (
                                    <><EyeOff className="mr-2 h-4 w-4" />Dépublier</>
                                ) : (
                                    <><Globe className="mr-2 h-4 w-4" />Publier</>
                                )}
                            </Button>
                            <Button variant="outline" onClick={handleToggleFeature} className="border-yellow-200 text-yellow-600 hover:bg-yellow-50">
                                <Star className="mr-2 h-4 w-4" />
                                {formation.isFeatured ? 'Retirer la une' : 'Mettre en avant'}
                            </Button>
                            {canDelete && (
                                <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Supprimer
                                </Button>
                            )}
                        </>
                    )}
                    {isEditing && (
                        <>
                            <Button variant="outline" onClick={() => setIsEditing(false)}>
                                <X className="mr-2 h-4 w-4" />
                                Annuler
                            </Button>
                            <Button onClick={handleUpdate} className="bg-[#F13544] hover:bg-[#F13544]/90" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="mr-2 h-4 w-4" />
                                )}
                                Enregistrer
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* ─── STATS ────────────────────────────────────────────────────── */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard icon={Users} label="Étudiants inscrits" value={totalStudents} color="bg-blue-500" subtitle={`${totalStudents > 0 ? totalStudents : 'Aucun'} inscrit`} />
                <StatsCard icon={Calendar} label="Sessions" value={totalSessions} color="bg-purple-500" subtitle={`${totalSessions > 0 ? totalSessions : 'Aucune'} session`} />
                <StatsCard icon={Clock} label="Durée" value={formation.duration} color="bg-green-500" subtitle="Formation continue" />
                <StatsCard icon={Tag} label="Prix" value={isFree ? 'Gratuit' : `${price.toLocaleString()} Ar`} color="bg-orange-500" subtitle={isFree ? '100% gratuit' : 'Payant'} />
            </div>

            {/* ─── TABS ──────────────────────────────────────────────────────── */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="bg-white border border-gray-100 shadow-sm rounded-xl p-1">
                    <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        Aperçu
                    </TabsTrigger>
                    <TabsTrigger value="content" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        Contenu
                    </TabsTrigger>
                    <TabsTrigger value="sessions" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        Sessions ({totalSessions})
                    </TabsTrigger>
                    <TabsTrigger value="students" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        Étudiants ({totalStudents})
                    </TabsTrigger>
                </TabsList>

                {/* ─── OVERVIEW TAB ──────────────────────────────────────────── */}
                <TabsContent value="overview" className="space-y-4">
                    <Card className="border-0 shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-[#F13544]" />
                                Description
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isEditing ? (
                                <Textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={5}
                                    className="w-full rounded-xl resize-none"
                                    placeholder="Description détaillée de la formation..."
                                />
                            ) : (
                                <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                                    {formation.description || 'Aucune description disponible.'}
                                </p>
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid gap-4 md:grid-cols-2">
                        {/* Objectifs */}
                        <Card className="border-0 shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5 text-[#F13544]" />
                                    Objectifs
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {isEditing ? (
                                    <div className="space-y-2">
                                        {formData.objectives.map((obj, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <Input
                                                    value={obj}
                                                    onChange={(e) => {
                                                        const newObjectives = [...formData.objectives]
                                                        newObjectives[idx] = e.target.value
                                                        setFormData({ ...formData, objectives: newObjectives })
                                                    }}
                                                    placeholder="Objectif..."
                                                    className="rounded-lg"
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setFormData({ ...formData, objectives: formData.objectives.filter((_, i) => i !== idx) })
                                                    }}
                                                    className="text-red-500"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setFormData({ ...formData, objectives: [...formData.objectives, ''] })}
                                            className="rounded-lg"
                                        >
                                            <Plus className="mr-1 h-3 w-3" /> Ajouter un objectif
                                        </Button>
                                    </div>
                                ) : (
                                    <ul className="space-y-2">
                                        {formation.objectives?.map((obj, idx) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                                                <span className="text-gray-600">{obj}</span>
                                            </li>
                                        ))}
                                        {(!formation.objectives || formation.objectives.length === 0) && (
                                            <p className="text-gray-400 text-sm italic">Aucun objectif défini</p>
                                        )}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>

                        {/* Prérequis */}
                        <Card className="border-0 shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Award className="h-5 w-5 text-[#F13544]" />
                                    Prérequis
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {isEditing ? (
                                    <div className="space-y-2">
                                        {formData.prerequisites.map((pre, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <Input
                                                    value={pre}
                                                    onChange={(e) => {
                                                        const newPrereqs = [...formData.prerequisites]
                                                        newPrereqs[idx] = e.target.value
                                                        setFormData({ ...formData, prerequisites: newPrereqs })
                                                    }}
                                                    placeholder="Prérequis..."
                                                    className="rounded-lg"
                                                />
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => {
                                                        setFormData({ ...formData, prerequisites: formData.prerequisites.filter((_, i) => i !== idx) })
                                                    }}
                                                    className="text-red-500"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setFormData({ ...formData, prerequisites: [...formData.prerequisites, ''] })}
                                            className="rounded-lg"
                                        >
                                            <Plus className="mr-1 h-3 w-3" /> Ajouter un prérequis
                                        </Button>
                                    </div>
                                ) : (
                                    <ul className="space-y-2">
                                        {formation.prerequisites?.map((pre, idx) => (
                                            <li key={idx} className="flex items-start gap-2">
                                                <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                                <span className="text-gray-600">{pre}</span>
                                            </li>
                                        ))}
                                        {(!formation.prerequisites || formation.prerequisites.length === 0) && (
                                            <p className="text-gray-400 text-sm italic">Aucun prérequis défini</p>
                                        )}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Informations générales */}
                    <Card className="border-0 shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="h-5 w-5 text-[#F13544]" />
                                Informations générales
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wider">Catégorie</Label>
                                    {isEditing ? (
                                        <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                                            <SelectTrigger className="mt-1 rounded-lg">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.icon} {c.label}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <p className="mt-1 text-gray-700 font-medium">
                                            {CATEGORIES.find(c => c.value === formation.category)?.icon} {CATEGORIES.find(c => c.value === formation.category)?.label || formation.category}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wider">Niveau</Label>
                                    {isEditing ? (
                                        <Select value={formData.level} onValueChange={(v) => setFormData({ ...formData, level: v })}>
                                            <SelectTrigger className="mt-1 rounded-lg">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {LEVELS.map(l => <SelectItem key={l.value} value={l.value}>{l.icon} {l.label}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <p className="mt-1 text-gray-700 font-medium">
                                            {LEVELS.find(l => l.value === formation.level)?.icon} {LEVELS.find(l => l.value === formation.level)?.label || formation.level}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wider">Durée</Label>
                                    {isEditing ? (
                                        <Input
                                            value={formData.duration}
                                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                            className="mt-1 rounded-lg"
                                            placeholder="3 mois"
                                        />
                                    ) : (
                                        <p className="mt-1 text-gray-700 font-medium">{formation.duration}</p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wider">Prix</Label>
                                    {isEditing ? (
                                        <div className="space-y-2 mt-1">
                                            <Input
                                                type="number"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                                disabled={formData.isFree}
                                                placeholder="150000"
                                                className="rounded-lg"
                                            />
                                            <div className="flex items-center gap-2">
                                                <Switch
                                                    checked={formData.isFree}
                                                    onCheckedChange={(c) => setFormData({ ...formData, isFree: c, price: c ? '0' : formData.price })}
                                                />
                                                <Label className="cursor-pointer text-sm">Formation gratuite</Label>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-1 text-gray-700 font-medium">
                                            {isFree ? (
                                                <span className="text-emerald-600 flex items-center gap-1">
                                                    <Gift className="h-4 w-4" /> Gratuit
                                                </span>
                                            ) : (
                                                `${price.toLocaleString()} Ar`
                                            )}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ─── CONTENT TAB ──────────────────────────────────────────── */}
                <TabsContent value="content">
                    <Card className="border-0 shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <BookOpen className="h-5 w-5 text-[#F13544]" />
                                Contenu détaillé
                            </CardTitle>
                            <p className="text-sm text-gray-500">Programme complet, modules et leçons</p>
                        </CardHeader>
                        <CardContent>
                            {isEditing ? (
                                <Textarea
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    rows={15}
                                    className="font-mono text-sm rounded-xl resize-none"
                                    placeholder="Contenu détaillé de la formation (HTML supporté)..."
                                />
                            ) : (
                                <div className="prose max-w-none" dangerouslySetInnerHTML={{ 
                                    __html: formation.content || '<p class="text-gray-400 italic">Aucun contenu détaillé disponible pour le moment.</p>' 
                                }} />
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* ─── SESSIONS TAB ─────────────────────────────────────────── */}
                <TabsContent value="sessions">
                    <div className="flex justify-end mb-4">
                        {canEdit && (
                            <Button
                                onClick={() => {
                                    setEditingSession(null)
                                    resetSessionForm()
                                    setIsSessionDialogOpen(true)
                                }}
                                className="bg-[#F13544] hover:bg-[#F13544]/90"
                            >
                                <Plus className="mr-2 h-4 w-4" />
                                Nouvelle session
                            </Button>
                        )}
                    </div>
                    <div className="space-y-3">
                        {sessions.length === 0 ? (
                            <Card className="border-0 shadow-sm">
                                <CardContent className="py-16 text-center">
                                    <Calendar className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                                    <p className="text-gray-500 font-medium">Aucune session planifiée</p>
                                    <p className="text-sm text-gray-400 mt-1">Commencez par créer la première session</p>
                                    {canEdit && (
                                        <Button
                                            variant="link"
                                            className="mt-4 text-[#F13544]"
                                            onClick={() => {
                                                setEditingSession(null)
                                                resetSessionForm()
                                                setIsSessionDialogOpen(true)
                                            }}
                                        >
                                            Créer la première session
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ) : (
                            sessions.map((session) => (
                                <SessionCard
                                    key={session._id}
                                    session={session}
                                    onEdit={() => openEditSession(session)}
                                    onDelete={() => handleDeleteSession(session._id)}
                                />
                            ))
                        )}
                    </div>
                </TabsContent>

                {/* ─── STUDENTS TAB ─────────────────────────────────────────── */}
                <TabsContent value="students">
                    <Card className="border-0 shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <GraduationCap className="h-5 w-5 text-[#F13544]" />
                                Liste des étudiants inscrits
                            </CardTitle>
                            <p className="text-sm text-gray-500">Gérez les inscriptions à cette formation</p>
                        </CardHeader>
                        <CardContent>
                            {totalStudents === 0 ? (
                                <div className="text-center py-16">
                                    <Users className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                                    <p className="text-gray-500 font-medium">Aucun étudiant inscrit</p>
                                    <p className="text-sm text-gray-400 mt-1">Les étudiants apparaîtront ici après leur inscription</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead>
                                            <tr className="border-b border-gray-100 bg-gray-50/50">
                                                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-400 px-4 py-3">Étudiant</th>
                                                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-400 px-4 py-3">Email</th>
                                                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-400 px-4 py-3">Statut</th>
                                                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-400 px-4 py-3">Progression</th>
                                                <th className="text-left text-xs font-bold uppercase tracking-wider text-gray-400 px-4 py-3">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {/* Données mockées pour la démonstration */}
                                            {[
                                                { name: 'Jean Dupont', email: 'jean@email.com', status: 'Actif', progress: 75 },
                                                { name: 'Marie Ranaivo', email: 'marie@email.com', status: 'En attente', progress: 30 },
                                                { name: 'Tiana Andrian', email: 'tiana@email.com', status: 'Actif', progress: 90 },
                                            ].map((student, idx) => (
                                                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#010B40] to-[#F13544] flex items-center justify-center text-white text-xs font-bold">
                                                                {student.name.split(' ').map(n => n[0]).join('')}
                                                            </div>
                                                            <span className="font-medium text-gray-700">{student.name}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-600">{student.email}</td>
                                                    <td className="px-4 py-3">
                                                        <Badge className={student.status === 'Actif' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>
                                                            {student.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-3">
                                                            <Progress value={student.progress} className="w-24 h-2" />
                                                            <span className="text-sm font-semibold text-[#F13544]">{student.progress}%</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex gap-1">
                                                            <Button size="sm" variant="ghost" className="hover:bg-blue-50 hover:text-blue-600">
                                                                <Eye className="h-4 w-4" />
                                                            </Button>
                                                            <Button size="sm" variant="ghost" className="hover:bg-green-50 hover:text-green-600">
                                                                <Mail className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* ─── DIALOGUE SUPPRESSION ────────────────────────────────────── */}
            <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <DialogContent className="rounded-2xl max-w-md">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                <Trash2 className="w-5 h-5 text-red-500" />
                            </div>
                            <DialogTitle className="text-xl">Supprimer la formation</DialogTitle>
                        </div>
                        <DialogDescription className="text-gray-600">
                            Êtes-vous sûr de vouloir supprimer définitivement la formation{' '}
                            <strong className="text-[#010B40]">"{formation.title}"</strong> ?
                            <br />
                            Cette action est irréversible et supprimera toutes les données associées.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                        <p className="text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Cette action est irréversible. Toutes les sessions et inscriptions seront supprimées.
                        </p>
                    </div>
                    <DialogFooter className="gap-2 mt-4">
                        <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="rounded-xl">
                            Annuler
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={isSubmitting}
                            className="bg-red-500 text-white hover:bg-red-600 rounded-xl"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Supprimer définitivement
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* ─── DIALOGUE SESSION ────────────────────────────────────────── */}
            <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
                <DialogContent className="rounded-2xl max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-[#F13544]/10 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-[#F13544]" />
                            </div>
                            <DialogTitle className="text-xl">
                                {editingSession ? 'Modifier la session' : 'Nouvelle session'}
                            </DialogTitle>
                        </div>
                        <DialogDescription>
                            {editingSession ? 'Mettez à jour les détails de la session' : 'Planifiez une nouvelle session de formation'}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 mt-4">
                        <div>
                            <Label className="text-sm font-medium">Titre de la session</Label>
                            <Input
                                value={sessionForm.title}
                                onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })}
                                placeholder="Ex: Session Septembre 2024"
                                className="mt-1 rounded-lg"
                            />
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Description</Label>
                            <Textarea
                                value={sessionForm.description}
                                onChange={(e) => setSessionForm({ ...sessionForm, description: e.target.value })}
                                rows={2}
                                placeholder="Description de la session..."
                                className="mt-1 rounded-lg resize-none"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-sm font-medium">Date début</Label>
                                <Input
                                    type="date"
                                    value={sessionForm.startDate}
                                    onChange={(e) => setSessionForm({ ...sessionForm, startDate: e.target.value })}
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Date fin</Label>
                                <Input
                                    type="date"
                                    value={sessionForm.endDate}
                                    onChange={(e) => setSessionForm({ ...sessionForm, endDate: e.target.value })}
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-sm font-medium">Places max</Label>
                                <Input
                                    type="number"
                                    value={sessionForm.maxStudents}
                                    onChange={(e) => setSessionForm({ ...sessionForm, maxStudents: parseInt(e.target.value) || 0 })}
                                    className="mt-1 rounded-lg"
                                    min={1}
                                />
                            </div>
                            <div>
                                <Label className="text-sm font-medium">Statut</Label>
                                <Select
                                    value={sessionForm.status}
                                    onValueChange={(v) => setSessionForm({ ...sessionForm, status: v as any })}
                                >
                                    <SelectTrigger className="mt-1 rounded-lg">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="planifiee">Planifiée</SelectItem>
                                        <SelectItem value="en_cours">En cours</SelectItem>
                                        <SelectItem value="terminee">Terminée</SelectItem>
                                        <SelectItem value="annulee">Annulée</SelectItem>
                                        <SelectItem value="complete">Complète</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-sm font-medium">Prix</Label>
                                <Input
                                    type="number"
                                    value={sessionForm.price}
                                    onChange={(e) => setSessionForm({ ...sessionForm, price: e.target.value })}
                                    disabled={sessionForm.isFree}
                                    placeholder="150000"
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                            <div className="flex items-end pb-2">
                                <div className="flex items-center gap-2">
                                    <Switch
                                        checked={sessionForm.isFree}
                                        onCheckedChange={(c) => setSessionForm({ ...sessionForm, isFree: c, price: c ? '0' : sessionForm.price })}
                                    />
                                    <Label className="cursor-pointer text-sm">Gratuit</Label>
                                </div>
                            </div>
                        </div>

                        <div>
                            <Label className="text-sm font-medium">Type de lieu</Label>
                            <Select
                                value={sessionForm.location.type}
                                onValueChange={(v) => setSessionForm({ ...sessionForm, location: { ...sessionForm.location, type: v as any } })}
                            >
                                <SelectTrigger className="mt-1 rounded-lg">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="physique">🏢 Présentiel</SelectItem>
                                    <SelectItem value="en_ligne">📹 En ligne</SelectItem>
                                    <SelectItem value="hybride">💻 Hybride</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {(sessionForm.location.type === 'physique' || sessionForm.location.type === 'hybride') && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">Adresse</Label>
                                    <Input
                                        value={sessionForm.location.address}
                                        onChange={(e) => setSessionForm({ ...sessionForm, location: { ...sessionForm.location, address: e.target.value } })}
                                        placeholder="Adresse"
                                        className="mt-1 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <Label className="text-sm font-medium">Ville</Label>
                                    <Input
                                        value={sessionForm.location.city}
                                        onChange={(e) => setSessionForm({ ...sessionForm, location: { ...sessionForm.location, city: e.target.value } })}
                                        placeholder="Ville"
                                        className="mt-1 rounded-lg"
                                    />
                                </div>
                            </div>
                        )}

                        {(sessionForm.location.type === 'en_ligne' || sessionForm.location.type === 'hybride') && (
                            <div>
                                <Label className="text-sm font-medium">Lien de réunion</Label>
                                <Input
                                    value={sessionForm.location.onlineLink}
                                    onChange={(e) => setSessionForm({ ...sessionForm, location: { ...sessionForm.location, onlineLink: e.target.value } })}
                                    placeholder="https://meet.google.com/..."
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                        )}
                    </div>

                    <DialogFooter className="gap-2 mt-6">
                        <Button variant="outline" onClick={() => { setIsSessionDialogOpen(false); setEditingSession(null); }} className="rounded-xl">
                            Annuler
                        </Button>
                        <Button
                            onClick={handleSessionSubmit}
                            disabled={isSubmitting}
                            className="bg-[#F13544] hover:bg-[#F13544]/90 rounded-xl"
                        >
                            {isSubmitting ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4 mr-2" />
                            )}
                            {editingSession ? 'Mettre à jour' : 'Créer'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}