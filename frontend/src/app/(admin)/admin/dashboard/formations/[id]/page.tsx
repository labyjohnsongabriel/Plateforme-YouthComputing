// src/app/(admin)/admin/formations/[id]/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
    ArrowLeft, Edit, Trash2, Calendar, Users, Clock,
    BookOpen, CheckCircle, XCircle, AlertCircle, Loader2,
    UserCheck, DollarSign, Tag,
    FileText, Settings, Eye, EyeOff, Copy
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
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
import toast from 'react-hot-toast'
import { formationService } from '@/services/formations.service'

// ─── Types ────────────────────────────────────────────────────────────────────
interface Formation {
    _id: string
    title: string
    description: string
    shortDescription: string
    category: string
    level: 'debutant' | 'intermediaire' | 'avance'
    duration: number
    price: number
    image?: string
    isPublished: boolean
    createdAt: string
    updatedAt: string
    sessions?: FormationSession[]
    instructor?: {
        _id: string
        firstName: string
        lastName: string
        email: string
    }
}

interface FormationSession {
    _id: string
    startDate: string
    endDate: string
    schedule: string
    location: string
    maxParticipants: number
    currentParticipants: number
    status: 'planifiee' | 'en_cours' | 'terminee' | 'annulee'
}

// ─── Statut badges ────────────────────────────────────────────────────────────
const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
    planifiee: { label: 'Planifiée', color: 'bg-blue-100 text-blue-800', icon: Calendar },
    en_cours: { label: 'En cours', color: 'bg-green-100 text-green-800', icon: Clock },
    terminee: { label: 'Terminée', color: 'bg-gray-100 text-gray-800', icon: CheckCircle },
    annulee: { label: 'Annulée', color: 'bg-red-100 text-red-800', icon: XCircle },
}

const levelConfig: Record<string, { label: string; color: string }> = {
    debutant: { label: 'Débutant', color: 'bg-emerald-100 text-emerald-800' },
    intermediaire: { label: 'Intermédiaire', color: 'bg-amber-100 text-amber-800' },
    avance: { label: 'Avancé', color: 'bg-red-100 text-red-800' },
}

// ─── Composants ────────────────────────────────────────────────────────────────
const InfoRow = ({ icon: Icon, label, value }: { icon: any; label: string; value: string | number }) => (
    <div className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
            <Icon className="h-4 w-4 text-gray-600" />
        </div>
        <div className="flex-1">
            <p className="text-xs text-gray-500">{label}</p>
            <p className="text-sm font-medium text-gray-900">{value}</p>
        </div>
    </div>
)

