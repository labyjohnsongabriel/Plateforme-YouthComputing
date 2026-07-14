// src/app/(admin)/admin/registrations/[id]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    User,
    Mail,
    Phone,
    Calendar,
    Clock,
    MapPin,
    BookOpen,
    CheckCircle,
    XCircle,
    AlertCircle,
    Loader2,
    Edit,
    Trash2,
    Send,
    Printer,
    Download,
    FileText,
    Users,
    CreditCard,
    MessageSquare,
    Award,
    TrendingUp,
    ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import api from '@/services/http/api';
import { formatDate as formatDateUtil } from '@/lib/utils';

interface Registration {
    _id: string;
    registrationNumber: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    motivation?: string;
    status: 'en_attente' | 'confirme' | 'annule' | 'liste_attente' | 'absent' | 'complete';
    paymentStatus: 'non_requis' | 'en_attente' | 'paye' | 'rembourse' | 'echoue';
    paymentDetails?: {
        amount: number;
        currency: string;
        method: string;
        transactionId: string;
        paidAt: string;
    };
    session: {
        _id: string;
        title: string;
        description?: string;
        startDate: string;
        endDate: string;
        location?: {
            type: string;
            address?: string;
            city?: string;
            onlineLink?: string;
        };
        maxStudents: number;
        currentStudents: number;
        status: string;
    };
    formation?: {
        _id: string;
        title: string;
        description: string;
        category: string;
        level: string;
        duration: string;
    };
    confirmationSentAt?: string;
    reminderSentAt?: string;
    attendedAt?: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
    en_attente: {
        label: 'En attente',
        color: 'text-amber-700',
        icon: Clock,
        bg: 'bg-amber-50 border-amber-200'
    },
    confirme: {
        label: 'Confirmé',
        color: 'text-emerald-700',
        icon: CheckCircle,
        bg: 'bg-emerald-50 border-emerald-200'
    },
    annule: {
        label: 'Annulé',
        color: 'text-red-700',
        icon: XCircle,
        bg: 'bg-red-50 border-red-200'
    },
    liste_attente: {
        label: 'Liste d\'attente',
        color: 'text-blue-700',
        icon: Users,
        bg: 'bg-blue-50 border-blue-200'
    },
    absent: {
        label: 'Absent',
        color: 'text-gray-700',
        icon: User,
        bg: 'bg-gray-50 border-gray-200'
    },
    complete: {
        label: 'Complété',
        color: 'text-purple-700',
        icon: Award,
        bg: 'bg-purple-50 border-purple-200'
    },
};

