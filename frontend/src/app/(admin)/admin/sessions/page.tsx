// src/app/(admin)/admin/sessions/page.tsx
'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Calendar, MapPin, Users, Edit, Trash2, Eye,
    MoreVertical, Loader2, Search, X, RefreshCw,
    CheckCircle, XCircle, Clock, Filter, TrendingUp,
    Award, AlertCircle, ChevronLeft, ChevronRight,
    Sparkles, FileText, Download, Printer, CalendarDays,
    Zap, Target, Building2, GraduationCap, BookOpen,
    Video, Globe, Phone, Mail, User, Star, Heart
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
    DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { sessionsService } from '@/services/sessions.service';
import type { FormationSession } from '@/types/formation.types';

// Configuration des couleurs
const NAVY = '#010B40';
const RED = '#F13544';
const GRADIENT_PRIMARY = `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)`;

// Animation variants
const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
};

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1
        }
    }
};

const statusConfig: Record<string, { label: string; color: string; bg: string; icon: any; gradient: string }> = {
    planifiee: {
        label: 'Planifiée',
        color: 'text-blue-700',
        bg: 'bg-blue-50 border-blue-200',
        icon: Clock,
        gradient: 'from-blue-500 to-indigo-500'
    },
    en_cours: {
        label: 'En cours',
        color: 'text-green-700',
        bg: 'bg-green-50 border-green-200',
        icon: Zap,
        gradient: 'from-green-500 to-emerald-500'
    },
    terminee: {
        label: 'Terminée',
        color: 'text-gray-700',
        bg: 'bg-gray-50 border-gray-200',
        icon: CheckCircle,
        gradient: 'from-gray-500 to-slate-500'
    },
    annulee: {
        label: 'Annulée',
        color: 'text-red-700',
        bg: 'bg-red-50 border-red-200',
        icon: XCircle,
        gradient: 'from-red-500 to-rose-500'
    },
    complete: {
        label: 'Complète',
        color: 'text-amber-700',
        bg: 'bg-amber-50 border-amber-200',
        icon: Users,
        gradient: 'from-amber-500 to-orange-500'
    },
};

// Composant StatsCard
function StatsCard({ title, value, icon: Icon, gradient, trend, subtitle, delay = 0 }: any) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
        >
            <Card className="relative overflow-hidden group border-0 bg-white shadow-lg hover:shadow-xl transition-all duration-300">
                <div className="absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity" style={{ background: GRADIENT_PRIMARY }} />
                <CardContent className="p-6 relative">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-gray-500">{title}</p>
                            <p className="text-3xl font-bold" style={{ color: NAVY }}>{value}</p>
                            {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
                            {trend && (
                                <div className="flex items-center gap-1 mt-2">
                                    <TrendingUp className="w-3 h-3 text-emerald-500" />
                                    <span className="text-xs text-emerald-600">{trend}</span>
                                </div>
                            )}
                        </div>
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                            <Icon className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <Progress value={65} className="h-1 mt-4 bg-gray-100" />
                </CardContent>
            </Card>
        </motion.div>
    );
}

