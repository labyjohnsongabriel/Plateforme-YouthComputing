// src/app/(admin)/admin/recrutement/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Edit, Trash2, Eye, Search, X, Loader2,
    RefreshCw, CheckCircle, Star, MapPin,
    Building2, Users, FileText, MoreVertical,
    ChevronLeft, ChevronRight, Globe, AlertCircle,
    Ban, EyeOff, StarOff, Activity, BarChart3,
    TrendingUp, Clock, Calendar, Briefcase,
    Shield, Sparkles, Award, Zap, Target,
    Mail, Phone, Linkedin, Twitter, Facebook,
    Download, Printer, Filter, PieChart, BookOpen,
    Code, MessageCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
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
    DropdownMenuSeparator,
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
import { useToast } from '@/hooks/use-toast';
import { recrutementService } from '@/services/recrutement.service';
import type { Offre, OffreStats } from '@/types/recrutement.types';

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const COLORS = {
    navy: '#010B40',
    crimson: '#F13544',
    gold: '#F59E0B',
    emerald: '#10B981',
    slate: '#F1F4FB',
    bone: '#FAFBFE',
    ink: '#0F1521',
    muted: '#6B7A99',
    line: '#E4E9F4',
};

const GRADIENT_PRIMARY = `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`;

// ─── TYPE & DEPARTMENT MAPS ───────────────────────────────────────────────────
const TYPE_MAP: Record<string, { label: string; bg: string; text: string; border: string }> = {
    cdi: { label: 'CDI', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    cdd: { label: 'CDD', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    stage: { label: 'Stage', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    alternance: { label: 'Alternance', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
    freelance: { label: 'Freelance', bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' },
    volontariat: { label: 'Volontariat', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
};

const DEPT_MAP: Record<string, { label: string; icon: any; color: string }> = {
    technique: { label: 'Technique', icon: Code, color: '#3B82F6' },
    pedagogie: { label: 'Pédagogie', icon: BookOpen, color: '#8B5CF6' },
    communication: { label: 'Communication', icon: MessageCircle, color: '#10B981' },
    administration: { label: 'Administration', icon: Shield, color: '#F59E0B' },
    commercial: { label: 'Commercial', icon: TrendingUp, color: '#EC4899' },
    direction: { label: 'Direction', icon: Target, color: '#06B6D4' },
};

const NIVEAU_MAP: Record<string, string> = {
    debutant: 'Débutant',
    junior: 'Junior',
    confirmé: 'Confirmé',
    senior: 'Senior',
    expert: 'Expert',
};

// ─── ANIMATION VARIANTS ──────────────────────────────────────────────────────
const fadeInUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// StatsCard professionnel
const StatsCard = ({ title, value, icon: Icon, gradient, trend, subtitle, delay = 0 }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="h-full"
    >
        <Card className="relative overflow-hidden group border-0 bg-white shadow-lg hover:shadow-xl transition-all duration-300 h-full">
            <div 
                className="absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity" 
                style={{ background: GRADIENT_PRIMARY }} 
            />
            <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">{title}</p>
                        <p className="text-3xl font-bold" style={{ color: COLORS.navy }}>
                            {value?.toLocaleString() || 0}
                        </p>
                        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
                        {trend && (
                            <div className="flex items-center gap-1 mt-2">
                                <TrendingUp className="w-3 h-3 text-emerald-500" />
                                <span className="text-xs text-emerald-600">{trend}</span>
                            </div>
                        )}
                    </div>
                    <div 
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}
                    >
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                </div>
                <Progress value={65} className="h-1 mt-4 bg-gray-100" />
            </CardContent>
        </Card>
    </motion.div>
);

// TypeBadge
const TypeBadge = ({ type }: { type: string }) => {
    const config = TYPE_MAP[type] || { label: type, bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200' };
    return (
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
            {config.label}
        </span>
    );
};

// DepartmentBadge
const DepartmentBadge = ({ dept }: { dept: string }) => {
    const config = DEPT_MAP[dept] || { label: dept, icon: Building2, color: '#6B7280' };
    const Icon = config.icon;
    return (
        <span className="flex items-center gap-1.5 text-sm text-gray-600">
            <Icon className="w-3.5 h-3.5" style={{ color: config.color }} />
            <span>{config.label}</span>
        </span>
    );
};

// OffreRow avec animations
const OffreRow = ({ 
    offre, 
    index, 
    onTogglePublish, 
    onToggleUrgent, 
    onToggleFeatured, 
    onDelete, 
    onViewDetails, 
    onViewCandidatures 
}: any) => {
    const isExpired = new Date(offre.dateLimite) < new Date();
    const candidaturesCount = offre.candidaturesCount || offre._count?.candidatures || 0;

    return (
        <motion.tr
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="hover:bg-gray-50/50 transition-colors group border-b border-gray-100"
        >
            <TableCell className="py-4">
                <div>
                    <p className="font-semibold text-sm" style={{ color: COLORS.navy }}>
                        {offre.titre}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                        {offre.isUrgent && (
                            <Badge className="bg-red-100 text-red-700 border-0 text-[10px] px-1.5 py-0.5">
                                <AlertCircle className="w-2.5 h-2.5 mr-0.5" />
                                Urgent
                            </Badge>
                        )}
                        {offre.isFeatured && (
                            <Badge className="bg-amber-100 text-amber-700 border-0 text-[10px] px-1.5 py-0.5">
                                <Star className="w-2.5 h-2.5 mr-0.5 fill-amber-500" />
                                À la une
                            </Badge>
                        )}
                        {!offre.isPublished && (
                            <Badge variant="outline" className="text-gray-400 text-[10px] px-1.5 py-0.5">
                                <EyeOff className="w-2.5 h-2.5 mr-0.5" />
                                Brouillon
                            </Badge>
                        )}
                        {isExpired && offre.isPublished && (
                            <Badge variant="outline" className="text-orange-500 text-[10px] px-1.5 py-0.5">
                                <Clock className="w-2.5 h-2.5 mr-0.5" />
                                Expirée
                            </Badge>
                        )}
                    </div>
                </div>
            </TableCell>
            <TableCell>
                <TypeBadge type={offre.type} />
            </TableCell>
            <TableCell>
                <DepartmentBadge dept={offre.departement} />
            </TableCell>
            <TableCell>
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                    <span className="truncate max-w-[120px]">{offre.localisation}</span>
                    {offre.remote && (
                        <Globe className="w-3.5 h-3.5 text-blue-400 ml-1 flex-shrink-0" title="Télétravail possible" />
                    )}
                </div>
            </TableCell>
            <TableCell>
                <div className={`flex items-center gap-1 text-sm ${isExpired ? 'text-red-500' : 'text-gray-600'}`}>
                    {isExpired && <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />}
                    <span>{new Date(offre.dateLimite).toLocaleDateString('fr-FR')}</span>
                </div>
            </TableCell>
            <TableCell>
                <button
                    onClick={() => onViewCandidatures(offre._id)}
                    className="flex items-center gap-1 text-sm font-semibold transition-colors hover:text-[#F13544]"
                    style={{ color: COLORS.crimson }}
                >
                    <Users className="w-3.5 h-3.5" />
                    {candidaturesCount} candidature{candidaturesCount > 1 ? 's' : ''}
                </button>
            </TableCell>
            <TableCell>
                {offre.isPublished ? (
                    <Badge className="bg-emerald-50 text-emerald-700 border-0 font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit">
                        <CheckCircle className="w-3 h-3" />
                        Publié
                    </Badge>
                ) : (
                    <Badge variant="outline" className="text-gray-400 font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit">
                        <EyeOff className="w-3 h-3" />
                        Brouillon
                    </Badge>
                )}
            </TableCell>
            <TableCell className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="opacity-0 group-hover:opacity-100 transition-opacity rounded-lg hover:bg-gray-100"
                        >
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-lg border-0 py-1">
                        <DropdownMenuItem onClick={() => onViewDetails(offre.slug)} className="rounded-lg cursor-pointer px-3 py-2">
                            <Eye className="w-4 h-4 mr-2 text-blue-500" />
                            Voir sur le site
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onViewCandidatures(offre._id)} className="rounded-lg cursor-pointer px-3 py-2">
                            <Users className="w-4 h-4 mr-2 text-green-500" />
                            Voir les candidatures
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1" />
                        <DropdownMenuItem asChild className="rounded-lg cursor-pointer px-3 py-2">
                            <Link href={`/admin/recrutement/${offre._id}/edit`}>
                                <Edit className="w-4 h-4 mr-2 text-amber-500" />
                                Modifier l'offre
                            </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onTogglePublish(offre._id, offre.isPublished)} className="rounded-lg cursor-pointer px-3 py-2">
                            {offre.isPublished ? (
                                <>
                                    <EyeOff className="w-4 h-4 mr-2 text-orange-500" />
                                    Dépublier
                                </>
                            ) : (
                                <>
                                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                                    Publier
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onToggleUrgent(offre._id, offre.isUrgent)} className="rounded-lg cursor-pointer px-3 py-2">
                            {offre.isUrgent ? (
                                <>
                                    <Ban className="w-4 h-4 mr-2 text-gray-500" />
                                    Retirer l'urgence
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="w-4 h-4 mr-2 text-red-500" />
                                    Marquer urgent
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onToggleFeatured(offre._id, offre.isFeatured)} className="rounded-lg cursor-pointer px-3 py-2">
                            {offre.isFeatured ? (
                                <>
                                    <StarOff className="w-4 h-4 mr-2 text-gray-500" />
                                    Retirer de la une
                                </>
                            ) : (
                                <>
                                    <Star className="w-4 h-4 mr-2 text-amber-500" />
                                    Mettre à la une
                                </>
                            )}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1" />
                        <DropdownMenuItem 
                            onClick={() => onDelete(offre)} 
                            className="rounded-lg cursor-pointer px-3 py-2 text-red-600 focus:text-red-600"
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

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function AdminRecrutementPage() {
    const [offres, setOffres] = useState<Offre[]>([]);
    const [stats, setStats] = useState<OffreStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [selectedDepartement, setSelectedDepartement] = useState<string>('all');
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedOffre, setSelectedOffre] = useState<Offre | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
    const [activeTab, setActiveTab] = useState('all');
    const { toast } = useToast();

    // ─── LOAD FUNCTIONS ──────────────────────────────────────────────────────
    const loadOffres = useCallback(async () => {
        setLoading(true);
        try {
            const response = await recrutementService.getAllOffresAdmin({
                page: pagination.page,
                limit: pagination.limit,
                search: searchTerm || undefined,
                type: selectedType !== 'all' ? selectedType : undefined,
                departement: selectedDepartement !== 'all' ? selectedDepartement : undefined,
                status: activeTab !== 'all' ? activeTab : undefined,
            });
            setOffres(response.data || []);
            setPagination(response.pagination || { page: 1, limit: 10, total: 0, pages: 0 });
        } catch (error) {
            console.error('Error loading offres:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de charger les offres', 
                variant: 'destructive' 
            });
        } finally {
            setLoading(false);
        }
    }, [pagination.page, pagination.limit, searchTerm, selectedType, selectedDepartement, activeTab, toast]);

    const loadStats = useCallback(async () => {
        try {
            const data = await recrutementService.getStats();
            setStats(data);
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }, []);

    useEffect(() => {
        loadOffres();
        loadStats();
    }, [loadOffres, loadStats]);

    // ─── HANDLERS ─────────────────────────────────────────────────────────────
    const handleDelete = async () => {
        if (!selectedOffre) return;
        setActionLoading(true);
        try {
            await recrutementService.deleteOffre(selectedOffre._id);
            toast({ 
                title: 'Succès', 
                description: 'L\'offre a été supprimée avec succès', 
                variant: 'success' 
            });
            await loadOffres();
            await loadStats();
            setDeleteDialogOpen(false);
            setSelectedOffre(null);
        } catch (error: any) {
            console.error('Error deleting offre:', error);
            toast({ 
                title: 'Erreur', 
                description: error.response?.data?.message || 'Impossible de supprimer l\'offre', 
                variant: 'destructive' 
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleTogglePublish = async (id: string, currentStatus: boolean) => {
        setActionLoading(true);
        try {
            await recrutementService.togglePublish(id, !currentStatus);
            toast({ 
                title: 'Succès', 
                description: currentStatus ? 'Offre dépubliée' : 'Offre publiée avec succès', 
                variant: 'success' 
            });
            await loadOffres();
            await loadStats();
        } catch (error) {
            console.error('Error toggling publish:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de modifier le statut', 
                variant: 'destructive' 
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleToggleUrgent = async (id: string, currentStatus: boolean) => {
        setActionLoading(true);
        try {
            await recrutementService.toggleUrgent(id, !currentStatus);
            toast({ 
                title: 'Succès', 
                description: currentStatus ? 'Offre retirée des urgences' : 'Offre marquée comme urgente', 
                variant: 'success' 
            });
            await loadOffres();
            await loadStats();
        } catch (error) {
            console.error('Error toggling urgent:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de modifier le statut urgent', 
                variant: 'destructive' 
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleToggleFeatured = async (id: string, currentStatus: boolean) => {
        setActionLoading(true);
        try {
            await recrutementService.toggleFeatured(id, !currentStatus);
            toast({ 
                title: 'Succès', 
                description: currentStatus ? 'Offre retirée de la une' : 'Offre mise en avant avec succès', 
                variant: 'success' 
            });
            await loadOffres();
            await loadStats();
        } catch (error) {
            console.error('Error toggling featured:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de modifier le statut "À la une"', 
                variant: 'destructive' 
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleViewDetails = (slug: string) => {
        window.open(`/recrutement/${slug}`, '_blank');
    };

    const handleViewCandidatures = (id: string) => {
        window.open(`/admin/recrutement/${id}/candidatures`, '_blank');
    };

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedType('all');
        setSelectedDepartement('all');
        setActiveTab('all');
        setPagination(prev => ({ ...prev, page: 1 }));
    };

    const hasActiveFilters = searchTerm || selectedType !== 'all' || selectedDepartement !== 'all' || activeTab !== 'all';

    // ─── STATS CARDS DATA ──────────────────────────────────────────────────
    const statsCards = [
        { 
            title: 'Total offres', 
            value: stats?.total || 0, 
            icon: Briefcase, 
            gradient: `from-[${COLORS.navy}] to-[${COLORS.crimson}]`, 
            subtitle: 'Toutes confondues', 
            delay: 0 
        },
        { 
            title: 'Publiées', 
            value: stats?.published || 0, 
            icon: CheckCircle, 
            gradient: 'from-emerald-500 to-teal-500', 
            trend: '+12% ce mois', 
            delay: 0.1 
        },
        { 
            title: 'Urgentes', 
            value: stats?.urgent || 0, 
            icon: AlertCircle, 
            gradient: 'from-red-500 to-rose-500', 
            subtitle: 'À pourvoir rapidement', 
            delay: 0.2 
        },
        { 
            title: 'Candidatures', 
            value: stats?.totalCandidatures || 0, 
            icon: Users, 
            gradient: 'from-blue-500 to-indigo-500', 
            trend: '+8% vs mois dernier', 
            delay: 0.3 
        },
    ];

    // ─── RENDER ──────────────────────────────────────────────────────────────
    if (loading && offres.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 rounded-full border-4 border-t-[#F13544] border-r-[#010B40] border-b-[#F13544] border-l-[#010B40] mx-auto mb-4"
                    />
                    <p className="text-gray-500 font-medium">Chargement des offres...</p>
                </div>
            </div>
        );
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen"
        >
            {/* ─── HEADER ───────────────────────────────────────────────────── */}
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
                                    <Building2 className="w-4 h-4" />
                                </div>
                                <span className="text-sm font-medium text-white/80">Administration RH</span>
                            </div>
                            <h1 className="text-3xl md:text-4xl font-bold">Gestion des recrutements</h1>
                            <p className="text-white/70 mt-2">Gérez les offres d&apos;emploi et suivez les candidatures</p>
                        </div>
                        <div className="flex gap-3 flex-wrap">
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                <Button
                                    variant="outline"
                                    onClick={() => { loadOffres(); loadStats(); }}
                                    className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 rounded-xl"
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Actualiser
                                </Button>
                            </motion.div>
                            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                                <Link href="/admin/recrutement/nouveau">
                                    <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-lg font-semibold rounded-xl">
                                        <Plus className="w-4 h-4 mr-2" />
                                        Nouvelle offre
                                    </Button>
                                </Link>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ─── STATS CARDS ────────────────────────────────────────────── */}
            <motion.div
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
            >
                {statsCards.map((stat) => (
                    <StatsCard key={stat.title} {...stat} />
                ))}
            </motion.div>

            {/* ─── REPARTITION PAR TYPE ────────────────────────────────────── */}
            {stats?.byType && stats.byType.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex flex-wrap gap-3 p-4 bg-white rounded-xl shadow-sm items-center border border-gray-100"
                >
                    <span className="text-sm font-medium text-gray-500 flex items-center gap-1">
                        <PieChart className="w-4 h-4" />
                        Répartition par type :
                    </span>
                    {stats.byType.map((item, index) => (
                        <motion.div
                            key={item._id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5 + index * 0.05 }}
                        >
                            <Badge
                                variant="secondary"
                                className="text-xs px-3 py-1.5 rounded-full"
                                style={{ 
                                    backgroundColor: `${TYPE_MAP[item._id]?.bg?.replace('bg-', '') || 'gray'}`,
                                    color: TYPE_MAP[item._id]?.text?.replace('text-', '') || 'gray'
                                }}
                            >
                                {TYPE_MAP[item._id]?.label || item._id}: <strong className="ml-1">{item.count}</strong>
                            </Badge>
                        </motion.div>
                    ))}
                </motion.div>
            )}

            {/* ─── TABS ────────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm rounded-xl p-1">
                        <TabsTrigger value="all" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                            Toutes
                        </TabsTrigger>
                        <TabsTrigger value="publiee" className="rounded-lg data-[state=active]:bg-emerald-500 data-[state=active]:text-white transition-all">
                            Publiées
                        </TabsTrigger>
                        <TabsTrigger value="brouillon" className="rounded-lg data-[state=active]:bg-gray-500 data-[state=active]:text-white transition-all">
                            Brouillons
                        </TabsTrigger>
                        <TabsTrigger value="expiree" className="rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white transition-all">
                            Expirées
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </motion.div>

            {/* ─── FILTRES ──────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
            >
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                    <CardContent className="p-5">
                        <div className="flex flex-wrap gap-4">
                            <div className="flex-1 min-w-[200px]">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Rechercher une offre..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 rounded-xl border-gray-200 focus:border-[#F13544] focus:ring-[#F13544] transition-all"
                                    />
                                </div>
                            </div>
                            <Select value={selectedType} onValueChange={setSelectedType}>
                                <SelectTrigger className="w-[150px] rounded-xl">
                                    <SelectValue placeholder="Type" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="all">Tous les types</SelectItem>
                                    {Object.entries(TYPE_MAP).map(([value, { label }]) => (
                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <Select value={selectedDepartement} onValueChange={setSelectedDepartement}>
                                <SelectTrigger className="w-[180px] rounded-xl">
                                    <SelectValue placeholder="Département" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="all">Tous les départements</SelectItem>
                                    {Object.entries(DEPT_MAP).map(([value, { label }]) => (
                                        <SelectItem key={value} value={value}>{label}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {hasActiveFilters && (
                                <Button 
                                    variant="ghost" 
                                    onClick={resetFilters} 
                                    className="rounded-xl text-[#F13544] hover:text-[#F13544]/80 hover:bg-[#F13544]/10"
                                >
                                    <X className="w-4 h-4 mr-2" />
                                    Réinitialiser
                                </Button>
                            )}
                        </div>

                        {/* Filtres actifs */}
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
                                        &quot;{searchTerm}&quot;
                                    </span>
                                )}
                                {selectedType !== 'all' && (
                                    <span className="bg-gray-100 px-2 py-1 rounded-full">
                                        {TYPE_MAP[selectedType]?.label || selectedType}
                                    </span>
                                )}
                                {selectedDepartement !== 'all' && (
                                    <span className="bg-gray-100 px-2 py-1 rounded-full">
                                        {DEPT_MAP[selectedDepartement]?.label || selectedDepartement}
                                    </span>
                                )}
                                {activeTab !== 'all' && (
                                    <span className="bg-gray-100 px-2 py-1 rounded-full">
                                        {activeTab === 'publiee' ? 'Publiées' : activeTab === 'brouillon' ? 'Brouillons' : 'Expirées'}
                                    </span>
                                )}
                            </motion.div>
                        )}
                    </CardContent>
                </Card>
            </motion.div>

            {/* ─── TABLEAU DES OFFRES ──────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
            >
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100/50">
                                    <TableHead className="font-semibold py-4 px-4 text-left">Titre</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Type</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Département</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Localisation</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Date limite</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Candidatures</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Statut</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <AnimatePresence mode="wait">
                                    {offres.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-16">
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className="flex flex-col items-center gap-3"
                                                >
                                                    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                                                        <Briefcase className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <p className="text-gray-500 font-medium">Aucune offre trouvée</p>
                                                    <p className="text-sm text-gray-400">Essayez de modifier vos filtres de recherche</p>
                                                    {hasActiveFilters && (
                                                        <Button 
                                                            variant="link" 
                                                            onClick={resetFilters} 
                                                            className="text-[#F13544]"
                                                        >
                                                            Réinitialiser les filtres
                                                        </Button>
                                                    )}
                                                </motion.div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        offres.map((offre, index) => (
                                            <OffreRow
                                                key={offre._id}
                                                offre={offre}
                                                index={index}
                                                onTogglePublish={handleTogglePublish}
                                                onToggleUrgent={handleToggleUrgent}
                                                onToggleFeatured={handleToggleFeatured}
                                                onDelete={(offre: Offre) => {
                                                    setSelectedOffre(offre);
                                                    setDeleteDialogOpen(true);
                                                }}
                                                onViewDetails={handleViewDetails}
                                                onViewCandidatures={handleViewCandidatures}
                                            />
                                        ))
                                    )}
                                </AnimatePresence>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </motion.div>

            {/* ─── PAGINATION ───────────────────────────────────────────────── */}
            {pagination.pages > 1 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white rounded-xl p-4 shadow-lg border border-gray-100"
                >
                    <p className="text-sm text-gray-500">
                        Affichage de <strong>{(pagination.page - 1) * pagination.limit + 1}</strong> à{' '}
                        <strong>{Math.min(pagination.page * pagination.limit, pagination.total)}</strong> sur{' '}
                        <strong>{pagination.total}</strong> offres
                    </p>
                    <div className="flex gap-2 flex-wrap justify-center">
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
                                        className={`w-9 h-9 p-0 rounded-lg transition-all ${
                                            pagination.page === pageNum ? 'bg-[#F13544] text-white hover:bg-[#F13544]/90' : ''
                                        }`}
                                    >
                                        {pageNum}
                                    </Button>
                                );
                            })}
                            {pagination.pages > 5 && (
                                <>
                                    <span className="px-2 text-gray-400">...</span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPagination(prev => ({ ...prev, page: pagination.pages }))}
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

            {/* ─── DIALOGUE DE SUPPRESSION ────────────────────────────────── */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="rounded-2xl max-w-md">
                    <DialogHeader>
                        <div className="flex items-center gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                                <Trash2 className="w-5 h-5 text-red-500" />
                            </div>
                            <DialogTitle className="text-xl">Confirmer la suppression</DialogTitle>
                        </div>
                        <DialogDescription className="text-gray-600">
                            Êtes-vous sûr de vouloir supprimer l&apos;offre{' '}
                            <strong className="text-[#010B40]">« {selectedOffre?.titre} »</strong> ?
                        </DialogDescription>
                    </DialogHeader>
                    <div className="p-4 bg-red-50 rounded-xl border border-red-100">
                        <p className="text-sm text-red-600 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 flex-shrink-0" />
                            Cette action est irréversible. Toutes les candidatures associées seront définitivement supprimées.
                        </p>
                    </div>
                    <DialogFooter className="gap-2 mt-4">
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                            className="rounded-xl"
                            disabled={actionLoading}
                        >
                            Annuler
                        </Button>
                        <Button
                            onClick={handleDelete}
                            disabled={actionLoading}
                            className="bg-red-500 text-white hover:bg-red-600 rounded-xl"
                        >
                            {actionLoading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Supprimer définitivement
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </motion.div>
    );
}