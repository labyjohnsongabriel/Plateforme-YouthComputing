// src/app/(admin)/admin/sessions/[id]/inscriptions/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Users, Calendar, MapPin, Clock,
    Search, Download, Mail, Phone, CheckCircle,
    XCircle, Clock as ClockIcon, MoreVertical,
    Eye, Edit, Trash2, Send, UserCheck, UserX,
    Loader2, RefreshCw, Filter, X, ChevronLeft,
    ChevronRight, AlertCircle, FileText, Printer,
    Star, Award, TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { sessionsService } from '@/services/sessions.service';
import api from '@/services/http/api';
import { formatDate } from '@/lib/utils';

interface Registration {
    _id: string;
    registrationNumber: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    motivation?: string;
    status: 'en_attente' | 'confirme' | 'annule' | 'liste_attente' | 'absent' | 'complete';
    paymentStatus: 'non_requis' | 'en_attente' | 'paye' | 'rembourse' | 'echoue';
    createdAt: string;
    attendedAt?: string;
    notes?: string;
}

interface Session {
    _id: string;
    title: string;
    formation: {
        _id: string;
        title: string;
    };
    startDate: string;
    endDate: string;
    location?: {
        type: string;
        city?: string;
        address?: string;
    };
    maxParticipants: number;
    currentParticipants: number;
    status: string;
}