const paymentStatusConfig: Record<string, { label: string; color: string; bg: string }> = {
    non_requis: { label: 'Non requis', color: 'text-gray-600', bg: 'bg-gray-50' },
    en_attente: { label: 'En attente', color: 'text-amber-600', bg: 'bg-amber-50' },
    paye: { label: 'Payé', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    rembourse: { label: 'Remboursé', color: 'text-blue-600', bg: 'bg-blue-50' },
    echoue: { label: 'Échoué', color: 'text-red-600', bg: 'bg-red-50' },
};

// Composant pour les informations de session
function SessionInfoCard({ session }: { session: Registration['session'] }) {
    const getLocationText = () => {
        if (!session.location) return 'Non spécifié';
        if (session.location.city) return session.location.city;
        if (session.location.type === 'en_ligne') return 'En ligne';
        return 'Présentiel';
    };

    return (
        <Card className="border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#010B40] to-[#F13544] flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h3 className="font-semibold text-[#010B40]">{session.title}</h3>
                            <p className="text-xs text-gray-500">Session de formation</p>
                        </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                        {session.currentStudents}/{session.maxStudents} places
                    </Badge>
                </div>

                <div className="grid gap-3 text-sm">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#F13544]" />
                        <span className="text-gray-600">
                            Du {formatDateUtil(session.startDate)} au {formatDateUtil(session.endDate)}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#F13544]" />
                        <span className="text-gray-600">{getLocationText()}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default function RegistrationDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const id = params.id as string;

    const [registration, setRegistration] = useState<Registration | null>(null);
    const [loading, setLoading] = useState(true);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [editForm, setEditForm] = useState({
        status: '',
        paymentStatus: '',
        notes: ''
    });

    useEffect(() => {
        loadRegistration();
    }, [id]);

    const loadRegistration = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/registrations/${id}`);
            setRegistration(response.data.data);
            setEditForm({
                status: response.data.data.status,
                paymentStatus: response.data.data.paymentStatus,
                notes: response.data.data.notes || ''
            });
        } catch (error) {
            console.error('Error loading registration:', error);
            toast({ title: 'Erreur', description: 'Impossible de charger l\'inscription', variant: 'destructive' });
            router.push('/admin/registrations');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async () => {
        if (!registration) return;
        setActionLoading(true);
        try {
            await api.put(`/registrations/${registration._id}`, {
                status: editForm.status,
                paymentStatus: editForm.paymentStatus,
                notes: editForm.notes
            });
            toast({ title: 'Succès', description: 'Inscription mise à jour', variant: 'success' });
            setEditDialogOpen(false);
            loadRegistration();
        } catch (error) {
            console.error('Error updating registration:', error);
            toast({ title: 'Erreur', description: 'Impossible de mettre à jour', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleConfirm = async () => {
        if (!registration) return;
        setActionLoading(true);
        try {
            await api.post(`/registrations/${registration._id}/confirm`);
            toast({ title: 'Succès', description: 'Inscription confirmée', variant: 'success' });
            loadRegistration();
        } catch (error) {
            console.error('Error confirming:', error);
            toast({ title: 'Erreur', description: 'Impossible de confirmer', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!registration) return;
        setActionLoading(true);
        try {
            await api.post(`/registrations/${registration._id}/cancel`);
            toast({ title: 'Succès', description: 'Inscription annulée', variant: 'success' });
            loadRegistration();
        } catch (error) {
            console.error('Error cancelling:', error);
            toast({ title: 'Erreur', description: 'Impossible d\'annuler', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleSendReminder = async () => {
        if (!registration) return;
        setActionLoading(true);
        try {
            await api.post(`/registrations/${registration._id}/reminder`);
            toast({ title: 'Succès', description: 'Rappel envoyé', variant: 'success' });
        } catch (error) {
            console.error('Error sending reminder:', error);
            toast({ title: 'Erreur', description: 'Impossible d\'envoyer le rappel', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!registration) return;
        setActionLoading(true);
        try {
            await api.delete(`/registrations/${registration._id}`);
            toast({ title: 'Succès', description: 'Inscription supprimée', variant: 'success' });
            router.push('/admin/registrations');
        } catch (error) {
            console.error('Error deleting:', error);
            toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des détails...</p>
                </div>
            </div>
        );
    }

    if (!registration) return null;

    const statusInfo = statusConfig[registration.status] || statusConfig.en_attente;
    const StatusIcon = statusInfo.icon;
    const paymentInfo = paymentStatusConfig[registration.paymentStatus] || paymentStatusConfig.non_requis;

    return (
        <div className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen">
            {/* Header avec effet glassmorphism */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <FileText className="w-5 h-5 text-[#F13544]" />
                                <span className="text-sm font-medium text-white/80">Détail de l'inscription</span>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-bold">Inscription #{registration.registrationNumber}</h1>
                            <p className="text-white/70 mt-1">Consultez et gérez les détails de cette inscription</p>
                        </div>
                        <div className="flex gap-2 flex-wrap">
                            <Button onClick={handlePrint} variant="outline" className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20">
                                <Printer className="w-4 h-4 mr-2" />
                                Imprimer
                            </Button>
                            <Button onClick={() => setEditDialogOpen(true)} variant="outline" className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20">
                                <Edit className="w-4 h-4 mr-2" />
                                Modifier
                            </Button>
                            <Button onClick={() => setDeleteDialogOpen(true)} variant="destructive" className="bg-red-500/20 backdrop-blur-sm border-red-500/30 text-white hover:bg-red-500/30">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Badges de statut */}
            <div className="flex flex-wrap gap-3">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${statusInfo.bg} border`}>
                    <StatusIcon className={`w-4 h-4 ${statusInfo.color}`} />
                    <span className={`font-medium ${statusInfo.color}`}>{statusInfo.label}</span>
                </div>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl ${paymentInfo.bg} border`}>
                    <CreditCard className={`w-4 h-4 ${paymentInfo.color}`} />
                    <span className={`font-medium ${paymentInfo.color}`}>{paymentInfo.label}</span>
                </div>
            </div>

            {/* Actions rapides */}
            <div className="flex flex-wrap gap-3">
                {registration.status === 'en_attente' && (
                    <Button onClick={handleConfirm} className="bg-emerald-500 text-white hover:bg-emerald-600">
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Confirmer l'inscription
                    </Button>
                )}
                {registration.status !== 'annule' && registration.status !== 'complete' && (
                    <Button onClick={handleCancel} variant="outline" className="border-red-300 text-red-600 hover:bg-red-50">
                        <XCircle className="w-4 h-4 mr-2" />
                        Annuler l'inscription
                    </Button>
                )}
                <Button onClick={handleSendReminder} variant="outline" className="border-blue-300 text-blue-600 hover:bg-blue-50">
                    <Send className="w-4 h-4 mr-2" />
                    Envoyer un rappel
                </Button>
            </div>

            {/* Contenu principal */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Colonne gauche - Informations apprenant */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Carte apprenant */}
                    <Card className="border-0 shadow-md overflow-hidden">
                        <div className="bg-gradient-to-br from-[#010B40] to-[#F13544] p-6 text-center text-white">
                            <Avatar className="w-24 h-24 mx-auto border-4 border-white shadow-lg">
                                <AvatarFallback className="text-2xl bg-white text-[#010B40]">
                                    {getInitials(registration.userName)}
                                </AvatarFallback>
                            </Avatar>
                            <h2 className="text-xl font-bold mt-3">{registration.userName}</h2>
                            <p className="text-white/70 text-sm">Apprenant</p>
                        </div>
                        <CardContent className="p-5 space-y-4">
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                    <Mail className="w-4 h-4 text-[#F13544]" />
                                    <a href={`mailto:${registration.userEmail}`} className="text-gray-600 hover:text-[#F13544]">
                                        {registration.userEmail}
                                    </a>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Phone className="w-4 h-4 text-[#F13544]" />
                                    <a href={`tel:${registration.userPhone}`} className="text-gray-600 hover:text-[#F13544]">
                                        {registration.userPhone}
                                    </a>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                    <Calendar className="w-4 h-4 text-[#F13544]" />
                                    <span className="text-gray-600">Inscrit le {formatDateUtil(registration.createdAt)}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Informations de paiement */}
                    {registration.paymentStatus !== 'non_requis' && registration.paymentDetails && (
                        <Card className="border-0 shadow-md">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <CreditCard className="w-5 h-5 text-[#F13544]" />
                                    Détails du paiement
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Montant</span>
                                    <span className="font-semibold">
                                        {registration.paymentDetails.amount.toLocaleString()} {registration.paymentDetails.currency}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Méthode</span>
                                    <span>{registration.paymentDetails.method || 'Non spécifiée'}</span>
                                </div>
                                {registration.paymentDetails.transactionId && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Transaction ID</span>
                                        <span className="font-mono text-xs">{registration.paymentDetails.transactionId}</span>
                                    </div>
                                )}
                                {registration.paymentDetails.paidAt && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Date de paiement</span>
                                        <span>{formatDateUtil(registration.paymentDetails.paidAt)}</span>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* Colonne droite - Détails formation et session */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Tabs */}
                    <Tabs defaultValue="formation" className="w-full">
                        <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                            <TabsTrigger value="formation" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                                Formation
                            </TabsTrigger>
                            <TabsTrigger value="session" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                                Session
                            </TabsTrigger>
                            <TabsTrigger value="motivation" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                                Motivation
                            </TabsTrigger>
                            <TabsTrigger value="historique" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                                Historique
                            </TabsTrigger>
                        </TabsList>

                        <TabsContent value="formation" className="mt-4">
                            <Card className="border-0 shadow-md">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <BookOpen className="w-5 h-5 text-[#F13544]" />
                                        {registration.formation?.title || 'Formation'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex flex-wrap gap-2">
                                        <Badge variant="secondary">{registration.formation?.category}</Badge>
                                        <Badge variant="secondary">{registration.formation?.level}</Badge>
                                        <Badge variant="secondary">{registration.formation?.duration}</Badge>
                                    </div>
                                    <p className="text-gray-600">{registration.formation?.description}</p>
                                    <Link href={`/admin/formations/${registration.formation?._id}`}>
                                        <Button variant="outline" className="mt-2">
                                            Voir la formation
                                            <ChevronRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="session" className="mt-4">
                            <SessionInfoCard session={registration.session} />
                        </TabsContent>

                        <TabsContent value="motivation" className="mt-4">
                            <Card className="border-0 shadow-md">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <MessageSquare className="w-5 h-5 text-[#F13544]" />
                                        Motivation de l'apprenant
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {registration.motivation ? (
                                        <div className="p-4 bg-gray-50 rounded-lg italic text-gray-600">
                                            "{registration.motivation}"
                                        </div>
                                    ) : (
                                        <p className="text-gray-400 italic">Aucune motivation fournie</p>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>

                        <TabsContent value="historique" className="mt-4">
                            <Card className="border-0 shadow-md">
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Clock className="w-5 h-5 text-[#F13544]" />
                                        Historique de l'inscription
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Date d'inscription</span>
                                        <span>{formatDateUtil(registration.createdAt)}</span>
                                    </div>
                                    <Separator />
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Dernière modification</span>
                                        <span>{formatDateUtil(registration.updatedAt)}</span>
                                    </div>
                                    {registration.confirmationSentAt && (
                                        <>
                                            <Separator />
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Email de confirmation envoyé le</span>
                                                <span>{formatDateUtil(registration.confirmationSentAt)}</span>
                                            </div>
                                        </>
                                    )}
                                    {registration.reminderSentAt && (
                                        <>
                                            <Separator />
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Rappel envoyé le</span>
                                                <span>{formatDateUtil(registration.reminderSentAt)}</span>
                                            </div>
                                        </>
                                    )}
                                    {registration.attendedAt && (
                                        <>
                                            <Separator />
                                            <div className="flex justify-between text-sm">
                                                <span className="text-gray-500">Présence confirmée le</span>
                                                <span>{formatDateUtil(registration.attendedAt)}</span>
                                            </div>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>

                    {/* Notes internes */}
                    {registration.notes && (
                        <Card className="border-0 shadow-md bg-amber-50/30">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-amber-600" />
                                    Notes internes
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-600 italic">{registration.notes}</p>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </div>

            {/* Dialog de modification */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="max-w-lg rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Edit className="w-5 h-5 text-[#F13544]" />
                            Modifier l'inscription
                        </DialogTitle>
                        <DialogDescription>
                            Mettez à jour le statut ou ajoutez des notes
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label>Statut</Label>
                            <Select value={editForm.status} onValueChange={(v) => setEditForm({ ...editForm, status: v })}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="en_attente">En attente</SelectItem>
                                    <SelectItem value="confirme">Confirmé</SelectItem>
                                    <SelectItem value="complete">Complété</SelectItem>
                                    <SelectItem value="liste_attente">Liste d'attente</SelectItem>
                                    <SelectItem value="absent">Absent</SelectItem>
                                    <SelectItem value="annule">Annulé</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Statut de paiement</Label>
                            <Select value={editForm.paymentStatus} onValueChange={(v) => setEditForm({ ...editForm, paymentStatus: v })}>
                                <SelectTrigger className="mt-1">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="non_requis">Non requis</SelectItem>
                                    <SelectItem value="en_attente">En attente</SelectItem>
                                    <SelectItem value="paye">Payé</SelectItem>
                                    <SelectItem value="rembourse">Remboursé</SelectItem>
                                    <SelectItem value="echoue">Échoué</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div>
                            <Label>Notes internes</Label>
                            <Textarea
                                value={editForm.notes}
                                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                                placeholder="Ajoutez des notes internes..."
                                rows={3}
                                className="mt-1"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                            Annuler
                        </Button>
                        <Button onClick={handleUpdateStatus} disabled={actionLoading} className="bg-[#F13544] hover:bg-[#F13544]/80">
                            {actionLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Enregistrer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Dialog de suppression */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-500" />
                            Confirmer la suppression
                        </DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer l'inscription de{' '}
                            <strong className="text-[#010B40]">{registration.userName}</strong> ?
                            <br />
                            <span className="text-red-500 text-sm">Cette action est irréversible.</span>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                            Annuler
                        </Button>
                        <Button onClick={handleDelete} disabled={actionLoading} className="bg-red-500 text-white hover:bg-red-600">
                            {actionLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}