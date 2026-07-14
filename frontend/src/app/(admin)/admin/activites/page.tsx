// src/app/(admin)/admin/activites/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation'; // ✅ Ajout de l'import
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Calendar, Users, Edit, Trash2, Eye,
    MoreVertical, Loader2, Search, X, RefreshCw,
    CheckCircle, XCircle, Clock, TrendingUp,
    AlertCircle, ChevronLeft, ChevronRight,
    Activity, Award, Tag, Video, MapPin, DollarSign,
    Filter, Download, Printer, Sparkles, WifiOff,
    Bell, Shield, Zap
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { useSocket } from '@/contexts/SocketContext';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/services/http/api';
import toast from 'react-hot-toast';

interface Activity {
    _id: string;
    title: string;
    description: string;
    type: 'formation' | 'evenement' | 'atelier' | 'webinaire' | 'meetup' | 'autre';
    status: 'planifiee' | 'en_cours' | 'terminee' | 'annulee';
    startDate: string;
    endDate: string;
    location?: string;
    maxParticipants?: number;
    currentParticipants?: number;
    image?: string;
    price?: number;
    isFree: boolean;
    isPublished: boolean;
    isFeatured: boolean;
    tags?: string[];
    createdAt: string;
    updatedAt: string;
}

const typeConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
    formation: { label: 'Formation', color: 'text-blue-700', bg: 'bg-blue-100', icon: Activity },
    evenement: { label: 'Événement', color: 'text-purple-700', bg: 'bg-purple-100', icon: Calendar },
    atelier: { label: 'Atelier', color: 'text-amber-700', bg: 'bg-amber-100', icon: Users },
    webinaire: { label: 'Webinaire', color: 'text-green-700', bg: 'bg-green-100', icon: Video },
    meetup: { label: 'Meetup', color: 'text-pink-700', bg: 'bg-pink-100', icon: Users },
    autre: { label: 'Autre', color: 'text-gray-700', bg: 'bg-gray-100', icon: Tag },
};

const statusConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
    planifiee: { label: 'Planifiée', color: 'text-blue-700', bg: 'bg-blue-100', icon: Clock },
    en_cours: { label: 'En cours', color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle },
    terminee: { label: 'Terminée', color: 'text-gray-700', bg: 'bg-gray-100', icon: CheckCircle },
    annulee: { label: 'Annulée', color: 'text-red-700', bg: 'bg-red-100', icon: XCircle },
};

