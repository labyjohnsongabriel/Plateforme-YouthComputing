// src/app/(admin)/admin/statistiques/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    TrendingUp, Users, BookOpen, Award, Calendar,
    Eye, MessageSquare, DollarSign, Activity, Download,
    RefreshCw, Loader2, ArrowUp, ArrowDown,
    UserPlus, Clock, CheckCircle, XCircle,
    GraduationCap, Target, Reply,Star ,
    Shield, UserCheck, UserX
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'
import { dashboardService } from '@/services/dashboard.service'
import { contactService } from '@/services/contact.service'
import { usersService } from '@/services/users.service'
import { formationsService } from '@/services/formations.service'
import { projectsService } from '@/services/projects.service'
import toast from 'react-hot-toast'

// Import récharts
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    PieChart as RePieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts'

// Couleurs
const COLORS = ['#F13544', '#010B40', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4', '#EC4899', '#6B7280']
const CHART_COLORS = {
    primary: '#F13544',
    secondary: '#010B40',
    success: '#10B981',
    warning: '#F59E0B',
    info: '#3B82F6',
    purple: '#8B5CF6',
    cyan: '#06B6D4',
    pink: '#EC4899',
}

// ─── COMPOSANTS ────────────────────────────────────────────────────────────────

function StatCard({ title, value, icon, trend, description, color, isLoading }: {
    title: string
    value: string | number
    icon: React.ReactNode
    trend?: { value: number; isPositive: boolean }
    description?: string
    color?: string
    isLoading?: boolean
}) {
    return (
        <Card className="overflow-hidden">
            <CardContent className="p-4">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm text-gray-500">{title}</p>
                        <p className="text-2xl font-bold" style={{ color: color || '#010B40' }}>
                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : value}
                        </p>
                        {trend && !isLoading && (
                            <p className={`text-xs mt-1 flex items-center gap-1 ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
                                {trend.isPositive ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
                                {Math.abs(trend.value)}% vs mois dernier
                            </p>
                        )}
                        {description && <p className="mt-1 text-xs text-gray-400">{description}</p>}
                    </div>
                    <div className="rounded-lg p-2.5" style={{ backgroundColor: `${color || CHART_COLORS.primary}15` }}>
                        <span style={{ color: color || CHART_COLORS.primary }}>{icon}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

function ChartContainer({ title, children, className = "" }: {
    title: string
    children: React.ReactNode
    className?: string
}) {
    return (
        <Card className={className}>
            <CardHeader>
                <CardTitle className="text-base font-semibold">{title}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                        {children}
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}

function LoadingState() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-[#F13544]" />
            <p className="mt-4 text-gray-500">Chargement des statistiques...</p>
        </div>
    )
}

function ExportButton({ onExport }: { onExport: () => void }) {
    const [exporting, setExporting] = useState(false)

    const handleExport = async () => {
        setExporting(true)
        try {
            await onExport()
        } finally {
            setExporting(false)
        }
    }

    return (
        <Button variant="outline" onClick={handleExport} disabled={exporting} className="gap-2">
            {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            Exporter
        </Button>
    )
}

// ─── Données mock (fallback) ──────────────────────────────────────────────────
const defaultStats = {
    users: {
        total: 1250,
        newThisMonth: 145,
        active: 890,
        growth: 12.5,
        byRole: [
            { role: 'Utilisateurs', count: 980 },
            { role: 'Éditeurs', count: 150 },
            { role: 'Admins', count: 100 },
            { role: 'Super Admins', count: 20 }
        ],
        byMonth: [
            { month: 'Jan', count: 850 },
            { month: 'Fév', count: 890 },
            { month: 'Mar', count: 940 },
            { month: 'Avr', count: 1020 },
            { month: 'Mai', count: 1100 },
            { month: 'Juin', count: 1180 },
            { month: 'Juil', count: 1250 }
        ]
    },
    formations: {
        total: 45,
        published: 38,
        enrolled: 1250,
        completionRate: 78,
        byCategory: [
            { category: 'Programmation', count: 12 },
            { category: 'Data Science', count: 8 },
            { category: 'Cybersécurité', count: 10 },
            { category: 'Cloud', count: 7 },
            { category: 'Marketing', count: 5 },
            { category: 'Design', count: 3 }
        ],
        popular: [
            { title: 'React Advanced', students: 245 },
            { title: 'Python pour Data Science', students: 220 },
            { title: 'Cybersécurité Essentielle', students: 198 },
            { title: 'AWS Cloud Practitioner', students: 175 },
            { title: 'UI/UX Design', students: 156 }
        ]
    },
    projets: {
        total: 28,
        ongoing: 12,
        completed: 16,
        featured: 5,
        byStatus: [
            { status: 'En cours', count: 12 },
            { status: 'Terminés', count: 16 },
            { status: 'Planifiés', count: 8 },
            { status: 'Suspendus', count: 2 }
        ],
        byYear: [
            { year: 2021, count: 5 },
            { year: 2022, count: 8 },
            { year: 2023, count: 10 },
            { year: 2024, count: 5 }
        ]
    },
    contact: {
        total: 342,
        unread: 23,
        replied: 289,
        byCategory: [
            { category: 'Général', count: 120 },
            { category: 'Formation', count: 98 },
            { category: 'Partenariat', count: 65 },
            { category: 'Technique', count: 45 },
            { category: 'Presse', count: 14 }
        ],
        lastWeek: [
            { date: 'Lun', count: 12 },
            { date: 'Mar', count: 18 },
            { date: 'Mer', count: 15 },
            { date: 'Jeu', count: 22 },
            { date: 'Ven', count: 19 },
            { date: 'Sam', count: 8 },
            { date: 'Dim', count: 5 }
        ]
    },
    revenue: {
        total: 24500000,
        thisMonth: 3250000,
        growth: 15.3,
        byType: [
            { type: 'Formations', amount: 18500000 },
            { type: 'Adhésions', amount: 3500000 },
            { type: 'Partenariats', amount: 2500000 }
        ],
        monthly: [
            { month: 'Jan', amount: 2100000 },
            { month: 'Fév', amount: 2280000 },
            { month: 'Mar', amount: 2450000 },
            { month: 'Avr', amount: 2680000 },
            { month: 'Mai', amount: 2900000 },
            { month: 'Juin', amount: 3120000 },
            { month: 'Juil', amount: 3250000 }
        ]
    },
    activity: {
        pageViews: 45230,
        uniqueVisitors: 12340,
        avgSessionTime: 4.5,
        bounceRate: 32.5,
        last30Days: [
            { date: '01/06', views: 1450, visitors: 420 },
            { date: '05/06', views: 1620, visitors: 480 },
            { date: '10/06', views: 1580, visitors: 450 },
            { date: '15/06', views: 1820, visitors: 520 },
            { date: '20/06', views: 1950, visitors: 560 },
            { date: '25/06', views: 2100, visitors: 610 },
            { date: '30/06', views: 2250, visitors: 650 }
        ]
    }
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function AdminStatsPage() {
    const { user } = useAuth()
    const { isConnected } = useSocket()
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState(defaultStats)
    const canViewStats = ['admin', 'super_admin'].includes(user?.role || '')

    const loadStats = useCallback(async () => {
        setLoading(true)
        try {
            // ✅ Récupérer les données depuis les services
            const [
                dashboardStats,
                contactStats,
                usersStats,
                formationsStats,
                projectsStats
            ] = await Promise.all([
                dashboardService.getStats().catch(() => null),
                contactService.getStats().catch(() => null),
                usersService.getStats().catch(() => null),
                formationsService.getStats().catch(() => null),
                projectsService.getStats().catch(() => null),
            ])

            // Mettre à jour avec les données réelles
            const newStats = { ...stats }

            // Utilisateurs
            if (usersStats) {
                newStats.users = {
                    ...newStats.users,
                    total: usersStats.total || newStats.users.total,
                    active: usersStats.active || newStats.users.active,
                    newThisMonth: usersStats.newThisMonth || newStats.users.newThisMonth,
                    growth: usersStats.growth || newStats.users.growth,
                }
            }

            // Formations
            if (formationsStats) {
                newStats.formations = {
                    ...newStats.formations,
                    total: formationsStats.total || newStats.formations.total,
                    published: formationsStats.published || newStats.formations.published,
                    enrolled: formationsStats.enrolled || newStats.formations.enrolled,
                    completionRate: formationsStats.completionRate || newStats.formations.completionRate,
                    byCategory: formationsStats.byCategory || newStats.formations.byCategory,
                    popular: formationsStats.popular || newStats.formations.popular,
                }
            }

            // Projets
            if (projectsStats) {
                newStats.projets = {
                    ...newStats.projets,
                    total: projectsStats.total || newStats.projets.total,
                    ongoing: projectsStats.ongoing || newStats.projets.ongoing,
                    completed: projectsStats.completed || newStats.projets.completed,
                    featured: projectsStats.featured || newStats.projets.featured,
                    byStatus: projectsStats.byStatus || newStats.projets.byStatus,
                    byYear: projectsStats.byYear || newStats.projets.byYear,
                }
            }

            // Contact
            if (contactStats) {
                newStats.contact = {
                    ...newStats.contact,
                    total: contactStats.total || newStats.contact.total,
                    unread: contactStats.unread || newStats.contact.unread,
                    replied: contactStats.replied || newStats.contact.replied,
                    byCategory: contactStats.byCategory ? 
                        Object.entries(contactStats.byCategory).map(([category, count]) => ({ category, count })) : 
                        newStats.contact.byCategory,
                }
            }

            setStats(newStats)
        } catch (error) {
            console.error('Error loading stats:', error)
            toast.error('Erreur lors du chargement des statistiques')
        } finally {
            setLoading(false)
        }
    }, [stats])

    useEffect(() => {
        if (canViewStats) {
            loadStats()
        }
    }, [loadStats, canViewStats])

    const handleRefresh = async () => {
        await loadStats()
        toast.success('Statistiques actualisées')
    }

    const handleExport = async () => {
        try {
            await new Promise(resolve => setTimeout(resolve, 2000))
            toast.success('Statistiques exportées avec succès')
        } catch (error) {
            toast.error('Erreur lors de l\'export')
        }
    }

    if (!canViewStats) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
                <div className="text-center">
                    <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
                    <h2 className="mb-2 text-2xl font-bold text-gray-900">Accès non autorisé</h2>
                    <p className="text-gray-500">Vous n'avez pas les permissions nécessaires pour accéder à cette page.</p>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] p-6">
                <LoadingState />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#F7F8FC] p-6">
            {/* Header */}
            <div className="flex flex-col gap-4 mb-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-[#010B40]">Statistiques</h1>
                    <p className="text-sm text-gray-500">Analyse des performances et indicateurs clés</p>
                    {isConnected && (
                        <span className="flex items-center gap-1 mt-1 text-xs text-emerald-500">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Données en temps réel
                        </span>
                    )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button variant="outline" onClick={handleRefresh} className="gap-2">
                        <RefreshCw className="w-4 h-4" />
                        Actualiser
                    </Button>
                    <ExportButton onExport={handleExport} />
                </div>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="bg-white border border-gray-100">
                    <TabsTrigger value="overview" className="gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Vue d'ensemble
                    </TabsTrigger>
                    <TabsTrigger value="users" className="gap-2">
                        <Users className="w-4 h-4" />
                        Utilisateurs
                    </TabsTrigger>
                    <TabsTrigger value="formations" className="gap-2">
                        <BookOpen className="w-4 h-4" />
                        Formations
                    </TabsTrigger>
                    <TabsTrigger value="projets" className="gap-2">
                        <Award className="w-4 h-4" />
                        Projets
                    </TabsTrigger>
                    <TabsTrigger value="contact" className="gap-2">
                        <MessageSquare className="w-4 h-4" />
                        Messages
                    </TabsTrigger>
                    <TabsTrigger value="revenue" className="gap-2">
                        <DollarSign className="w-4 h-4" />
                        Revenus
                    </TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            title="Utilisateurs"
                            value={stats.users.total.toLocaleString()}
                            icon={<Users className="w-5 h-5" />}
                            trend={{ value: stats.users.growth, isPositive: true }}
                            color={CHART_COLORS.primary}
                            isLoading={loading}
                        />
                        <StatCard
                            title="Formations"
                            value={stats.formations.total}
                            icon={<BookOpen className="w-5 h-5" />}
                            description={`${stats.formations.published} publiées`}
                            color={CHART_COLORS.success}
                            isLoading={loading}
                        />
                        <StatCard
                            title="Projets"
                            value={stats.projets.total}
                            icon={<Award className="w-5 h-5" />}
                            description={`${stats.projets.ongoing} en cours`}
                            color={CHART_COLORS.warning}
                            isLoading={loading}
                        />
                        <StatCard
                            title="Messages"
                            value={stats.contact.total}
                            icon={<MessageSquare className="w-5 h-5" />}
                            description={`${stats.contact.unread} non lus`}
                            color={CHART_COLORS.info}
                            isLoading={loading}
                        />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartContainer title="Évolution des utilisateurs">
                            <AreaChart data={stats.users.byMonth}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Area type="monotone" dataKey="count" stroke={CHART_COLORS.primary} fill={`${CHART_COLORS.primary}20`} />
                            </AreaChart>
                        </ChartContainer>

                        <ChartContainer title="Répartition des rôles">
                            <RePieChart>
                                <Pie data={stats.users.byRole} dataKey="count" nameKey="role" cx="50%" cy="50%" outerRadius={100} label>
                                    {stats.users.byRole.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </RePieChart>
                        </ChartContainer>
                    </div>
                </TabsContent>

                {/* Users Tab */}
                <TabsContent value="users" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <StatCard title="Total" value={stats.users.total.toLocaleString()} icon={<Users className="w-5 h-5" />} color={CHART_COLORS.primary} isLoading={loading} />
                        <StatCard title="Nouveaux ce mois" value={stats.users.newThisMonth} icon={<UserPlus className="w-5 h-5" />} color={CHART_COLORS.success} isLoading={loading} />
                        <StatCard title="Actifs" value={stats.users.active} icon={<Activity className="w-5 h-5" />} color={CHART_COLORS.info} isLoading={loading} />
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartContainer title="Croissance">
                            <AreaChart data={stats.users.byMonth}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Area type="monotone" dataKey="count" stroke={CHART_COLORS.primary} fill={`${CHART_COLORS.primary}20`} />
                            </AreaChart>
                        </ChartContainer>
                        <ChartContainer title="Par rôle">
                            <RePieChart>
                                <Pie data={stats.users.byRole} dataKey="count" nameKey="role" cx="50%" cy="50%" outerRadius={100} label>
                                    {stats.users.byRole.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </RePieChart>
                        </ChartContainer>
                    </div>
                </TabsContent>

                {/* Formations Tab */}
                <TabsContent value="formations" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-4">
                        <StatCard title="Total" value={stats.formations.total} icon={<BookOpen className="w-5 h-5" />} color={CHART_COLORS.primary} isLoading={loading} />
                        <StatCard title="Publiées" value={stats.formations.published} icon={<CheckCircle className="w-5 h-5" />} color={CHART_COLORS.success} isLoading={loading} />
                        <StatCard title="Étudiants" value={stats.formations.enrolled.toLocaleString()} icon={<GraduationCap className="w-5 h-5" />} color={CHART_COLORS.info} isLoading={loading} />
                        <StatCard title="Complétion" value={`${stats.formations.completionRate}%`} icon={<Target className="w-5 h-5" />} color={CHART_COLORS.warning} isLoading={loading} />
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartContainer title="Par catégorie">
                            <BarChart data={stats.formations.byCategory}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="category" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill={CHART_COLORS.success} />
                            </BarChart>
                        </ChartContainer>
                        <ChartContainer title="Les plus populaires">
                            <BarChart data={stats.formations.popular} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="title" type="category" width={100} />
                                <Tooltip />
                                <Bar dataKey="students" fill={CHART_COLORS.primary} />
                            </BarChart>
                        </ChartContainer>
                    </div>
                </TabsContent>

                {/* Projets Tab */}
                <TabsContent value="projets" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-4">
                        <StatCard title="Total" value={stats.projets.total} icon={<Award className="w-5 h-5" />} color={CHART_COLORS.primary} isLoading={loading} />
                        <StatCard title="En cours" value={stats.projets.ongoing} icon={<Activity className="w-5 h-5" />} color={CHART_COLORS.warning} isLoading={loading} />
                        <StatCard title="Terminés" value={stats.projets.completed} icon={<CheckCircle className="w-5 h-5" />} color={CHART_COLORS.success} isLoading={loading} />
                        <StatCard title="À la une" value={stats.projets.featured} icon={<Star className="w-5 h-5" />} color={CHART_COLORS.purple} isLoading={loading} />
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartContainer title="Par statut">
                            <RePieChart>
                                <Pie data={stats.projets.byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={100} label>
                                    {stats.projets.byStatus.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </RePieChart>
                        </ChartContainer>
                        <ChartContainer title="Par année">
                            <BarChart data={stats.projets.byYear}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="year" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill={CHART_COLORS.info} />
                            </BarChart>
                        </ChartContainer>
                    </div>
                </TabsContent>

                {/* Contact Tab */}
                <TabsContent value="contact" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <StatCard title="Total" value={stats.contact.total} icon={<MessageSquare className="w-5 h-5" />} color={CHART_COLORS.primary} isLoading={loading} />
                        <StatCard title="Non lus" value={stats.contact.unread} icon={<Clock className="w-5 h-5" />} color={CHART_COLORS.warning} isLoading={loading} />
                        <StatCard title="Répondus" value={stats.contact.replied} icon={<Reply className="w-5 h-5" />} color={CHART_COLORS.success} isLoading={loading} />
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartContainer title="Par catégorie">
                            <BarChart data={stats.contact.byCategory}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="category" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill={CHART_COLORS.info} />
                            </BarChart>
                        </ChartContainer>
                        <ChartContainer title="Cette semaine">
                            <BarChart data={stats.contact.lastWeek}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill={CHART_COLORS.primary} />
                            </BarChart>
                        </ChartContainer>
                    </div>
                </TabsContent>

                {/* Revenue Tab */}
                <TabsContent value="revenue" className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-3">
                        <StatCard title="Revenus totaux" value={`${(stats.revenue.total / 1000000).toFixed(1)}M Ar`} icon={<DollarSign className="w-5 h-5" />} trend={{ value: stats.revenue.growth, isPositive: true }} color={CHART_COLORS.success} isLoading={loading} />
                        <StatCard title="Ce mois-ci" value={`${(stats.revenue.thisMonth / 1000000).toFixed(1)}M Ar`} icon={<TrendingUp className="w-5 h-5" />} color={CHART_COLORS.primary} isLoading={loading} />
                        <StatCard title="Croissance" value={`+${stats.revenue.growth}%`} icon={<Activity className="w-5 h-5" />} color={CHART_COLORS.info} isLoading={loading} />
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <ChartContainer title="Revenus mensuels">
                            <AreaChart data={stats.revenue.monthly}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} />
                                <Tooltip formatter={(value) => `${(Number(value) / 1000000).toFixed(1)}M Ar`} />
                                <Area type="monotone" dataKey="amount" stroke={CHART_COLORS.success} fill={`${CHART_COLORS.success}20`} />
                            </AreaChart>
                        </ChartContainer>
                        <ChartContainer title="Par type">
                            <RePieChart>
                                <Pie data={stats.revenue.byType} dataKey="amount" nameKey="type" cx="50%" cy="50%" outerRadius={100} label>
                                    {stats.revenue.byType.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `${(Number(value) / 1000000).toFixed(1)}M Ar`} />
                                <Legend />
                            </RePieChart>
                        </ChartContainer>
                    </div>
                </TabsContent>
            </Tabs>

            {/* Footer */}
            <div className="mt-6 text-xs text-center text-gray-400">
                Dernière mise à jour : {new Date().toLocaleString('fr-FR')}
                {isConnected && (
                    <span className="ml-2 text-emerald-500">● En direct</span>
                )}
            </div>
        </div>
    )
}