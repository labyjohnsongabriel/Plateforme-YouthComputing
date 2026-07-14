// src/app/(admin)/admin/sessions/[id]/edit/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ArrowLeft, Save, X, Loader2, Calendar, Clock, Users,
    MapPin, Video, Globe, AlertCircle, CheckCircle, Edit,
    Trash2, Plus, Minus, Phone, Mail, Link as LinkIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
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
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import { sessionsService } from '@/services/sessions.service'
import { formationsService } from '@/services/formations.service'
import type { FormationSession } from '@/types/formation.types'
import type { Formation } from '@/types/formation.types'

// Configuration des couleurs
const NAVY = '#010B40'
const RED = '#F13544'
const GRADIENT_PRIMARY = `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)`

const SESSION_STATUS = [
    { value: 'planifiee', label: 'Planifiée', color: 'blue' },
    { value: 'en_cours', label: 'En cours', color: 'green' },
    { value: 'terminee', label: 'Terminée', color: 'gray' },
    { value: 'annulee', label: 'Annulée', color: 'red' },
]

const SESSION_TYPE = [
    { value: 'presentiel', label: 'Présentiel', icon: MapPin },
    { value: 'online', label: 'En ligne', icon: Video },
    { value: 'hybride', label: 'Hybride', icon: Globe },
]