// ─── Stats Card ─────────────────────────────────────────────────────────────────
function StatsCard({ title, value, icon: Icon, gradient, change }: { 
    title: string; 
    value: number; 
    icon: any; 
    gradient: string;
    change?: { value: number; positive: boolean };
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -4 }}
            transition={{ duration: 0.3 }}
        >
            <Card className="relative overflow-hidden transition-all duration-300 border-0 shadow-lg hover:shadow-xl">
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-5`} />
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2`} />
                <CardContent className="relative p-6">
                    <div className="flex items-center justify-between">
                        <div className="space-y-1">
                            <p className="text-sm font-medium text-gray-500">{title}</p>
                            <p className="text-3xl font-bold text-[#010B40]">{value}</p>
                            {change && (
                                <p className={`text-xs font-medium ${change.positive ? 'text-green-600' : 'text-red-600'}`}>
                                    {change.positive ? '↑' : '↓'} {Math.abs(change.value)}%
                                </p>
                            )}
                        </div>
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg`}>
                            <Icon className="w-6 h-6 text-white" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    );
}

// ─── Activity Row ──────────────────────────────────────────────────────────────
function ActivityRow({ 
    activity, 
    onEdit, 
    onDelete, 
    onStatusChange, 
    onTogglePublish,
    index 
}: { 
    activity: Activity; 
    onEdit: (id: string) => void;
    onDelete: (activity: Activity) => void;
    onStatusChange: (id: string, status: string) => void;
    onTogglePublish: (id: string, current: boolean) => void;
    index: number;
}) {
    const typeInfo = typeConfig[activity.type] || typeConfig.autre;
    const TypeIcon = typeInfo.icon;
    const statusInfo = statusConfig[activity.status] || statusConfig.planifiee;
    const StatusIcon = statusInfo.icon;

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const isLive = activity.status === 'en_cours';

    return (
        <motion.tr
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="transition-colors hover:bg-gray-50/80 group"
        >
            <TableCell>
                <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl ${typeInfo.bg} flex items-center justify-center flex-shrink-0`}>
                        <TypeIcon className={`w-5 h-5 ${typeInfo.color}`} />
                    </div>
                    <div>
                        <p className="font-semibold text-[#010B40]">{activity.title}</p>
                        <p className="text-xs text-gray-500 line-clamp-1">{activity.description}</p>
                        {activity.location && (
                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
                                <MapPin className="w-3 h-3" />
                                {activity.location}
                            </div>
                        )}
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <Badge variant="outline" className={`${typeInfo.bg} ${typeInfo.color} border-0 px-3 py-1`}>
                    <TypeIcon className="w-3 h-3 mr-1" />
                    {typeInfo.label}
                </Badge>
            </TableCell>
            <TableCell>
                <div className="text-sm">
                    <div className="font-medium">{formatDate(activity.startDate)}</div>
                    <div className="text-xs text-gray-400">→ {formatDate(activity.endDate)}</div>
                </div>
            </TableCell>
            <TableCell>
                {activity.maxParticipants ? (
                    <div className="flex items-center gap-2">
                        <div className="flex-1 max-w-[80px]">
                            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                    className="h-full rounded-full bg-gradient-to-r from-[#F13544] to-[#ff6b6b]"
                                    style={{ 
                                        width: `${Math.min((activity.currentParticipants || 0) / activity.maxParticipants * 100, 100)}%` 
                                    }}
                                />
                            </div>
                        </div>
                        <span className="text-sm font-medium">
                            {activity.currentParticipants || 0}
                        </span>
                        <span className="text-xs text-gray-400">
                            / {activity.maxParticipants}
                        </span>
                    </div>
                ) : (
                    <span className="text-sm text-gray-400">Illimité</span>
                )}
            </TableCell>
            <TableCell>
                {activity.isFree ? (
                    <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
                        Gratuit
                    </Badge>
                ) : activity.price ? (
                    <span className="font-medium text-[#F13544]">
                        {activity.price.toLocaleString()} Ar
                    </span>
                ) : (
                    <span className="text-gray-400">—</span>
                )}
            </TableCell>
            <TableCell>
                <div className="flex flex-col items-start gap-1">
                    <Badge className={`${statusInfo.bg} ${statusInfo.color} border-0 px-3 py-1 flex items-center gap-1 w-fit`}>
                        <StatusIcon className="w-3 h-3" />
                        {statusInfo.label}
                        {isLive && (
                            <span className="ml-1 w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        )}
                    </Badge>
                    {activity.isPublished && (
                        <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50 text-[10px]">
                            Publié
                        </Badge>
                    )}
                </div>
            </TableCell>
            <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        asChild
                        className="w-8 h-8 text-gray-400 hover:text-blue-600"
                    >
                        <Link href={`/admin/activites/${activity._id}`}>
                            <Eye className="w-4 h-4" />
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(activity._id)}
                        className="w-8 h-8 text-gray-400 hover:text-amber-600"
                    >
                        <Edit className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="w-8 h-8 text-gray-400 hover:text-gray-600">
                                <MoreVertical className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuItem onClick={() => onTogglePublish(activity._id, activity.isPublished)}>
                                {activity.isPublished ? (
                                    <>
                                        <XCircle className="w-4 h-4 mr-2 text-red-500" />
                                        Dépublier
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                                        Publier
                                    </>
                                )}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>
                                    <Clock className="w-4 h-4 mr-2 text-blue-500" />
                                    Changer statut
                                </DropdownMenuSubTrigger>
                                <DropdownMenuSubContent>
                                    {Object.entries(statusConfig).map(([key, config]) => (
                                        <DropdownMenuItem 
                                            key={key}
                                            onClick={() => onStatusChange(activity._id, key)}
                                            className="flex items-center gap-2"
                                        >
                                            <config.icon className={`w-3 h-3 ${config.color}`} />
                                            {config.label}
                                        </DropdownMenuItem>
                                    ))}
                                </DropdownMenuSubContent>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => onDelete(activity)}
                                className="text-red-600"
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Supprimer
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </TableCell>
        </motion.tr>
    );
}