// Composant CapacityBar amélioré
function CapacityBar({ current, max }: { current: number; max: number }) {
    const percentage = max > 0 ? (current / max) * 100 : 0;
    let colorClass = 'bg-emerald-500';
    let statusText = 'Bon taux de remplissage';

    if (percentage >= 90) {
        colorClass = 'bg-red-500';
        statusText = 'Session presque complète';
    } else if (percentage >= 70) {
        colorClass = 'bg-amber-500';
        statusText = 'Remplissage élevé';
    } else if (percentage >= 50) {
        colorClass = 'bg-blue-500';
        statusText = 'Remplissage correct';
    } else {
        statusText = 'Places disponibles';
    }

    return (
        <div className="w-full">
            <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">{statusText}</span>
                <span className={`font-semibold ${percentage >= 90 ? 'text-red-600' : percentage >= 70 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {Math.round(percentage)}%
                </span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ duration: 0.8 }}
                    className={`h-full rounded-full transition-all duration-500 ${colorClass}`}
                />
            </div>
        </div>
    );
}

// Composant SessionRow amélioré
const SessionRow = ({ session, onUpdateStatus, onDelete, onViewDetails, onViewInscriptions, onEdit, index }: any) => {
    const formationTitle = typeof session.formation === 'string' ? '' : session.formation?.title;
    const statusInfo = statusConfig[session.status] || statusConfig.planifiee;
    const StatusIcon = statusInfo.icon;
    const availableSpots = (session.maxParticipants || 0) - (session.currentParticipants || 0);
    const fillPercentage = session.maxParticipants > 0 ? ((session.currentParticipants || 0) / session.maxParticipants) * 100 : 0;

    return (
        <motion.tr
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="hover:bg-gray-50/50 transition-colors group border-b border-gray-100"
        >
            <TableCell>
                <div>
                    <p className="font-semibold" style={{ color: NAVY }}>{formationTitle || '—'}</p>
                    {session.title && (
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            {session.title}
                        </p>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <div className="text-sm">
                    <div className="font-medium flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#F13544]" />
                        {new Date(session.startDate).toLocaleDateString('fr-FR')}
                    </div>
                    <div className="text-gray-400 text-xs mt-0.5">
                        → {new Date(session.endDate).toLocaleDateString('fr-FR')}
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-1.5">
                    {session.isOnline ? (
                        <Video className="w-3.5 h-3.5 text-blue-500" />
                    ) : (
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                    )}
                    <span className="text-sm">
                        {session.isOnline ? 'En ligne' : (session.location?.city || session.location?.type || '-')}
                    </span>
                </div>
            </TableCell>
            <TableCell>
                <div className="text-sm">
                    <span className="font-medium">{session.maxParticipants || 0}</span>
                    <span className="text-gray-400"> places</span>
                </div>
            </TableCell>
            <TableCell className="min-w-[180px]">
                <CapacityBar
                    current={session.currentParticipants || 0}
                    max={session.maxParticipants || 0}
                />
                <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                    <Users className="w-3 h-3" />
                    <span>{session.currentParticipants || 0} / {session.maxParticipants || 0} inscrits</span>
                    {availableSpots <= 5 && availableSpots > 0 && (
                        <span className="text-amber-600 ml-2 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            Plus que {availableSpots} place(s)
                        </span>
                    )}
                    {availableSpots === 0 && fillPercentage >= 100 && (
                        <span className="text-red-600 ml-2 flex items-center gap-1">
                            <XCircle className="w-3 h-3" />
                            Complet
                        </span>
                    )}
                </div>
            </TableCell>
            <TableCell>
                <Badge className={`${statusInfo.bg} border-0 font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit`}>
                    <StatusIcon className="w-3 h-3" style={{ color: statusInfo.color.split(' ')[1] }} />
                    <span className={statusInfo.color}>{statusInfo.label}</span>
                </Badge>
            </TableCell>
            <TableCell className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-lg border-0">
                        <DropdownMenuItem onClick={() => onViewDetails(session._id)} className="rounded-lg cursor-pointer">
                            <Eye className="w-4 h-4 mr-2 text-blue-500" />
                            Voir détails
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onViewInscriptions(session._id)} className="rounded-lg cursor-pointer">
                            <Users className="w-4 h-4 mr-2 text-green-500" />
                            Gérer les inscriptions
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onEdit(session)} className="rounded-lg cursor-pointer">
                            <Edit className="w-4 h-4 mr-2 text-amber-500" />
                            Modifier la session
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuSub>
                            <DropdownMenuSubTrigger className="rounded-lg">
                                <Clock className="w-4 h-4 mr-2 text-blue-500" />
                                Changer le statut
                            </DropdownMenuSubTrigger>
                            <DropdownMenuSubContent className="rounded-xl shadow-lg">
                                <DropdownMenuItem onClick={() => onUpdateStatus(session._id, 'planifiee')}>
                                    <Clock className="w-3 h-3 mr-2 text-blue-500" />
                                    Planifiée
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onUpdateStatus(session._id, 'en_cours')}>
                                    <Zap className="w-3 h-3 mr-2 text-green-500" />
                                    En cours
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onUpdateStatus(session._id, 'terminee')}>
                                    <CheckCircle className="w-3 h-3 mr-2 text-gray-500" />
                                    Terminée
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onUpdateStatus(session._id, 'complete')}>
                                    <Users className="w-3 h-3 mr-2 text-amber-500" />
                                    Complète
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => onUpdateStatus(session._id, 'annulee')}>
                                    <XCircle className="w-3 h-3 mr-2 text-red-500" />
                                    Annulée
                                </DropdownMenuItem>
                            </DropdownMenuSubContent>
                        </DropdownMenuSub>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                            onClick={() => onDelete(session)}
                            className="rounded-lg cursor-pointer text-red-600 focus:text-red-600"
                        >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer définitivement
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </TableCell>
        </motion.tr>
    );
};

// Modal de suppression
function DeleteDialog({ open, onOpenChange, onConfirm, session, isLoading }: any) {
    if (!session) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="rounded-2xl max-w-md">
                <DialogHeader>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                            <Trash2 className="w-5 h-5 text-red-500" />
                        </div>
                        <DialogTitle className="text-xl">Confirmer la suppression</DialogTitle>
                    </div>
                    <DialogDescription className="text-gray-600">
                        Êtes-vous sûr de vouloir supprimer cette session ?
                    </DialogDescription>
                </DialogHeader>
                <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                    <p className="text-sm text-red-600 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        Cette action est irréversible. Toutes les inscriptions associées seront supprimées.
                    </p>
                </div>
                <DialogFooter className="gap-2 mt-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl">
                        Annuler
                    </Button>
                    <Button
                        onClick={onConfirm}
                        disabled={isLoading}
                        className="bg-red-500 text-white hover:bg-red-600 rounded-xl"
                    >
                        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        <Trash2 className="w-4 h-4 mr-2" />
                        Supprimer définitivement
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

export default function AdminSessionsPage() {
    const [sessions, setSessions] = useState<FormationSession[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [activeTab, setActiveTab] = useState('all');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedSession, setSelectedSession] = useState<FormationSession | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
    const { toast } = useToast();

    const loadSessions = useCallback(async () => {
        setLoading(true);
        try {
            const status = activeTab !== 'all' ? activeTab : undefined;
            const filters: any = { page: pagination.page, limit: pagination.limit };
            if (status) filters.status = status;
            if (statusFilter !== 'all') filters.status = statusFilter;
            if (searchTerm) filters.search = searchTerm;

            const response = await sessionsService.getSessions(filters);
            setSessions(response.data);
            setPagination(response.pagination);
        } catch (error) {
            console.error('Error loading sessions:', error);
            toast({ title: 'Erreur', description: 'Impossible de charger les sessions', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, statusFilter, activeTab, searchTerm, toast]);

    useEffect(() => {
        loadSessions();
    }, [loadSessions]);

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await loadSessions();
        setTimeout(() => setIsRefreshing(false), 800);
        toast({ title: 'Succès', description: 'Liste actualisée', variant: 'success' });
    };

    const handleDelete = async () => {
        if (!selectedSession) return;
        setActionLoading(true);
        try {
            await sessionsService.deleteSession(selectedSession._id);
            toast({ title: 'Succès', description: 'Session supprimée', variant: 'success' });
            loadSessions();
            setDeleteDialogOpen(false);
            setSelectedSession(null);
        } catch (error: any) {
            console.error('Error deleting session:', error);
            toast({ title: 'Erreur', description: error.response?.data?.message || 'Impossible de supprimer', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateStatus = async (id: string, status: string) => {
        setActionLoading(true);
        try {
            await sessionsService.updateSessionStatus(id, status);
            toast({ title: 'Succès', description: 'Statut mis à jour', variant: 'success' });
            loadSessions();
        } catch (error) {
            console.error('Error updating status:', error);
            toast({ title: 'Erreur', description: 'Impossible de mettre à jour', variant: 'destructive' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleViewDetails = (id: string) => {
        window.open(`/admin/sessions/${id}`, '_blank');
    };

    const handleViewInscriptions = (id: string) => {
        window.open(`/admin/sessions/${id}/inscriptions`, '_blank');
    };

    const handleEdit = (session: FormationSession) => {
        window.open(`/admin/sessions/${session._id}/edit`, '_blank');
    };

    const resetFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setActiveTab('all');
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const stats = {
        total: pagination.total,
        planifiee: sessions.filter(s => s.status === 'planifiee').length,
        en_cours: sessions.filter(s => s.status === 'en_cours').length,
        complete: sessions.filter(s => s.status === 'complete').length,
        terminee: sessions.filter(s => s.status === 'terminee').length,
        annulee: sessions.filter(s => s.status === 'annulee').length,
        taux_remplissage_moyen: sessions.length > 0
            ? Math.round(sessions.reduce((acc, s) => acc + ((s.currentParticipants || 0) / (s.maxParticipants || 1) * 100), 0) / sessions.length)
            : 0,
    };

    const hasActiveFilters = searchTerm || statusFilter !== 'all' || activeTab !== 'all';

    if (loading && sessions.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 rounded-full border-4 border-t-[#F13544] border-r-[#010B40] border-b-[#F13544] border-l-[#010B40] mx-auto mb-4"
                    />
                    <p className="text-gray-500">Chargement des sessions...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <DeleteDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDelete}
                session={selectedSession}
                isLoading={actionLoading}
            />

            <div className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen">
                {/* Header avec effet glassmorphism */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative overflow-hidden rounded-2xl p-8 text-white"
                    style={{ background: GRADIENT_PRIMARY }}
                >
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                    <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.1)_0px,transparent_60%)]" />

                    <div className="relative z-10">
                        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="p-1 rounded-lg bg-white/20 backdrop-blur-sm">
                                        <CalendarDays className="w-4 h-4" />
                                    </div>
                                    <span className="text-sm font-medium text-white/80">Administration</span>
                                </div>
                                <h1 className="text-3xl md:text-4xl font-bold">Gestion des sessions</h1>
                                <p className="text-white/70 mt-2">Gérez et suivez toutes les sessions de formation</p>
                            </div>
                            <div className="flex gap-3">
                                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                    <Link href="/admin/sessions/nouvelle">
                                        <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-lg rounded-xl">
                                            <Plus className="w-4 h-4 mr-2" />
                                            Nouvelle session
                                        </Button>
                                    </Link>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Cards */}
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
                >
                    <StatsCard
                        title="Total sessions"
                        value={stats.total}
                        icon={Calendar}
                        gradient="from-[#010B40] to-[#F13544]"
                        subtitle="Toutes confondues"
                        delay={0}
                    />
                    <StatsCard
                        title="Planifiées"
                        value={stats.planifiee}
                        icon={Clock}
                        gradient="from-blue-500 to-indigo-500"
                        trend={`${stats.planifiee} à venir`}
                        delay={0.1}
                    />
                    <StatsCard
                        title="En cours"
                        value={stats.en_cours}
                        icon={Zap}
                        gradient="from-green-500 to-emerald-500"
                        trend="Actuellement actives"
                        delay={0.2}
                    />
                    <StatsCard
                        title="Taux remplissage"
                        value={`${stats.taux_remplissage_moyen}%`}
                        icon={TrendingUp}
                        gradient="from-purple-500 to-pink-500"
                        trend="Moyenne globale"
                        delay={0.3}
                    />
                </motion.div>

                {/* Tabs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                >
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                            <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                                Toutes
                            </TabsTrigger>
                            <TabsTrigger value="planifiee" className="rounded-lg data-[state=active]:bg-blue-500 data-[state=active]:text-white transition-all">
                                Planifiées
                            </TabsTrigger>
                            <TabsTrigger value="en_cours" className="rounded-lg data-[state=active]:bg-green-500 data-[state=active]:text-white transition-all">
                                En cours
                            </TabsTrigger>
                            <TabsTrigger value="complete" className="rounded-lg data-[state=active]:bg-amber-500 data-[state=active]:text-white transition-all">
                                Complètes
                            </TabsTrigger>
                            <TabsTrigger value="terminee" className="rounded-lg data-[state=active]:bg-gray-500 data-[state=active]:text-white transition-all">
                                Terminées
                            </TabsTrigger>
                            <TabsTrigger value="annulee" className="rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white transition-all">
                                Annulées
                            </TabsTrigger>
                        </TabsList>
                    </Tabs>
                </motion.div>

                {/* Filters */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <CardContent className="p-5">
                            <div className="flex flex-wrap gap-4">
                                <div className="flex-1 min-w-[250px]">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            placeholder="Rechercher par formation, lieu..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="pl-10 rounded-xl border-gray-200 focus:border-[#F13544] focus:ring-[#F13544] transition-all"
                                        />
                                        {searchTerm && (
                                            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                                <X className="h-3.5 w-3.5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <Select value={statusFilter} onValueChange={setStatusFilter}>
                                    <SelectTrigger className="w-[180px] rounded-xl">
                                        <SelectValue placeholder="Filtrer par statut" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        <SelectItem value="all">Tous les statuts</SelectItem>
                                        <SelectItem value="planifiee">📅 Planifiée</SelectItem>
                                        <SelectItem value="en_cours">⚡ En cours</SelectItem>
                                        <SelectItem value="terminee">✅ Terminée</SelectItem>
                                        <SelectItem value="complete">👥 Complète</SelectItem>
                                        <SelectItem value="annulee">❌ Annulée</SelectItem>
                                    </SelectContent>
                                </Select>
                                {hasActiveFilters && (
                                    <Button variant="ghost" onClick={resetFilters} className="rounded-xl text-[#F13544] hover:text-[#F13544]/80 hover:bg-[#F13544]/10">
                                        <X className="w-4 h-4 mr-2" />
                                        Réinitialiser
                                    </Button>
                                )}
                                <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing} className="rounded-xl">
                                    <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                                    Actualiser
                                </Button>
                            </div>

                            {/* Résumé filtres actifs */}
                            {hasActiveFilters && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500"
                                >
                                    <span className="font-medium">Filtres actifs :</span>
                                    {searchTerm && (
                                        <span className="bg-gray-100 px-2 py-1 rounded-full flex items-center gap-1">
                                            <Search className="w-2.5 h-2.5" />
                                            "{searchTerm}"
                                        </span>
                                    )}
                                    {statusFilter !== 'all' && (
                                        <span className="bg-gray-100 px-2 py-1 rounded-full">
                                            {statusConfig[statusFilter]?.label || statusFilter}
                                        </span>
                                    )}
                                    {activeTab !== 'all' && (
                                        <span className="bg-gray-100 px-2 py-1 rounded-full">
                                            {statusConfig[activeTab]?.label || activeTab}
                                        </span>
                                    )}
                                </motion.div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Table */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <CardContent className="p-0 overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100/50">
                                        <TableHead className="font-semibold py-4">Formation</TableHead>
                                        <TableHead className="font-semibold py-4">Dates</TableHead>
                                        <TableHead className="font-semibold py-4">Lieu</TableHead>
                                        <TableHead className="font-semibold py-4">Capacité</TableHead>
                                        <TableHead className="font-semibold py-4">Remplissage</TableHead>
                                        <TableHead className="font-semibold py-4">Statut</TableHead>
                                        <TableHead className="font-semibold py-4 text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    <AnimatePresence mode="wait">
                                        {sessions.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-16">
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className="flex flex-col items-center gap-3"
                                                    >
                                                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                                                            <Calendar className="w-10 h-10 text-gray-300" />
                                                        </div>
                                                        <p className="text-gray-500 font-medium">Aucune session trouvée</p>
                                                        <p className="text-sm text-gray-400">Essayez de modifier vos filtres de recherche</p>
                                                        {hasActiveFilters && (
                                                            <Button variant="link" onClick={resetFilters} className="text-[#F13544]">
                                                                Réinitialiser les filtres
                                                            </Button>
                                                        )}
                                                    </motion.div>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            sessions.map((session, index) => (
                                                <SessionRow
                                                    key={session._id}
                                                    session={session}
                                                    index={index}
                                                    onUpdateStatus={handleUpdateStatus}
                                                    onDelete={(session: FormationSession) => {
                                                        setSelectedSession(session);
                                                        setDeleteDialogOpen(true);
                                                    }}
                                                    onViewDetails={handleViewDetails}
                                                    onViewInscriptions={handleViewInscriptions}
                                                    onEdit={handleEdit}
                                                />
                                            ))
                                        )}
                                    </AnimatePresence>
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Pagination */}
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
                            <strong>{pagination.total}</strong> sessions
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                disabled={pagination.page <= 1}
                                className="rounded-lg transition-all"
                            >
                                <ChevronLeft className="w-4 h-4 mr-1" />
                                Précédent
                            </Button>
                            <div className="flex items-center gap-1">
                                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                    const pageNum = i + 1;
                                    return (
                                        <Button
                                            key={pageNum}
                                            variant={pagination.page === pageNum ? 'default' : 'outline'}
                                            size="sm"
                                            onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                                            className={`w-9 h-9 p-0 rounded-lg transition-all ${pagination.page === pageNum ? 'bg-[#F13544] text-white hover:bg-[#F13544]/90' : ''}`}
                                        >
                                            {pageNum}
                                        </Button>
                                    );
                                })}
                                {pagination.pages > 5 && <span className="px-2 text-gray-400">...</span>}
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                disabled={pagination.page >= pagination.pages}
                                className="rounded-lg transition-all"
                            >
                                Suivant
                                <ChevronRight className="w-4 h-4 ml-1" />
                            </Button>
                        </div>
                    </motion.div>
                )}
            </div>
        </>
    );
}