// ─── Page principale ───────────────────────────────────────────────────────────
export default function FormationDetailPage() {
    const params = useParams()
    const router = useRouter()
    const [formation, setFormation] = useState<Formation | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

    const formationId = params.id as string

    useEffect(() => {
        loadFormation()
    }, [formationId])

    const loadFormation = async () => {
        setIsLoading(true)
        try {
            const data = await formationService.getById(formationId)
            setFormation(data)
        } catch (error) {
            console.error('Erreur lors du chargement:', error)
            toast.error('Impossible de charger la formation')
            router.push('/admin/formations')
        } finally {
            setIsLoading(false)
        }
    }

    const handleDelete = async () => {
        setIsDeleting(true)
        try {
            await formationService.delete(formationId)
            toast.success('Formation supprimée avec succès')
            router.push('/admin/formations')
        } catch (error) {
            console.error('Erreur lors de la suppression:', error)
            toast.error('Impossible de supprimer la formation')
        } finally {
            setIsDeleting(false)
            setShowDeleteDialog(false)
        }
    }

    const handleTogglePublish = async () => {
        if (!formation) return
        try {
            const updated = await formationService.togglePublish(formationId, !formation.isPublished)
            setFormation(updated)
            toast.success(formation.isPublished ? 'Formation dépubliée' : 'Formation publiée')
        } catch (error) {
            console.error('Erreur:', error)
            toast.error('Impossible de modifier le statut')
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-[#F13544]" />
            </div>
        )
    }

    if (!formation) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
                <AlertCircle className="h-12 w-12 text-gray-400" />
                <p className="text-gray-500">Formation non trouvée</p>
                <Button onClick={() => router.push('/admin/formations')}>
                    Retour à la liste
                </Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#F8F9FC] to-[#F0F2F5] p-6 lg:p-8">
            {/* Header avec actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="h-9 w-9 p-0"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h1 className="text-2xl font-bold text-[#010B40]">{formation.title}</h1>
                            <Badge className={levelConfig[formation.level]?.color || 'bg-gray-100'}>
                                {levelConfig[formation.level]?.label || formation.level}
                            </Badge>
                            <Badge variant={formation.isPublished ? 'default' : 'secondary'}>
                                {formation.isPublished ? (
                                    <>
                                        <Eye className="h-3 w-3 mr-1" />
                                        Publié
                                    </>
                                ) : (
                                    <>
                                        <EyeOff className="h-3 w-3 mr-1" />
                                        Brouillon
                                    </>
                                )}
                            </Badge>
                        </div>
                        <p className="text-sm text-gray-500">
                            Créée le {new Date(formation.createdAt).toLocaleDateString('fr-FR')}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleTogglePublish}
                    >
                        {formation.isPublished ? (
                            <>
                                <EyeOff className="h-4 w-4 mr-2" />
                                Dépublier
                            </>
                        ) : (
                            <>
                                <Eye className="h-4 w-4 mr-2" />
                                Publier
                            </>
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/admin/formations/${formationId}/edit`)}
                    >
                        <Edit className="h-4 w-4 mr-2" />
                        Modifier
                    </Button>
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setShowDeleteDialog(true)}
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                    </Button>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Colonne gauche - Informations générales */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Description */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <FileText className="h-5 w-5 text-[#F13544]" />
                                Description
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <h4 className="text-sm font-semibold text-gray-700 mb-1">Résumé</h4>
                                <p className="text-sm text-gray-600">{formation.shortDescription}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-semibold text-gray-700 mb-1">Description complète</h4>
                                <p className="text-sm text-gray-600 whitespace-pre-wrap">{formation.description}</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Sessions */}
                    {formation.sessions && formation.sessions.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <Calendar className="h-5 w-5 text-[#F13544]" />
                                    Sessions disponibles
                                </CardTitle>
                                <CardDescription>
                                    {formation.sessions.length} session(s) planifiée(s)
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {formation.sessions.map((session) => {
                                        const StatusIcon = statusConfig[session.status]?.icon || Calendar
                                        return (
                                            <div
                                                key={session._id}
                                                className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div className="flex items-center gap-2">
                                                        <StatusIcon className="h-4 w-4 text-gray-500" />
                                                        <Badge className={statusConfig[session.status]?.color}>
                                                            {statusConfig[session.status]?.label || session.status}
                                                        </Badge>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => router.push(`/admin/sessions/${session._id}`)}
                                                    >
                                                        Gérer
                                                    </Button>
                                                </div>
                                                <div className="grid grid-cols-2 gap-3 text-sm">
                                                    <div>
                                                        <p className="text-xs text-gray-500">Début</p>
                                                        <p className="font-medium">
                                                            {new Date(session.startDate).toLocaleDateString('fr-FR')}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Fin</p>
                                                        <p className="font-medium">
                                                            {new Date(session.endDate).toLocaleDateString('fr-FR')}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Horaires</p>
                                                        <p className="font-medium">{session.schedule}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Lieu</p>
                                                        <p className="font-medium">{session.location}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-gray-500">Participants</p>
                                                        <p className="font-medium">
                                                            {session.currentParticipants} / {session.maxParticipants}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Colonne droite - Informations détaillées */}
                <div className="space-y-6">
                    {/* Carte d'informations */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Settings className="h-5 w-5 text-[#F13544]" />
                                Informations
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <InfoRow icon={Tag} label="Catégorie" value={formation.category} />
                            <InfoRow icon={BookOpen} label="Niveau" value={levelConfig[formation.level]?.label || formation.level} />
                            <InfoRow icon={Clock} label="Durée" value={`${formation.duration} heures`} />
                            <InfoRow icon={DollarSign} label="Prix" value={`${formation.price.toLocaleString('fr-FR')} Ar`} />
                            {formation.instructor && (
                                <InfoRow icon={UserCheck} label="Formateur" value={`${formation.instructor.firstName} ${formation.instructor.lastName}`} />
                            )}
                        </CardContent>
                    </Card>

                    {/* Statistiques rapides */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg flex items-center gap-2">
                                <Users className="h-5 w-5 text-[#F13544]" />
                                Statistiques
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="text-center p-3 bg-gray-50 rounded-lg">
                                    <p className="text-2xl font-bold text-[#010B40]">
                                        {formation.sessions?.reduce((acc, s) => acc + s.currentParticipants, 0) || 0}
                                    </p>
                                    <p className="text-xs text-gray-500">Inscrits</p>
                                </div>
                                <div className="text-center p-3 bg-gray-50 rounded-lg">
                                    <p className="text-2xl font-bold text-[#010B40]">
                                        {formation.sessions?.length || 0}
                                    </p>
                                    <p className="text-xs text-gray-500">Sessions</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Actions rapides */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Actions rapides</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => router.push(`/admin/formations/${formationId}/sessions/new`)}
                            >
                                <Calendar className="h-4 w-4 mr-2" />
                                Ajouter une session
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => router.push(`/admin/inscriptions?formation=${formationId}`)}
                            >
                                <Users className="h-4 w-4 mr-2" />
                                Voir les inscriptions
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full justify-start"
                                onClick={() => {
                                    navigator.clipboard.writeText(window.location.href)
                                    toast.success('Lien copié !')
                                }}
                            >
                                <Copy className="h-4 w-4 mr-2" />
                                Copier le lien
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Dialog de confirmation de suppression - Version CORRECTE sans DialogTrigger */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Êtes-vous absolument sûr ?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Cette action est irréversible. La formation <strong className="text-red-600">"{formation.title}"</strong> sera définitivement supprimée,
                            ainsi que toutes ses sessions et inscriptions associées.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                            disabled={isDeleting}
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    Suppression...
                                </>
                            ) : (
                                'Oui, supprimer'
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}