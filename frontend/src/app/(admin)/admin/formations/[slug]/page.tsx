// src/app/(admin)/admin/formations/[slug]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowLeft, Edit, Trash2, Save, X, Plus, Calendar, Clock, Users,
    DollarSign, Target, Award, CheckCircle, Video,
    Globe, Lock, Star, AlertCircle, Loader2,
    BookOpen, GraduationCap, Zap, Sparkles, Heart,
    Share2, Eye, MessageCircle, ThumbsUp, TrendingUp,
    BarChart3, PieChart, Activity, FileText, Settings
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
import { Progress } from '@/components/ui/progress'
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog'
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
import { formatDate, formatPrice } from '@/lib/utils'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { formationsService } from '@/services/formations.service'
import type { Formation, FormationSession } from '@/types/formation.types'

// Couleurs
const NAVY = '#010B40'
const RED = '#F13544'
const GRADIENT_PRIMARY = `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)`

const CATEGORIES = [
    { value: 'programmation', label: 'Programmation', icon: '💻', color: '#3B82F6' },
    { value: 'data', label: 'Data Science', icon: '📊', color: '#8B5CF6' },
    { value: 'cybersecurite', label: 'Cybersécurité', icon: '🔒', color: '#EF4444' },
    { value: 'cloud', label: 'Cloud & DevOps', icon: '☁️', color: '#06B6D4' },
    { value: 'marketing', label: 'Marketing Digital', icon: '📈', color: '#10B981' },
    { value: 'design', label: 'Design', icon: '🎨', color: '#EC4899' },
]

const LEVELS = [
    { value: 'debutant', label: 'Débutant', icon: '🌱', color: '#10B981' },
    { value: 'intermediaire', label: 'Intermédiaire', icon: '⚡', color: '#F59E0B' },
    { value: 'avance', label: 'Avancé', icon: '🚀', color: '#EF4444' },
]

const SESSION_STATUS = {
    planifiee: { label: 'Planifiée', color: 'bg-blue-500', icon: Calendar },
    en_cours: { label: 'En cours', color: 'bg-green-500', icon: Activity },
    terminee: { label: 'Terminée', color: 'bg-gray-500', icon: CheckCircle },
    annulee: { label: 'Annulée', color: 'bg-red-500', icon: X },
}

// Composant StatsCard amélioré
function StatsCard({ icon: Icon, label, value, color, trend }: any) {
    return (
        <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
            <Card className="overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all">
                <div className="absolute inset-0 bg-gradient-to-br opacity-5" style={{ background: GRADIENT_PRIMARY }} />
                <CardContent className="p-5 relative">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
                            <p className="mt-1.5 text-2xl font-bold" style={{ color: NAVY }}>{value}</p>
                            {trend && <p className="text-xs text-emerald-600 mt-1">{trend}</p>}
                        </div>
                        <div className={`rounded-xl p-3 ${color} bg-opacity-10`} style={{ backgroundColor: `${color}15` }}>
                            <Icon className="h-5 w-5" style={{ color }} />
                        </div>
                    </div>
                    <Progress value={65} className="h-1 mt-4 bg-gray-100" />
                </CardContent>
            </Card>
        </motion.div>
    )
}