const statusConfig: Record<string, { label: string; color: string; icon: any }> = {
    en_attente: { label: 'En attente', color: 'bg-amber-100 text-amber-700', icon: ClockIcon },
    confirme: { label: 'Confirmé', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
    annule: { label: 'Annulé', color: 'bg-red-100 text-red-700', icon: XCircle },
    liste_attente: { label: 'Liste d\'attente', color: 'bg-blue-100 text-blue-700', icon: Users },
    absent: { label: 'Absent', color: 'bg-gray-100 text-gray-700', icon: UserX },
    complete: { label: 'Complété', color: 'bg-purple-100 text-purple-700', icon: Award },
};

const paymentStatusConfig: Record<string, { label: string; color: string }> = {
    non_requis: { label: 'Non requis', color: 'bg-gray-100 text-gray-600' },
    en_attente: { label: 'En attente', color: 'bg-amber-100 text-amber-600' },
    paye: { label: 'Payé', color: 'bg-emerald-100 text-emerald-600' },
    rembourse: { label: 'Remboursé', color: 'bg-blue-100 text-blue-600' },
    echoue: { label: 'Échoué', color: 'bg-red-100 text-red-600' },
};

// Composant StatsCard
function StatsCard({ title, value, icon: Icon, color, gradient }: any) {
    return (
        <Card className="relative overflow-hidden group hover:shadow-lg transition-all duration-300 border-0">
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5 group-hover:opacity-10 transition-opacity`} />
            <CardContent className="p-4 relative">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">{title}</p>
                        <p className="text-2xl font-bold text-[#010B40]">{value}</p>
                    </div>
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-5 h-5 text-white" />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

export default function SessionInscriptionsPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const id = params.id as string;

    const [session, setSession] = useState<Session | null>(null);
    const [registrations, setRegistrations] = useState<Registration[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [activeTab, setActiveTab] = useState('all');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
    const [stats, setStats] = useState({
        total: 0,
        en_attente: 0,
        confirme: 0,
        complete: 0,
        taux_remplissage: 0
    });

    useEffect(() => {
        loadData();
    }, [id, pagination.page, activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            // Charger la session
            const sessionData = await sessionsService.getSessionById(id);
            setSession(sessionData);

            // Charger les inscriptions
            const status = activeTab !== 'all' ? activeTab : undefined;
            const response = await api.get(`/sessions/${id}/registrations`, {
                params: {
                    page: pagination.page,
                    limit: pagination.limit,
                    status
                }
            });

            const registrationsData = response.data.data.registrations || response.data.data || [];
            setRegistrations(registrationsData);
            setPagination(response.data.data.pagination || { page: 1, limit: 10, total: 0, pages: 0 });

            // Calculer les stats
            const total = registrationsData.length;
            const en_attente = registrationsData.filter((r: Registration) => r.status === 'en_attente').length;
            const confirme = registrationsData.filter((r: Registration) => r.status === 'confirme').length;
            const complete = registrationsData.filter((r: Registration) => r.status === 'complete').length;
            const taux_remplissage = sessionData.maxParticipants > 0
                ? Math.round((sessionData.currentParticipants / sessionData.maxParticipants) * 100)
                : 0;

            setStats({ total, en_attente, confirme, complete, taux_remplissage });
        } catch (error) {
            console.error('Error loading data:', error);
            toast({ title: 'Erreur', description: 'Impossible de charger les données', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (registrationId: string, status: string) => {
        setActionLoading(true);
        try {
            await api.put(`/registrations/${registrationId}`, { status });
            toast({ title: 'Succès', description: 'Statut mis à jour', variant: 'success' });
            loadData();
        } catch (error) {
            console.error('Error updating status:', error);
            toast({ title: 'Erreur', description: 'Impossible de mettre à jour', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleConfirm = async (registrationId: string) => {
        setActionLoading(true);
        try {
            await api.post(`/registrations/${registrationId}/confirm`);
            toast({ title: 'Succès', description: 'Inscription confirmée', variant: 'success' });
            loadData();
        } catch (error) {
            console.error('Error confirming:', error);
            toast({ title: 'Erreur', description: 'Impossible de confirmer', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async (registrationId: string) => {
        setActionLoading(true);
        try {
            await api.post(`/registrations/${registrationId}/cancel`);
            toast({ title: 'Succès', description: 'Inscription annulée', variant: 'success' });
            loadData();
        } catch (error) {
            console.error('Error cancelling:', error);
            toast({ title: 'Erreur', description: 'Impossible d\'annuler', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleSendReminder = async (registrationId: string) => {
        setActionLoading(true);
        try {
            await api.post(`/registrations/${registrationId}/reminder`);
            toast({ title: 'Succès', description: 'Rappel envoyé', variant: 'success' });
        } catch (error) {
            console.error('Error sending reminder:', error);
            toast({ title: 'Erreur', description: 'Impossible d\'envoyer le rappel', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedRegistration) return;
        setActionLoading(true);
        try {
            await api.delete(`/registrations/${selectedRegistration._id}`);
            toast({ title: 'Succès', description: 'Inscription supprimée', variant: 'success' });
            loadData();
            setDeleteDialogOpen(false);
            setSelectedRegistration(null);
        } catch (error) {
            console.error('Error deleting:', error);
            toast({ title: 'Erreur', description: 'Impossible de supprimer', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get(`/sessions/${id}/registrations/export`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `inscriptions_session_${id}_${Date.now()}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            toast({ title: 'Succès', description: 'Export lancé', variant: 'success' });
        } catch (error) {
            console.error('Error exporting:', error);
            toast({ title: 'Erreur', description: 'Impossible d\'exporter', variant: 'destructive' });
        }
    };

    const filteredRegistrations = registrations.filter(reg => {
        if (!searchTerm) return true;
        return reg.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            reg.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
            reg.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase());
    });

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        setActiveTab('all');
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des inscriptions...</p>
                </div>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <AlertCircle className="w-12 h-12 text-gray-400" />
                <p className="text-gray-500">Session non trouvée</p>
                <Link href="/admin/sessions">
                    <Button variant="outline">Retour aux sessions</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen">
            {/* Header */}
            <div className="flex flex-col gap-4">
                <Link href="/admin/sessions" className="inline-flex items-center gap-2 text-gray-600 hover:text-[#F13544] transition-colors w-fit">
                    <ArrowLeft className="w-4 h-4" />
                    Retour aux sessions
                </Link>

                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                    <div className="relative z-10">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Calendar className="w-5 h-5 text-[#F13544]" />
                                    <span className="text-sm font-medium text-white/80">Gestion des inscriptions</span>
                                </div>
                                <h1 className="text-2xl md:text-3xl font-bold">{session.title}</h1>
                                <p className="text-white/70 mt-2">
                                    {session.formation?.title} • Du {formatDate(session.startDate)} au {formatDate(session.endDate)}
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <Button onClick={handleExport} variant="outline" className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20">
                                    <Download className="w-4 h-4 mr-2" />
                                    Exporter CSV
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard title="Total inscriptions" value={stats.total} icon={Users} gradient="from-[#010B40] to-[#F13544]" />
                <StatsCard title="En attente" value={stats.en_attente} icon={ClockIcon} gradient="from-amber-500 to-orange-500" />
                <StatsCard title="Confirmées" value={stats.confirme} icon={CheckCircle} gradient="from-emerald-500 to-teal-500" />
                <StatsCard title="Taux remplissage" value={`${stats.taux_remplissage}%`} icon={TrendingUp} gradient="from-purple-500 to-pink-500" />
            </div>

            {/* Session Info Card */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#F13544]/10 flex items-center justify-center">
                                <Users className="w-6 h-6 text-[#F13544]" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Capacité de la session</p>
                                <p className="text-2xl font-bold text-[#010B40]">
                                    {session.currentParticipants} / {session.maxParticipants} inscrits
                                </p>
                            </div>
                        </div>
                        <div className="flex-1 max-w-md">
                            <Progress value={stats.taux_remplissage} className="h-2" />
                            <p className="text-xs text-gray-500 mt-1">
                                {stats.taux_remplissage >= 90 ? '⚠️ Session presque complète' :
                                    stats.taux_remplissage >= 70 ? '📈 Bonne affluence' :
                                        stats.taux_remplissage >= 30 ? '👍 Places disponibles' : '🎯 Encore des places'}
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                    <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        Toutes
                    </TabsTrigger>
                    <TabsTrigger value="en_attente" className="rounded-lg data-[state=active]:bg-amber-500 data-[state=active]:text-white">
                        En attente
                    </TabsTrigger>
                    <TabsTrigger value="confirme" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white">
                        Confirmés
                    </TabsTrigger>
                    <TabsTrigger value="complete" className="rounded-lg data-[state=active]:bg-purple-500 data-[state=active]:text-white">
                        Complétés
                    </TabsTrigger>
                    <TabsTrigger value="annule" className="rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white">
                        Annulés
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {/* Filters */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-5">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[250px]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input
                                    placeholder="Rechercher par nom, email ou numéro..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 rounded-xl"
                                />
                            </div>
                        </div>
                        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                            <SelectTrigger className="w-[180px] rounded-xl">
                                <SelectValue placeholder="Statut" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous les statuts</SelectItem>
                                <SelectItem value="en_attente">En attente</SelectItem>
                                <SelectItem value="confirme">Confirmé</SelectItem>
                                <SelectItem value="complete">Complété</SelectItem>
                                <SelectItem value="liste_attente">Liste d'attente</SelectItem>
                                <SelectItem value="absent">Absent</SelectItem>
                                <SelectItem value="annule">Annulé</SelectItem>
                            </SelectContent>
                        </Select>
                        {(searchTerm || selectedStatus !== 'all' || activeTab !== 'all') && (
                            <Button variant="ghost" onClick={resetFilters} className="rounded-xl text-[#F13544]">
                                <X className="w-4 h-4 mr-2" />
                                Réinitialiser
                            </Button>
                        )}
                        <Button variant="outline" onClick={loadData} className="rounded-xl">
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Actualiser
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card className="border-0 shadow-md overflow-hidden">
                <CardContent className="p-0 overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50/50">
                                <TableHead className="font-semibold">N° inscription</TableHead>
                                <TableHead className="font-semibold">Apprenant</TableHead>
                                <TableHead className="font-semibold">Contact</TableHead>
                                <TableHead className="font-semibold">Statut</TableHead>
                                <TableHead className="font-semibold">Paiement</TableHead>
                                <TableHead className="font-semibold">Date</TableHead>
                                <TableHead className="font-semibold text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredRegistrations.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-12">
                                        <div className="flex flex-col items-center gap-2">
                                            <AlertCircle className="w-12 h-12 text-gray-300" />
                                            <p className="text-gray-500">Aucune inscription trouvée</p>
                                            <Button variant="link" onClick={resetFilters} className="text-[#F13544]">
                                                Réinitialiser les filtres
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredRegistrations.map((reg) => {
                                    const statusInfo = statusConfig[reg.status] || statusConfig.en_attente;
                                    const StatusIcon = statusInfo.icon;
                                    const paymentInfo = paymentStatusConfig[reg.paymentStatus] || paymentStatusConfig.non_requis;

                                    return (
                                        <TableRow key={reg._id} className="hover:bg-gray-50/50 transition-colors group">
                                            <TableCell className="font-mono text-xs font-semibold">
                                                {reg.registrationNumber}
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white text-xs">
                                                            {getInitials(reg.userName)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium text-[#010B40]">{reg.userName}</p>
                                                        {reg.userPhone && (
                                                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                                                <Phone className="w-3 h-3" />
                                                                {reg.userPhone}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-2">
                                                    <Mail className="w-3 h-3 text-gray-400" />
                                                    <span className="text-sm text-gray-600">{reg.userEmail}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={`${statusInfo.color} border-0 px-2 py-1 rounded-lg flex items-center gap-1 w-fit`}>
                                                    <StatusIcon className="w-3 h-3" />
                                                    {statusInfo.label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={`${paymentInfo.color} border-0 px-2 py-1 rounded-lg`}>
                                                    {paymentInfo.label}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-sm text-gray-500">
                                                {formatDate(reg.createdAt)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <MoreVertical className="w-4 h-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end" className="w-48">
                                                        <DropdownMenuItem asChild>
                                                            <Link href={`/admin/registrations/${reg._id}`}>
                                                                <Eye className="w-4 h-4 mr-2 text-blue-500" />
                                                                Voir détails
                                                            </Link>
                                                        </DropdownMenuItem>
                                                        {reg.status === 'en_attente' && (
                                                            <DropdownMenuItem onClick={() => handleConfirm(reg._id)}>
                                                                <CheckCircle className="w-4 h-4 mr-2 text-emerald-500" />
                                                                Confirmer
                                                            </DropdownMenuItem>
                                                        )}
                                                        {reg.status !== 'annule' && reg.status !== 'complete' && (
                                                            <DropdownMenuItem onClick={() => handleCancel(reg._id)}>
                                                                <XCircle className="w-4 h-4 mr-2 text-red-500" />
                                                                Annuler
                                                            </DropdownMenuItem>
                                                        )}
                                                        <DropdownMenuItem onClick={() => handleSendReminder(reg._id)}>
                                                            <Send className="w-4 h-4 mr-2 text-blue-500" />
                                                            Envoyer rappel
                                                        </DropdownMenuItem>
                                                        <DropdownMenuSub>
                                                            <DropdownMenuSubTrigger>
                                                                <Edit className="w-4 h-4 mr-2 text-amber-500" />
                                                                Changer statut
                                                            </DropdownMenuSubTrigger>
                                                            <DropdownMenuSubContent>
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'en_attente')}>
                                                                    En attente
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'confirme')}>
                                                                    Confirmé
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'complete')}>
                                                                    Complété
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'absent')}>
                                                                    Absent
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem onClick={() => handleUpdateStatus(reg._id, 'annule')}>
                                                                    Annulé
                                                                </DropdownMenuItem>
                                                            </DropdownMenuSubContent>
                                                        </DropdownMenuSub>
                                                        <DropdownMenuItem
                                                            onClick={() => {
                                                                setSelectedRegistration(reg);
                                                                setDeleteDialogOpen(true);
                                                            }}
                                                            className="text-red-600"
                                                        >
                                                            <Trash2 className="w-4 h-4 mr-2" />
                                                            Supprimer
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Pagination */}
            {pagination.pages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl p-4 shadow-sm">
                    <p className="text-sm text-gray-500">
                        Affichage de {(pagination.page - 1) * pagination.limit + 1} à {Math.min(pagination.page * pagination.limit, pagination.total)} sur {pagination.total} inscriptions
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
                        <span className="flex items-center px-4 text-sm text-gray-600">
                            Page {pagination.page} sur {pagination.pages}
                        </span>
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
                </div>
            )}

            {/* Delete Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-500" />
                            Confirmer la suppression
                        </DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer l'inscription de{' '}
                            <strong className="text-[#010B40]">{selectedRegistration?.userName}</strong> ?
                            <br />
                            <span className="text-red-500 text-sm">Cette action est irréversible.</span>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2">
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
        </div>
    );
}