export default function EditSessionPage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const id = params.id as string

    const [session, setSession] = useState<FormationSession | null>(null)
    const [formations, setFormations] = useState<Formation[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [activeTab, setActiveTab] = useState('general')
    const [formData, setFormData] = useState({
        formationId: '',
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        status: 'planifiee',
        maxParticipants: 30,
        location: '',
        type: 'presentiel' as 'presentiel' | 'online' | 'hybride',
        meetingLink: '',
        price: 0,
        isFree: true,
        instructor: '',
        objectives: [] as string[],
        prerequisites: [] as string[],
        materials: [] as string[],
    })

    useEffect(() => {
        loadData()
    }, [id])

    const loadData = async () => {
        setLoading(true)
        try {
            const [sessionData, formationsData] = await Promise.all([
                sessionsService.getSessionById(id),
                formationsService.getFormations({ limit: 100 })
            ])
            setSession(sessionData)
            setFormations(formationsData.data)

            // Remplir le formulaire
            setFormData({
                formationId: sessionData.formation?._id || '',
                title: sessionData.title || '',
                description: sessionData.description || '',
                startDate: sessionData.startDate ? new Date(sessionData.startDate).toISOString().slice(0, 16) : '',
                endDate: sessionData.endDate ? new Date(sessionData.endDate).toISOString().slice(0, 16) : '',
                status: sessionData.status || 'planifiee',
                maxParticipants: sessionData.maxParticipants || 30,
                location: sessionData.location || '',
                type: sessionData.isOnline ? 'online' : 'presentiel',
                meetingLink: sessionData.meetingLink || '',
                price: sessionData.price || 0,
                isFree: sessionData.price === 0,
                instructor: sessionData.instructor || '',
                objectives: sessionData.objectives || [],
                prerequisites: sessionData.prerequisites || [],
                materials: sessionData.materials || [],
            })
        } catch (error) {
            console.error('Error loading session:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de charger la session',
                variant: 'destructive',
            })
            router.push('/admin/sessions')
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        try {
            const updateData = {
                title: formData.title,
                description: formData.description,
                startDate: formData.startDate,
                endDate: formData.endDate,
                status: formData.status,
                maxParticipants: formData.maxParticipants,
                location: formData.location,
                isOnline: formData.type === 'online',
                meetingLink: formData.type === 'online' ? formData.meetingLink : undefined,
                price: formData.isFree ? 0 : formData.price,
                instructor: formData.instructor,
                objectives: formData.objectives.filter(o => o.trim()),
                prerequisites: formData.prerequisites.filter(p => p.trim()),
                materials: formData.materials.filter(m => m.trim()),
            }
            await sessionsService.updateSession(id, updateData)
            toast({
                title: 'Succès',
                description: 'Session mise à jour avec succès',
                variant: 'success',
            })
            router.push('/admin/sessions')
        } catch (error) {
            console.error('Error updating session:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de mettre à jour la session',
                variant: 'destructive',
            })
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        setSaving(true)
        try {
            await sessionsService.deleteSession(id)
            toast({
                title: 'Succès',
                description: 'Session supprimée avec succès',
                variant: 'success',
            })
            router.push('/admin/sessions')
        } catch (error) {
            console.error('Error deleting session:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de supprimer la session',
                variant: 'destructive',
            })
        } finally {
            setSaving(false)
            setShowDeleteDialog(false)
        }
    }

    const addArrayItem = (field: 'objectives' | 'prerequisites' | 'materials') => {
        setFormData({ ...formData, [field]: [...formData[field], ''] })
    }

    const removeArrayItem = (field: 'objectives' | 'prerequisites' | 'materials', index: number) => {
        setFormData({
            ...formData,
            [field]: formData[field].filter((_, i) => i !== index)
        })
    }

    const updateArrayItem = (field: 'objectives' | 'prerequisites' | 'materials', index: number, value: string) => {
        const newArray = [...formData[field]]
        newArray[index] = value
        setFormData({ ...formData, [field]: newArray })
    }

    const getStatusBadge = (status: string) => {
        const config: Record<string, { color: string; label: string }> = {
            planifiee: { color: 'bg-blue-100 text-blue-700', label: 'Planifiée' },
            en_cours: { color: 'bg-green-100 text-green-700', label: 'En cours' },
            terminee: { color: 'bg-gray-100 text-gray-700', label: 'Terminée' },
            annulee: { color: 'bg-red-100 text-red-700', label: 'Annulée' },
        }
        const c = config[status] || config.planifiee
        return <Badge className={c.color}>{c.label}</Badge>
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 rounded-full border-4 border-t-[#F13544] border-r-[#010B40] border-b-[#F13544] border-l-[#010B40] mx-auto mb-4"
                    />
                    <p className="text-gray-500">Chargement de la session...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100/30 p-6 space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl p-6 text-white"
                style={{ background: GRADIENT_PRIMARY }}
            >
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/sessions">
                                <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-xl">
                                    <ArrowLeft className="w-5 h-5" />
                                </Button>
                            </Link>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <Edit className="w-4 h-4 text-white/80" />
                                    <span className="text-sm font-medium text-white/80">Modification</span>
                                </div>
                                <h1 className="text-2xl font-bold">Modifier la session</h1>
                                <p className="text-white/70 text-sm mt-1">
                                    {session?.title} • {getStatusBadge(session?.status || 'planifiee')}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="destructive"
                                onClick={() => setShowDeleteDialog(true)}
                                className="bg-red-500/20 text-red-200 hover:bg-red-500/30 border border-red-500/30"
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                            </Button>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Formulaire */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                        <TabsTrigger value="general" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                            Général
                        </TabsTrigger>
                        <TabsTrigger value="schedule" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                            Planning
                        </TabsTrigger>
                        <TabsTrigger value="content" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                            Contenu
                        </TabsTrigger>
                        <TabsTrigger value="advanced" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                            Avancé
                        </TabsTrigger>
                    </TabsList>

                    {/* Onglet Général */}
                    <TabsContent value="general" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-100">
                                <CardTitle className="flex items-center gap-2">
                                    <Edit className="w-5 h-5 text-[#F13544]" />
                                    Informations générales
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-6">
                                <div>
                                    <Label className="text-gray-700">Formation associée</Label>
                                    <Select
                                        value={formData.formationId}
                                        onValueChange={(v) => setFormData({ ...formData, formationId: v })}
                                    >
                                        <SelectTrigger className="mt-1 rounded-lg">
                                            <SelectValue placeholder="Sélectionner une formation" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {formations.map((f) => (
                                                <SelectItem key={f._id} value={f._id}>
                                                    {f.title}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label className="text-gray-700">Titre de la session *</Label>
                                    <Input
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="Ex: Session Mars 2024"
                                        required
                                        className="mt-1 rounded-lg"
                                    />
                                </div>

                                <div>
                                    <Label className="text-gray-700">Description</Label>
                                    <Textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Description détaillée de la session..."
                                        rows={4}
                                        className="mt-1 rounded-lg resize-none"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-gray-700">Statut</Label>
                                        <Select
                                            value={formData.status}
                                            onValueChange={(v) => setFormData({ ...formData, status: v })}
                                        >
                                            <SelectTrigger className="mt-1 rounded-lg">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SESSION_STATUS.map((s) => (
                                                    <SelectItem key={s.value} value={s.value}>
                                                        {s.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label className="text-gray-700">Type de session</Label>
                                        <Select
                                            value={formData.type}
                                            onValueChange={(v: any) => setFormData({ ...formData, type: v })}
                                        >
                                            <SelectTrigger className="mt-1 rounded-lg">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SESSION_TYPE.map((t) => (
                                                    <SelectItem key={t.value} value={t.value}>
                                                        <div className="flex items-center gap-2">
                                                            <t.icon className="w-4 h-4" />
                                                            {t.label}
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-gray-700">Lieu / Adresse</Label>
                                    <Input
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="Lieu de la formation"
                                        className="mt-1 rounded-lg"
                                    />
                                </div>

                                {formData.type === 'online' && (
                                    <div>
                                        <Label className="text-gray-700">Lien de réunion</Label>
                                        <Input
                                            value={formData.meetingLink}
                                            onChange={(e) => setFormData({ ...formData, meetingLink: e.target.value })}
                                            placeholder="https://meet.google.com/..."
                                            className="mt-1 rounded-lg"
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Onglet Planning */}
                    <TabsContent value="schedule" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-100">
                                <CardTitle className="flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-[#F13544]" />
                                    Dates et capacité
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-6">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="text-gray-700">Date de début</Label>
                                        <Input
                                            type="datetime-local"
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                            required
                                            className="mt-1 rounded-lg"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-gray-700">Date de fin</Label>
                                        <Input
                                            type="datetime-local"
                                            value={formData.endDate}
                                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                            required
                                            className="mt-1 rounded-lg"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-gray-700">Nombre maximum de participants</Label>
                                    <div className="flex items-center gap-4 mt-1">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setFormData({ ...formData, maxParticipants: Math.max(1, formData.maxParticipants - 5) })}
                                            className="rounded-lg"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </Button>
                                        <Input
                                            type="number"
                                            value={formData.maxParticipants}
                                            onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) || 0 })}
                                            className="w-32 text-center rounded-lg"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setFormData({ ...formData, maxParticipants: formData.maxParticipants + 5 })}
                                            className="rounded-lg"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </Button>
                                        <span className="text-sm text-gray-500">places</span>
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-gray-700">Formateur / Intervenant</Label>
                                    <Input
                                        value={formData.instructor}
                                        onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                                        placeholder="Nom du formateur"
                                        className="mt-1 rounded-lg"
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Onglet Contenu */}
                    <TabsContent value="content" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-100">
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-[#F13544]" />
                                    Objectifs et prérequis
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 pt-6">
                                {/* Objectifs */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <Label className="text-gray-700">Objectifs de la session</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => addArrayItem('objectives')}
                                            className="text-[#F13544]"
                                        >
                                            <Plus className="w-4 h-4 mr-1" />
                                            Ajouter
                                        </Button>
                                    </div>
                                    <div className="space-y-2">
                                        {formData.objectives.map((obj, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <Input
                                                    value={obj}
                                                    onChange={(e) => updateArrayItem('objectives', idx, e.target.value)}
                                                    placeholder={`Objectif ${idx + 1}`}
                                                    className="rounded-lg"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeArrayItem('objectives', idx)}
                                                    className="text-red-500"
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Prérequis */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <Label className="text-gray-700">Prérequis</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => addArrayItem('prerequisites')}
                                            className="text-[#F13544]"
                                        >
                                            <Plus className="w-4 h-4 mr-1" />
                                            Ajouter
                                        </Button>
                                    </div>
                                    <div className="space-y-2">
                                        {formData.prerequisites.map((pre, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <Input
                                                    value={pre}
                                                    onChange={(e) => updateArrayItem('prerequisites', idx, e.target.value)}
                                                    placeholder={`Prérequis ${idx + 1}`}
                                                    className="rounded-lg"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeArrayItem('prerequisites', idx)}
                                                    className="text-red-500"
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Matériel */}
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <Label className="text-gray-700">Matériel requis</Label>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => addArrayItem('materials')}
                                            className="text-[#F13544]"
                                        >
                                            <Plus className="w-4 h-4 mr-1" />
                                            Ajouter
                                        </Button>
                                    </div>
                                    <div className="space-y-2">
                                        {formData.materials.map((mat, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <Input
                                                    value={mat}
                                                    onChange={(e) => updateArrayItem('materials', idx, e.target.value)}
                                                    placeholder={`Matériel ${idx + 1}`}
                                                    className="rounded-lg"
                                                />
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => removeArrayItem('materials', idx)}
                                                    className="text-red-500"
                                                >
                                                    <X className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Onglet Avancé */}
                    <TabsContent value="advanced" className="mt-6 space-y-6">
                        <Card className="border-0 shadow-lg">
                            <CardHeader className="border-b border-gray-100">
                                <CardTitle className="flex items-center gap-2">
                                    <AlertCircle className="w-5 h-5 text-[#F13544]" />
                                    Options avancées
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 pt-6">
                                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="font-medium text-gray-700">Session gratuite</p>
                                        <p className="text-sm text-gray-400">Les participants n'auront pas à payer</p>
                                    </div>
                                    <Switch
                                        checked={formData.isFree}
                                        onCheckedChange={(c) => setFormData({ ...formData, isFree: c, price: c ? 0 : formData.price })}
                                    />
                                </div>

                                {!formData.isFree && (
                                    <div>
                                        <Label className="text-gray-700">Prix (Ar)</Label>
                                        <Input
                                            type="number"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                                            placeholder="0"
                                            className="mt-1 rounded-lg"
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                {/* Actions */}
                <div className="flex justify-end gap-3">
                    <Link href="/admin/sessions">
                        <Button type="button" variant="outline" className="rounded-xl">
                            <X className="w-4 h-4 mr-2" />
                            Annuler
                        </Button>
                    </Link>
                    <Button type="submit" disabled={saving} className="bg-[#F13544] hover:bg-[#F13544]/90 rounded-xl">
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Enregistrer les modifications
                    </Button>
                </div>
            </form>

            {/* Dialog de confirmation suppression */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent className="rounded-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-500" />
                            Confirmer la suppression
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer la session{' '}
                            <strong className="text-[#010B40]">"{session?.title}"</strong> ?
                            <br />
                            <span className="text-red-500 text-sm block mt-2">
                                Cette action est irréversible. Toutes les inscriptions associées seront supprimées.
                            </span>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-lg">Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-500 hover:bg-red-600 rounded-lg"
                        >
                            Supprimer définitivement
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}