// Composant SessionCard amélioré
function SessionCard({ session, onEdit, onDelete }: { session: FormationSession; onEdit: () => void; onDelete: () => void }) {
    const status = SESSION_STATUS[session.status as keyof typeof SESSION_STATUS] || SESSION_STATUS.planifiee
    const StatusIcon = status.icon

    return (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} whileHover={{ scale: 1.01 }}>
            <Card className="border-0 shadow-md hover:shadow-lg transition-all">
                <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                                <h4 className="font-semibold text-[#010B40]">{session.title}</h4>
                                <Badge className={`${status.color} text-white border-0`}>{status.label}</Badge>
                                {session.isOnline && (
                                    <Badge variant="outline" className="text-blue-500 border-blue-200">
                                        <Video className="h-3 w-3 mr-1" />En ligne
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{session.description}</p>
                            <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="h-4 w-4 text-[#F13544]" />
                                    <span>{formatDate(session.startDate)} - {formatDate(session.endDate)}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Users className="h-4 w-4 text-[#F13544]" />
                                    <span>{session.currentStudents || 0}/{session.maxStudents} places</span>
                                </div>
                            </div>
                            {session.meetingLink && (
                                <a href={session.meetingLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 mt-3 text-sm text-[#F13544] hover:underline">
                                    <Video className="h-4 w-4" />
                                    Rejoindre la réunion
                                </a>
                            )}
                        </div>
                        <div className="flex gap-1 ml-4">
                            <Button size="sm" variant="ghost" onClick={onEdit} className="rounded-lg hover:bg-indigo-50 hover:text-indigo-600">
                                <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={onDelete} className="rounded-lg hover:bg-red-50 hover:text-red-600">
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}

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
    const [isDeleteSessionDialogOpen, setIsDeleteSessionDialogOpen] = useState(false)
    const [editingSession, setEditingSession] = useState<FormationSession | null>(null)
    const [sessionToDelete, setSessionToDelete] = useState<string | null>(null)
    const [activeTab, setActiveTab] = useState('overview')
    const [sessionPagination, setSessionPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })
    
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
        location: '',
        isOnline: false,
        meetingLink: '',
        status: 'planifiee',
    })

    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')
    const canDelete = ['admin', 'super_admin'].includes(user?.role || '')

    const loadData = useCallback(async (page: number = sessionPagination.page) => {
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
                isPublished: formationData.isPublished,
                isFeatured: formationData.isFeatured,
                prerequisites: formationData.prerequisites || [],
                objectives: formationData.objectives || [],
            })

            const sessionsData = await formationsService.getSessions(formationData._id, { page, limit: sessionPagination.limit })
            setSessions(sessionsData.data || [])
            setSessionPagination({
                page: sessionsData.pagination?.page || 1,
                limit: sessionsData.pagination?.limit || 10,
                total: sessionsData.pagination?.total || 0,
                pages: sessionsData.pagination?.pages || 0,
            })
        } catch (error) {
            console.error('Error loading formation:', error)
            toast.error('Erreur lors du chargement')
            router.push('/admin/formations')
        } finally {
            setIsLoading(false)
        }
    }, [slug, router, sessionPagination.limit])

    useEffect(() => {
        loadData(1)
    }, [loadData])

    const handleUpdate = async () => {
        if (!formation) return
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
                prerequisites: formData.prerequisites.filter(p => p.trim() !== ''),
                objectives: formData.objectives.filter(o => o.trim() !== ''),
            }
            await formationsService.updateFormation(formation._id, updateData)
            toast.success('Formation mise à jour')
            setIsEditing(false)
            await loadData(sessionPagination.page)
        } catch (error) {
            console.error('Error updating formation:', error)
            toast.error('Erreur lors de la mise à jour')
        }
    }

    const handleDelete = async () => {
        if (!formation) return
        try {
            await formationsService.deleteFormation(formation._id)
            toast.success('Formation supprimée')
            router.push('/admin/formations')
        } catch (error) {
            console.error('Error deleting formation:', error)
            toast.error('Erreur lors de la suppression')
        } finally {
            setIsDeleteDialogOpen(false)
        }
    }

    const handleSessionSubmit = async () => {
        if (!formation) return
        try {
            if (editingSession) {
                await formationsService.updateSession(formation._id, editingSession._id, sessionForm)
                toast.success('Session mise à jour')
            } else {
                await formationsService.createSession(formation._id, sessionForm)
                toast.success('Session créée')
            }
            setIsSessionDialogOpen(false)
            setEditingSession(null)
            setSessionForm({
                title: '', description: '', startDate: '', endDate: '',
                maxStudents: 30, location: '', isOnline: false, meetingLink: '', status: 'planifiee',
            })
            await loadData(sessionPagination.page)
        } catch (error) {
            console.error('Error saving session:', error)
            toast.error('Erreur lors de l\'enregistrement')
        }
    }

    const handleDeleteSession = async () => {
        if (!formation || !sessionToDelete) return
        try {
            await formationsService.deleteSession(formation._id, sessionToDelete)
            toast.success('Session supprimée')
            setIsDeleteSessionDialogOpen(false)
            setSessionToDelete(null)
            await loadData(sessionPagination.page)
        } catch (error) {
            console.error('Error deleting session:', error)
            toast.error('Erreur lors de la suppression')
        }
    }

    const handleTogglePublish = async () => {
        if (!formation) return
        try {
            await formationsService.updateFormation(formation._id, { isPublished: !formation.isPublished })
            toast.success(formation.isPublished ? 'Formation dépubliée' : 'Formation publiée')
            await loadData(sessionPagination.page)
        } catch (error) {
            console.error('Error toggling publish:', error)
            toast.error('Erreur')
        }
    }

    const handleToggleFeature = async () => {
        if (!formation) return
        try {
            await formationsService.updateFormation(formation._id, { isFeatured: !formation.isFeatured })
            toast.success(formation.isFeatured ? 'Retiré des favoris' : 'Mis en avant')
            await loadData(sessionPagination.page)
        } catch (error) {
            console.error('Error toggling feature:', error)
            toast.error('Erreur')
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gradient-to-b from-white to-gray-50">
                <div className="text-center">
                    <div className="relative h-16 w-16 mx-auto mb-4">
                        <div className="absolute inset-0 rounded-full border-4 border-[#F13544]/20" />
                        <div className="absolute inset-0 rounded-full border-4 border-t-[#F13544] animate-spin" />
                    </div>
                    <p className="text-gray-500">Chargement de la formation...</p>
                </div>
            </div>
        )
    }

    if (!formation) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] gap-4 bg-gradient-to-b from-white to-gray-50">
                <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center">
                    <AlertCircle className="h-10 w-10 text-red-500" />
                </div>
                <p className="text-gray-500 font-medium">Formation non trouvée</p>
                <Link href="/admin/formations">
                    <Button className="bg-[#F13544] hover:bg-[#F13544]/90">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Retour à la liste
                    </Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100/30 p-6 space-y-6">
            {/* Header avec effet glassmorphism */}
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl p-6 text-white"
                style={{ background: GRADIENT_PRIMARY }}
            >
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/formations">
                                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20 rounded-xl">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Retour
                                </Button>
                            </Link>
                            <div>
                                <div className="flex items-center gap-3 flex-wrap">
                                    <h1 className="text-2xl font-bold">
                                        {isEditing ? 'Modifier la formation' : formation.title}
                                    </h1>
                                    {formation.isFeatured && (
                                        <Badge className="bg-yellow-500/20 text-yellow-200 border-yellow-500/30">
                                            <Star className="mr-1 h-3 w-3" />À la une
                                        </Badge>
                                    )}
                                    <Badge className={formation.isPublished ? 'bg-emerald-500/20 text-emerald-200' : 'bg-gray-500/20 text-gray-200'}>
                                        {formation.isPublished ? 'Publié' : 'Brouillon'}
                                    </Badge>
                                </div>
                                <p className="text-white/70 text-sm mt-1">Gérez les détails de cette formation</p>
                            </div>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            {canEdit && !isEditing && (
                                <>
                                    <Button variant="outline" onClick={() => setIsEditing(true)} className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                                        <Edit className="mr-2 h-4 w-4" />Modifier
                                    </Button>
                                    <Button variant="outline" onClick={handleTogglePublish} className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                                        {formation.isPublished ? <><Lock className="mr-2 h-4 w-4" />Dépublier</> : <><Globe className="mr-2 h-4 w-4" />Publier</>}
                                    </Button>
                                    <Button variant="outline" onClick={handleToggleFeature} className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                                        <Star className="mr-2 h-4 w-4" />{formation.isFeatured ? 'Retirer la une' : 'Mettre en avant'}
                                    </Button>
                                    {canDelete && (
                                        <Button variant="destructive" onClick={() => setIsDeleteDialogOpen(true)}>
                                            <Trash2 className="mr-2 h-4 w-4" />Supprimer
                                        </Button>
                                    )}
                                </>
                            )}
                            {isEditing && (
                                <>
                                    <Button variant="outline" onClick={() => setIsEditing(false)} className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                                        <X className="mr-2 h-4 w-4" />Annuler
                                    </Button>
                                    <Button onClick={handleUpdate} className="bg-white text-[#F13544] hover:bg-white/90">
                                        <Save className="mr-2 h-4 w-4" />Enregistrer
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard icon={Users} label="Étudiants" value={formation.stats?.students || 0} color="#3B82F6" trend="+12% ce mois" />
                <StatsCard icon={Clock} label="Durée" value={formation.duration} color="#10B981" />
                <StatsCard icon={DollarSign} label="Prix" value={formation.price?.isFree ? 'Gratuit' : `${formatPrice(formation.price?.amount || 0)} Ar`} color="#F59E0B" />
                <StatsCard icon={Calendar} label="Sessions" value={sessions.length} color="#8B5CF6" />
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                    <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        <Eye className="h-4 w-4 mr-2" />
                        Aperçu
                    </TabsTrigger>
                    <TabsTrigger value="sessions" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        <Calendar className="h-4 w-4 mr-2" />
                        Sessions ({sessions.length})
                    </TabsTrigger>
                    <TabsTrigger value="stats" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Statistiques
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="border-b border-gray-100">
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-[#F13544]" />
                                Description
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            {isEditing ? (
                                <Textarea 
                                    value={formData.description} 
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                                    rows={5}
                                    className="rounded-xl"
                                />
                            ) : (
                                <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{formation.description}</p>
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid gap-4 md:grid-cols-2">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-100">
                                <CardTitle className="flex items-center gap-2">
                                    <Target className="h-5 w-5 text-[#F13544]" />
                                    Objectifs pédagogiques
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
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
                                                <Button size="sm" variant="ghost" onClick={() => setFormData({ ...formData, objectives: formData.objectives.filter((_, i) => i !== idx) })}>
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        <Button variant="outline" size="sm" onClick={() => setFormData({ ...formData, objectives: [...formData.objectives, ''] })} className="w-full">
                                            <Plus className="mr-1 h-3 w-3" />Ajouter un objectif
                                        </Button>
                                    </div>
                                ) : (
                                    <ul className="space-y-3">
                                        {formation.objectives?.map((obj, idx) => (
                                            <li key={idx} className="flex items-start gap-3">
                                                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center mt-0.5">
                                                    <CheckCircle className="h-3 w-3 text-emerald-600" />
                                                </div>
                                                <span className="text-gray-600">{obj}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-100">
                                <CardTitle className="flex items-center gap-2">
                                    <Award className="h-5 w-5 text-[#F13544]" />
                                    Prérequis
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-6">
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
                                                <Button size="sm" variant="ghost" onClick={() => setFormData({ ...formData, prerequisites: formData.prerequisites.filter((_, i) => i !== idx) })}>
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        ))}
                                        <Button variant="outline" size="sm" onClick={() => setFormData({ ...formData, prerequisites: [...formData.prerequisites, ''] })} className="w-full">
                                            <Plus className="mr-1 h-3 w-3" />Ajouter un prérequis
                                        </Button>
                                    </div>
                                ) : (
                                    <ul className="space-y-3">
                                        {formation.prerequisites?.map((pre, idx) => (
                                            <li key={idx} className="flex items-start gap-3">
                                                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center mt-0.5">
                                                    <AlertCircle className="h-3 w-3 text-amber-600" />
                                                </div>
                                                <span className="text-gray-600">{pre}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <Card className="border-0 shadow-lg">
                        <CardHeader className="border-b border-gray-100">
                            <CardTitle className="flex items-center gap-2">
                                <Settings className="h-5 w-5 text-[#F13544]" />
                                Informations générales
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <Label className="text-gray-500">Catégorie</Label>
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
                                        <p className="mt-1 font-medium">{CATEGORIES.find(c => c.value === formation.category)?.icon} {CATEGORIES.find(c => c.value === formation.category)?.label || formation.category}</p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-gray-500">Niveau</Label>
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
                                        <p className="mt-1 font-medium">{LEVELS.find(l => l.value === formation.level)?.icon} {LEVELS.find(l => l.value === formation.level)?.label || formation.level}</p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-gray-500">Durée</Label>
                                    {isEditing ? (
                                        <Input 
                                            value={formData.duration} 
                                            onChange={(e) => setFormData({ ...formData, duration: e.target.value })} 
                                            placeholder="ex: 40 heures"
                                            className="mt-1 rounded-lg"
                                        />
                                    ) : (
                                        <p className="mt-1 font-medium">{formation.duration}</p>
                                    )}
                                </div>
                                <div>
                                    <Label className="text-gray-500">Prix</Label>
                                    {isEditing ? (
                                        <div className="space-y-2 mt-1">
                                            <Input 
                                                type="number" 
                                                value={formData.price} 
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })} 
                                                disabled={formData.isFree} 
                                                placeholder="Prix en Ar"
                                                className="rounded-lg"
                                            />
                                            <div className="flex items-center gap-2">
                                                <Switch checked={formData.isFree} onCheckedChange={(c) => setFormData({ ...formData, isFree: c, price: c ? '0' : formData.price })} />
                                                <Label className="text-sm">Formation gratuite</Label>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="mt-1 font-medium">{formation.price?.isFree ? '🎁 Gratuit' : `${formatPrice(formation.price?.amount || 0)} Ar`}</p>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="sessions">
                    <div className="flex justify-end mb-4">
                        {canEdit && (
                            <Button className="bg-[#F13544] hover:bg-[#F13544]/90 shadow-lg" onClick={() => setIsSessionDialogOpen(true)}>
                                <Plus className="mr-2 h-4 w-4" />Nouvelle session
                            </Button>
                        )}
                    </div>
                    <div className="space-y-3">
                        {sessions.length === 0 ? (
                            <Card className="border-0 shadow-lg">
                                <CardContent className="py-16 text-center">
                                    <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 font-medium">Aucune session planifiée</p>
                                    <p className="text-sm text-gray-400 mt-1">Cliquez sur "Nouvelle session" pour en créer une</p>
                                </CardContent>
                            </Card>
                        ) : (
                            <AnimatePresence>
                                {sessions.map((session) => (
                                    <SessionCard 
                                        key={session._id} 
                                        session={session} 
                                        onEdit={() => { 
                                            setEditingSession(session)
                                            setSessionForm({
                                                title: session.title || '',
                                                description: session.description || '',
                                                startDate: session.startDate ? session.startDate.split('T')[0] + 'T' + (session.startDate.split('T')[1] || '10:00') : '',
                                                endDate: session.endDate ? session.endDate.split('T')[0] + 'T' + (session.endDate.split('T')[1] || '18:00') : '',
                                                maxStudents: session.maxStudents || 30,
                                                location: session.location || '',
                                                isOnline: session.isOnline || false,
                                                meetingLink: session.meetingLink || '',
                                                status: session.status || 'planifiee',
                                            })
                                            setIsSessionDialogOpen(true)
                                        }} 
                                        onDelete={() => {
                                            setSessionToDelete(session._id)
                                            setIsDeleteSessionDialogOpen(true)
                                        }} 
                                    />
                                ))}
                            </AnimatePresence>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="stats">
                    <Card className="border-0 shadow-lg">
                        <CardHeader className="border-b border-gray-100">
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5 text-[#F13544]" />
                                Statistiques détaillées
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-6 space-y-6">
                            <div className="grid gap-4 md:grid-cols-3">
                                <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-100/30">
                                    <p className="text-sm text-gray-500">Taux de complétion</p>
                                    <p className="text-2xl font-bold text-emerald-600">{formation.stats?.completionRate || 0}%</p>
                                    <Progress value={formation.stats?.completionRate || 0} className="h-1 mt-2 bg-emerald-200" />
                                </div>
                                <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-blue-100/30">
                                    <p className="text-sm text-gray-500">Note moyenne</p>
                                    <p className="text-2xl font-bold text-blue-600">{formation.stats?.averageRating || 0}/5</p>
                                    <div className="flex items-center gap-0.5 mt-1">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`h-3 w-3 ${i < (formation.stats?.averageRating || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                                        ))}
                                    </div>
                                </div>
                                <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-purple-100/30">
                                    <p className="text-sm text-gray-500">Certificats délivrés</p>
                                    <p className="text-2xl font-bold text-purple-600">{formation.stats?.certificatesIssued || 0}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Dialog de création/édition de session */}
            <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-[#F13544]" />
                            {editingSession ? 'Modifier la session' : 'Créer une nouvelle session'}
                        </DialogTitle>
                        <DialogDescription>
                            {editingSession ? 'Modifiez les informations de la session' : 'Remplissez les informations ci-dessous pour créer une nouvelle session'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                        <div>
                            <Label className="text-gray-700">Titre *</Label>
                            <Input 
                                value={sessionForm.title} 
                                onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} 
                                required 
                                className="mt-1 rounded-lg"
                                placeholder="Ex: Session Mars 2024"
                            />
                        </div>
                        <div>
                            <Label className="text-gray-700">Description</Label>
                            <Textarea 
                                value={sessionForm.description} 
                                onChange={(e) => setSessionForm({ ...sessionForm, description: e.target.value })} 
                                rows={2}
                                className="mt-1 rounded-lg resize-none"
                                placeholder="Description de la session..."
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-700">Date début</Label>
                                <Input 
                                    type="datetime-local" 
                                    value={sessionForm.startDate} 
                                    onChange={(e) => setSessionForm({ ...sessionForm, startDate: e.target.value })} 
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                            <div>
                                <Label className="text-gray-700">Date fin</Label>
                                <Input 
                                    type="datetime-local" 
                                    value={sessionForm.endDate} 
                                    onChange={(e) => setSessionForm({ ...sessionForm, endDate: e.target.value })} 
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label className="text-gray-700">Places max</Label>
                                <Input 
                                    type="number" 
                                    value={sessionForm.maxStudents} 
                                    onChange={(e) => setSessionForm({ ...sessionForm, maxStudents: parseInt(e.target.value) })} 
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                            <div>
                                <Label className="text-gray-700">Statut</Label>
                                <Select value={sessionForm.status} onValueChange={(v) => setSessionForm({ ...sessionForm, status: v })}>
                                    <SelectTrigger className="mt-1 rounded-lg">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="planifiee">📅 Planifiée</SelectItem>
                                        <SelectItem value="en_cours">⚡ En cours</SelectItem>
                                        <SelectItem value="terminee">✅ Terminée</SelectItem>
                                        <SelectItem value="annulee">❌ Annulée</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div>
                            <Label className="text-gray-700">Lieu</Label>
                            <Input 
                                value={sessionForm.location} 
                                onChange={(e) => setSessionForm({ ...sessionForm, location: e.target.value })} 
                                placeholder="Lieu de la formation"
                                className="mt-1 rounded-lg"
                            />
                        </div>
                        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-2">
                                <Video className="h-4 w-4 text-[#F13544]" />
                                <Label className="text-gray-700">Formation en ligne</Label>
                            </div>
                            <Switch checked={sessionForm.isOnline} onCheckedChange={(c) => setSessionForm({ ...sessionForm, isOnline: c })} />
                        </div>
                        {sessionForm.isOnline && (
                            <div>
                                <Label className="text-gray-700">Lien de réunion</Label>
                                <Input 
                                    value={sessionForm.meetingLink} 
                                    onChange={(e) => setSessionForm({ ...sessionForm, meetingLink: e.target.value })} 
                                    placeholder="https://meet.google.com/..."
                                    className="mt-1 rounded-lg"
                                />
                            </div>
                        )}
                    </div>
                    <DialogFooter className="mt-6">
                        <Button variant="outline" onClick={() => { 
                            setIsSessionDialogOpen(false)
                            setEditingSession(null)
                            setSessionForm({
                                title: '', description: '', startDate: '', endDate: '',
                                maxStudents: 30, location: '', isOnline: false, meetingLink: '', status: 'planifiee',
                            })
                        }} className="rounded-lg">
                            Annuler
                        </Button>
                        <Button onClick={handleSessionSubmit} className="bg-[#F13544] hover:bg-[#F13544]/90 rounded-lg">
                            {editingSession ? 'Mettre à jour' : 'Créer la session'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog de confirmation suppression formation */}
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                <Trash2 className="h-5 w-5 text-red-500" />
                            </div>
                            <AlertDialogTitle className="text-xl">Confirmer la suppression</AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-gray-600">
                            Êtes-vous sûr de vouloir supprimer la formation{' '}
                            <strong className="text-[#010B40]">"{formation.title}"</strong> ?
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100 my-2">
                        <p className="text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle className="h-4 w-4" />
                            Cette action est irréversible. Toutes les sessions et inscriptions associées seront supprimées.
                        </p>
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-lg">Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600 rounded-lg">
                            Supprimer définitivement
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Dialog de confirmation suppression session */}
            <AlertDialog open={isDeleteSessionDialogOpen} onOpenChange={setIsDeleteSessionDialogOpen}>
                <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer la session ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est irréversible. Toutes les inscriptions à cette session seront également supprimées.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-lg">Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteSession} className="bg-red-500 hover:bg-red-600 rounded-lg">
                            Supprimer
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}