// ─── Page Principale ──────────────────────────────────────────────────────────
export default function AdminActivitiesPage() {
    const router = useRouter(); // ✅ Utilisation de useRouter
    const { user } = useAuth();
    const { isConnected, sendNotification } = useSocket();
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [activeTab, setActiveTab] = useState('all');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
    const [stats, setStats] = useState({ total: 0, planifiee: 0, en_cours: 0, terminee: 0 });

    // Calculer les stats
    const calculateStats = useCallback((data: Activity[]) => {
        setStats({
            total: data.length,
            planifiee: data.filter(a => a.status === 'planifiee').length,
            en_cours: data.filter(a => a.status === 'en_cours').length,
            terminee: data.filter(a => a.status === 'terminee').length,
        });
    }, []);

    // Charger les activités
    const loadActivities = useCallback(async () => {
        setLoading(true);
        try {
            const type = activeTab !== 'all' ? activeTab : undefined;
            const response = await api.get('/activities', {
                params: {
                    page: pagination.page,
                    limit: pagination.limit,
                    type,
                    status: selectedStatus !== 'all' ? selectedStatus : undefined,
                    search: searchTerm || undefined,
                }
            });
            const data = response.data?.data || [];
            setActivities(data);
            calculateStats(data);
            setPagination(response.data?.pagination || { page: 1, limit: 10, total: 0, pages: 0 });
        } catch (error: any) {
            console.error('Error loading activities:', error);
            toast.error(error?.response?.data?.message || 'Impossible de charger les activités');
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, selectedStatus, activeTab, searchTerm, calculateStats]);

    // Écouter les événements WebSocket
    useEffect(() => {
        if (!isConnected) return;

        const handleActivityUpdate = (event: CustomEvent) => {
            const data = event.detail;
            toast.success(`🔄 ${data.message || 'Activité mise à jour'}`);
            loadActivities();
        };

        const handleNewActivity = (event: CustomEvent) => {
            const data = event.detail;
            toast.success(`🎉 Nouvelle activité: ${data.activity?.title || ''}`);
            loadActivities();
        };

        const handleActivityDeleted = (event: CustomEvent) => {
            const data = event.detail;
            toast.warning(`🗑️ ${data.message || 'Activité supprimée'}`);
            loadActivities();
        };

        window.addEventListener('activity-updated', handleActivityUpdate as EventListener);
        window.addEventListener('activity-created', handleNewActivity as EventListener);
        window.addEventListener('activity-deleted', handleActivityDeleted as EventListener);

        return () => {
            window.removeEventListener('activity-updated', handleActivityUpdate as EventListener);
            window.removeEventListener('activity-created', handleNewActivity as EventListener);
            window.removeEventListener('activity-deleted', handleActivityDeleted as EventListener);
        };
    }, [isConnected, loadActivities]);

    useEffect(() => {
        loadActivities();
    }, [loadActivities]);

    // ─── Actions ──────────────────────────────────────────────────────────────

    const handleDelete = async () => {
        if (!selectedActivity) return;
        setActionLoading(true);
        try {
            await api.delete(`/activities/${selectedActivity._id}`);
            toast.success('Activité supprimée avec succès');
            
            if (isConnected) {
                sendNotification({
                    to: user?._id || '',
                    title: 'Activité supprimée',
                    body: `${selectedActivity.title} a été supprimée`,
                    type: 'admin',
                    priority: 'high'
                });
            }
            
            loadActivities();
            setDeleteDialogOpen(false);
            setSelectedActivity(null);
        } catch (error: any) {
            console.error('Error deleting activity:', error);
            toast.error(error?.response?.data?.message || 'Impossible de supprimer');
        } finally {
            setActionLoading(false);
        }
    };

    const handleStatusChange = async (id: string, status: string) => {
        setActionLoading(true);
        try {
            await api.patch(`/activities/${id}/status`, { status });
            toast.success(`Statut mis à jour avec succès`);
            
            if (isConnected) {
                sendNotification({
                    to: user?._id || '',
                    title: 'Statut d\'activité modifié',
                    body: `Le statut a été changé en ${statusConfig[status]?.label || status}`,
                    type: 'admin',
                    priority: 'normal'
                });
            }
            
            loadActivities();
        } catch (error: any) {
            console.error('Error updating status:', error);
            toast.error(error?.response?.data?.message || 'Impossible de mettre à jour');
        } finally {
            setActionLoading(false);
        }
    };

    const handleTogglePublish = async (id: string, currentStatus: boolean) => {
        setActionLoading(true);
        try {
            await api.patch(`/activities/${id}/publish`, { isPublished: !currentStatus });
            toast.success(currentStatus ? 'Activité dépubliée' : 'Activité publiée avec succès');
            
            if (isConnected) {
                sendNotification({
                    to: user?._id || '',
                    title: currentStatus ? 'Activité dépubliée' : 'Activité publiée',
                    body: `L'activité a été ${currentStatus ? 'dépubliée' : 'publiée'}`,
                    type: 'admin',
                    priority: 'normal'
                });
            }
            
            loadActivities();
        } catch (error: any) {
            console.error('Error toggling publish:', error);
            toast.error(error?.response?.data?.message || 'Impossible de modifier');
        } finally {
            setActionLoading(false);
        }
    };

    const handleEdit = (id: string) => {
        router.push(`/admin/activites/${id}/edit`);
    };

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedStatus('all');
        setActiveTab('all');
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    if (loading && activities.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement des activités...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30">
            {/* ─── Header ─── */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white">
                <div className="absolute top-0 right-0 w-64 h-64 translate-x-1/2 -translate-y-1/2 rounded-full bg-white/5 blur-3xl" />
                <div className="absolute bottom-0 left-0 w-64 h-64 -translate-x-1/2 translate-y-1/2 rounded-full bg-white/5 blur-3xl" />
                <div className="relative z-10">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <Sparkles className="w-5 h-5 text-[#F13544]" />
                                <span className="text-sm font-medium text-white/80">Administration</span>
                                {isConnected && (
                                    <span className="flex items-center gap-1.5 text-xs bg-emerald-500/20 px-2.5 py-0.5 rounded-full text-emerald-300">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                        Live
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl font-bold md:text-4xl">Gestion des activités</h1>
                            <p className="mt-2 text-white/70">Gérez toutes les activités et événements</p>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={loadActivities}
                                disabled={loading}
                                className="text-white bg-white/10 border-white/20 hover:bg-white/20"
                            >
                                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                                Actualiser
                            </Button>
                            <Link href="/admin/activites/nouveau">
                                <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-lg">
                                    <Plus className="w-4 h-4 mr-2" />
                                    Nouvelle activité
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── Stats Cards ─── */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard 
                    title="Total activités" 
                    value={stats.total} 
                    icon={Activity} 
                    gradient="from-[#010B40] to-[#F13544]"
                />
                <StatsCard 
                    title="Planifiées" 
                    value={stats.planifiee} 
                    icon={Calendar} 
                    gradient="from-blue-500 to-indigo-500"
                />
                <StatsCard 
                    title="En cours" 
                    value={stats.en_cours} 
                    icon={Zap} 
                    gradient="from-green-500 to-emerald-500"
                    change={{ value: 12, positive: true }}
                />
                <StatsCard 
                    title="Terminées" 
                    value={stats.terminee} 
                    icon={Award} 
                    gradient="from-purple-500 to-pink-500"
                />
            </div>

            {/* ─── Tabs ─── */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="p-1 border border-gray-100 shadow-sm bg-white/80 backdrop-blur-sm rounded-xl">
                    <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        Toutes
                    </TabsTrigger>
                    <TabsTrigger value="formation" className="rounded-lg data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                        Formations
                    </TabsTrigger>
                    <TabsTrigger value="evenement" className="rounded-lg data-[state=active]:bg-purple-500 data-[state=active]:text-white">
                        Événements
                    </TabsTrigger>
                    <TabsTrigger value="atelier" className="rounded-lg data-[state=active]:bg-amber-500 data-[state=active]:text-white">
                        Ateliers
                    </TabsTrigger>
                    <TabsTrigger value="webinaire" className="rounded-lg data-[state=active]:bg-green-500 data-[state=active]:text-white">
                        Webinaires
                    </TabsTrigger>
                    <TabsTrigger value="meetup" className="rounded-lg data-[state=active]:bg-pink-500 data-[state=active]:text-white">
                        Meetups
                    </TabsTrigger>
                </TabsList>
            </Tabs>

            {/* ─── Filters ─── */}
            <Card className="border-0 shadow-md">
                <CardContent className="p-5">
                    <div className="flex flex-wrap gap-4">
                        <div className="flex-1 min-w-[250px]">
                            <div className="relative">
                                <Search className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                <Input
                                    placeholder="Rechercher par titre, description..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10 rounded-xl"
                                />
                            </div>
                        </div>
                        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                            <SelectTrigger className="w-[180px] rounded-xl">
                                <SelectValue placeholder="Filtrer par statut" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">Tous les statuts</SelectItem>
                                <SelectItem value="planifiee">Planifiée</SelectItem>
                                <SelectItem value="en_cours">En cours</SelectItem>
                                <SelectItem value="terminee">Terminée</SelectItem>
                                <SelectItem value="annulee">Annulée</SelectItem>
                            </SelectContent>
                        </Select>
                        {(searchTerm || selectedStatus !== 'all' || activeTab !== 'all') && (
                            <Button variant="ghost" onClick={resetFilters} className="rounded-xl text-[#F13544]">
                                <X className="w-4 h-4 mr-2" />
                                Réinitialiser
                            </Button>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* ─── Table ─── */}
            <Card className="overflow-hidden border-0 shadow-md">
                <CardContent className="p-0 overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-gray-50/80">
                                <TableHead className="font-semibold">Titre</TableHead>
                                <TableHead className="font-semibold">Type</TableHead>
                                <TableHead className="font-semibold">Dates</TableHead>
                                <TableHead className="font-semibold">Participants</TableHead>
                                <TableHead className="font-semibold">Prix</TableHead>
                                <TableHead className="font-semibold">Statut</TableHead>
                                <TableHead className="font-semibold text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <AnimatePresence mode="wait">
                                {activities.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} className="py-12 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <div className="flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full">
                                                    <AlertCircle className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div>
                                                    <p className="text-lg font-semibold text-gray-600">Aucune activité</p>
                                                    <p className="text-sm text-gray-400">
                                                        {searchTerm || selectedStatus !== 'all' || activeTab !== 'all' 
                                                            ? 'Aucune activité ne correspond aux filtres' 
                                                            : 'Commencez par créer votre première activité'}
                                                    </p>
                                                </div>
                                                <Link href="/admin/activites/nouveau">
                                                    <Button className="bg-[#F13544] hover:bg-[#F13544]/90">
                                                        <Plus className="w-4 h-4 mr-2" />
                                                        Créer une activité
                                                    </Button>
                                                </Link>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    activities.map((activity, index) => (
                                        <ActivityRow
                                            key={activity._id}
                                            activity={activity}
                                            index={index}
                                            onEdit={handleEdit}
                                            onDelete={setSelectedActivity}
                                            onStatusChange={handleStatusChange}
                                            onTogglePublish={handleTogglePublish}
                                        />
                                    ))
                                )}
                            </AnimatePresence>
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* ─── Pagination ─── */}
            {pagination.pages > 1 && (
                <div className="flex flex-col items-center justify-between gap-4 p-4 bg-white border border-gray-100 shadow-sm sm:flex-row rounded-xl">
                    <p className="text-sm text-gray-500">
                        Affichage de {(pagination.page - 1) * pagination.limit + 1} à {Math.min(pagination.page * pagination.limit, pagination.total)} sur {pagination.total} activités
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
                        <div className="flex items-center gap-1">
                            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                let pageNum = i + 1;
                                if (pagination.pages > 5) {
                                    if (pagination.page <= 3) pageNum = i + 1;
                                    else if (pagination.page >= pagination.pages - 2) {
                                        pageNum = pagination.pages - 4 + i;
                                    } else {
                                        pageNum = pagination.page - 2 + i;
                                    }
                                }
                                return (
                                    <Button
                                        key={pageNum}
                                        variant={pagination.page === pageNum ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setPagination(prev => ({ ...prev, page: pageNum }))}
                                        className={`rounded-lg ${pagination.page === pageNum ? 'bg-[#F13544] hover:bg-[#F13544]/90' : ''}`}
                                    >
                                        {pageNum}
                                    </Button>
                                );
                            })}
                        </div>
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

            {/* ─── Delete Dialog ─── */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Trash2 className="w-5 h-5 text-red-500" />
                            Confirmer la suppression
                        </DialogTitle>
                        <DialogDescription>
                            Êtes-vous sûr de vouloir supprimer l'activité{' '}
                            <strong className="text-[#010B40]">{selectedActivity?.title}</strong> ?
                            <br />
                            <span className="text-sm font-medium text-red-500">Cette action est irréversible.</span>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="p-4 border border-red-200 bg-red-50 rounded-xl">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">
                                La suppression de cette activité supprimera également toutes les données associées :
                                <br />
                                <span className="text-xs text-red-600">• Inscriptions • Commentaires • Historique</span>
                            </p>
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <Button variant="outline" onClick={() => setDeleteDialogOpen(false)} className="rounded-xl">
                            Annuler
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={actionLoading}
                            className="text-white bg-red-500 hover:bg-red-600 rounded-xl"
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