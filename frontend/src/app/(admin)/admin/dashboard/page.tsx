// src/app/(admin)/admin/dashboard/page.tsx
'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Users, BookOpen, Calendar, DollarSign, TrendingUp,
    ArrowUpRight, RefreshCw, ArrowRight, Loader2,
    MessageSquare, FileText, Award, Bell, BarChart2,
    CheckCircle2, Clock, AlertCircle, ChevronUp, Shield,
    Database, WifiOff, UserPlus, GraduationCap, Activity,
    Zap, Sparkles, Briefcase, Target, LucideIcon,
    User, UserCheck, UserX, UserPlus as UserPlusIcon
} from 'lucide-react'
import {
    LineChart, Line, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area, PieChart, Pie, Cell,
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from 'recharts'
import { Button } from '@/components/ui/button'
import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'
import { dashboardService } from '@/services/dashboard.service'
import type { DashboardStats, RecentActivity } from '@/services/dashboard.service'
import toast from 'react-hot-toast'

// ─── Brand tokens ──────────────────────────────────────────────────────────────
const NAVY = '#010B40'
const RED = '#F13544'

// ─── Static chart data (fallback when API fails) ──────────────────────────────
const defaultAreaData = [
    { month: 'Jan', inscriptions: 42, revenus: 95, membres: 38 },
    { month: 'Fév', inscriptions: 61, revenus: 118, membres: 52 },
    { month: 'Mar', inscriptions: 78, revenus: 142, membres: 67 },
    { month: 'Avr', inscriptions: 90, revenus: 167, membres: 81 },
    { month: 'Mai', inscriptions: 108, revenus: 198, membres: 94 },
    { month: 'Juin', inscriptions: 131, revenus: 241, membres: 112 },
    { month: 'Juil', inscriptions: 149, revenus: 275, membres: 131 },
]

const defaultBarData = [
    { day: 'Lun', sessions: 12, formations: 8, projets: 4 },
    { day: 'Mar', sessions: 19, formations: 14, projets: 7 },
    { day: 'Mer', sessions: 8, formations: 6, projets: 3 },
    { day: 'Jeu', sessions: 24, formations: 18, projets: 9 },
    { day: 'Ven', sessions: 31, formations: 22, projets: 11 },
    { day: 'Sam', sessions: 17, formations: 12, projets: 6 },
    { day: 'Dim', sessions: 6, formations: 4, projets: 2 },
]

const defaultPieData = [
    { name: 'Programmation', value: 45, color: NAVY },
    { name: 'Data Science', value: 25, color: RED },
    { name: 'Marketing Digital', value: 20, color: '#10B981' },
    { name: 'Design UX/UI', value: 10, color: '#8B5CF6' },
]

const defaultRadarData = [
    { subject: 'Programmation', A: 85, B: 70, fullMark: 100 },
    { subject: 'Data Science', A: 65, B: 80, fullMark: 100 },
    { subject: 'Design', A: 70, B: 55, fullMark: 100 },
    { subject: 'Marketing', A: 45, B: 60, fullMark: 100 },
    { subject: 'Gestion', A: 55, B: 75, fullMark: 100 },
]

// ─── Status configs ────────────────────────────────────────────────────────────
const statusConfig = {
    pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400', label: 'En attente' },
    confirmed: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Confirmé' },
    completed: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', label: 'Terminé' },
    cancelled: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500', label: 'Annulé' },
    en_attente: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-400', label: 'En attente' },
    valide: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Validé' },
    active: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', label: 'Actif' },
    inactive: { bg: 'bg-gray-50', text: 'text-gray-500', dot: 'bg-gray-400', label: 'Inactif' },
} as const

// ─── Helpers ───────────────────────────────────────────────────────────────────
const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })

function getInitials(name: string) {
    if (!name) return '?'
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

// ─── Sub-components ────────────────────────────────────────────────────────────

/** Animated number counter */
function Counter({ value, duration = 1000 }: { value: number; duration?: number }) {
    const [display, setDisplay] = useState(0)
    useEffect(() => {
        const steps = 40
        const step = Math.ceil(value / steps)
        let cur = 0
        const interval = duration / steps
        const timer = setInterval(() => {
            cur = Math.min(cur + step, value)
            setDisplay(cur)
            if (cur >= value) clearInterval(timer)
        }, interval)
        return () => clearInterval(timer)
    }, [value, duration])
    return <>{display.toLocaleString('fr-FR')}</>
}

/** Custom tooltip for Recharts */
function ChartTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null
    return (
        <div className="bg-white border border-gray-100 shadow-xl rounded-xl px-4 py-3 text-xs min-w-[140px]">
            <p className="font-semibold text-[#010B40] mb-2">{label}</p>
            {payload.map((p: any, i: number) => (
                <p key={i} className="flex items-center justify-between gap-4" style={{ color: p.color || '#374151' }}>
                    <span>{p.name}</span>
                    <span className="font-bold">{p.value}{p.name === 'Revenus' ? ' Ar' : ''}</span>
                </p>
            ))}
        </div>
    )
}

/** Top stat card */
function StatCard({
    title, value, icon: Icon, change, link,
    accentColor, iconBg, iconColor, isLoading
}: {
    title: string; value: number; icon: LucideIcon; change: string
    link: string; accentColor: string; iconBg: string
    iconColor: string; isLoading: boolean
}) {
    return (
        <Link href={link}>
            <motion.div
                whileHover={{ y: -4, boxShadow: '0 20px 40px -12px rgba(1,11,64,0.15)' }}
                transition={{ duration: 0.2 }}
                className="relative p-5 overflow-hidden bg-white border border-gray-100 cursor-pointer rounded-2xl group"
            >
                <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: accentColor }} />

                <div className="flex items-start justify-between mb-5">
                    <div className={`${iconBg} p-2.5 rounded-xl`}>
                        <Icon className={`h-4 w-4 ${iconColor}`} />
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-gray-200 group-hover:text-gray-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </div>

                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-1.5">{title}</p>

                <p className="text-3xl font-bold text-[#010B40] leading-none mb-3">
                    {isLoading
                        ? <Loader2 className="inline-block w-6 h-6 text-gray-300 animate-spin" />
                        : <Counter value={value} />
                    }
                </p>

                <div className="flex items-center gap-1">
                    <ChevronUp className="w-3 h-3 text-emerald-500" />
                    <span className="text-[11px] font-semibold text-emerald-600">{change}</span>
                    <span className="text-[11px] text-gray-400">ce mois</span>
                </div>
            </motion.div>
        </Link>
    )
}

/** Section header */
function SectionHeader({ title, href, icon: Icon, subtitle }: { title: string; href?: string; icon?: LucideIcon; subtitle?: string }) {
    return (
        <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
                {Icon && (
                    <div className="bg-[#010B40]/5 p-1.5 rounded-lg">
                        <Icon className="h-3.5 w-3.5 text-[#010B40]" />
                    </div>
                )}
                <div>
                    <h3 className="text-sm font-semibold text-[#010B40]">{title}</h3>
                    {subtitle && <p className="text-[10px] text-gray-400">{subtitle}</p>}
                </div>
            </div>
            {href && (
                <Link href={href}>
                    <span className="flex items-center gap-1 text-[11px] font-semibold text-[#F13544] hover:gap-1.5 transition-all">
                        Voir tout <ArrowRight className="w-3 h-3" />
                    </span>
                </Link>
            )}
        </div>
    )
}

/** Activity row */
function ActivityRow({ item, index }: { item: any; index: number }) {
    const sc = statusConfig[item.status as keyof typeof statusConfig] ?? statusConfig.pending
    return (
        <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06, duration: 0.3 }}
            className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-0 group"
        >
            <div className="w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold text-white"
                style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)` }}>
                {getInitials(item.user || item.userName || `${item.firstName || ''} ${item.lastName || ''}`)}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">
                    {item.user || item.userName || `${item.firstName || ''} ${item.lastName || ''}`.trim() || 'Utilisateur'}
                </p>
                <p className="text-[11px] text-gray-400 truncate">{item.action || item.description || 'Activité'}</p>
            </div>
            <div className="flex-shrink-0 text-right">
                <p className="text-[10px] text-gray-400 mb-1">{item.date || fmtDate(item.createdAt || item.joinedAt)}</p>
                <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${sc.bg} ${sc.text}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                    {sc.label}
                </span>
            </div>
        </motion.div>
    )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function DashboardPage() {
    const { user } = useAuth()
    const { isConnected } = useSocket()
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [recentActivity, setRecentActivity] = useState<RecentActivity | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month')
    const [liveTime, setLiveTime] = useState<string>(new Date().toLocaleTimeString('fr-FR'))

    // ✅ Configuration des statistiques - Données distinctes et cohérentes
    const statsConfig = [
        {
            key: 'users' as const, 
            title: 'Utilisateurs', 
            icon: Users,
            change: '+12%', 
            link: '/admin/utilisateurs',
            accentColor: '#3B82F6', 
            iconBg: 'bg-blue-50', 
            iconColor: 'text-blue-600',
            description: 'Total des utilisateurs inscrits'
        },
        {
            key: 'y2cMembers' as const, 
            title: 'Membres Y2C', 
            icon: Shield,
            change: '+5%', 
            link: '/admin/membres',
            accentColor: RED, 
            iconBg: 'bg-red-50', 
            iconColor: 'text-[#F13544]',
            description: 'Membres de la communauté Y2C'
        },
        {
            key: 'formations' as const, 
            title: 'Formations', 
            icon: BookOpen,
            change: '+8%', 
            link: '/admin/formations',
            accentColor: '#8B5CF6', 
            iconBg: 'bg-violet-50', 
            iconColor: 'text-violet-600',
            description: 'Formations disponibles'
        },
        {
            key: 'registrations' as const, 
            title: 'Inscriptions', 
            icon: Calendar,
            change: '+15%', 
            link: '/admin/inscriptions',
            accentColor: '#10B981', 
            iconBg: 'bg-emerald-50', 
            iconColor: 'text-emerald-600',
            description: 'Inscriptions aux formations'
        },
    ]

    const quickActions = [
        { href: '/admin/formations/nouveau', icon: BookOpen, label: 'Nouvelle formation', color: 'text-violet-600', bg: 'bg-violet-50' },
        { href: '/admin/articles/nouveau', icon: FileText, label: 'Nouvel article', color: 'text-blue-600', bg: 'bg-blue-50' },
        { href: '/admin/evenements/nouveau', icon: Calendar, label: 'Nouvel événement', color: 'text-emerald-600', bg: 'bg-emerald-50' },
        { href: '/admin/membres', icon: Users, label: 'Gérer les membres', color: 'text-amber-600', bg: 'bg-amber-50' },
        { href: '/admin/projets/nouveau', icon: Target, label: 'Nouveau projet', color: 'text-rose-600', bg: 'bg-rose-50' },
        { href: '/admin/rapports', icon: BarChart2, label: 'Rapports', color: 'text-indigo-600', bg: 'bg-indigo-50' },
    ]

    const loadData = useCallback(async () => {
        setIsLoading(true)
        setError(null)
        try {
            const [statsData, activityData] = await Promise.all([
                dashboardService.getStats(),
                dashboardService.getRecentActivity(10),
            ])
            setStats(statsData)
            setRecentActivity(activityData)
        } catch (err) {
            console.error(err)
            setError('Impossible de charger les données. Affichage des données de démonstration.')
            toast.error('Erreur de connexion')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => { loadData() }, [loadData])

    useEffect(() => {
        const interval = setInterval(() => {
            setLiveTime(new Date().toLocaleTimeString('fr-FR'))
        }, 1000)
        return () => clearInterval(interval)
    }, [])

    const handleRefresh = async () => {
        setIsRefreshing(true)
        await loadData()
        setIsRefreshing(false)
        toast.success('Tableau de bord actualisé')
    }

    // Build activity list from API data
    const recentActivities = (() => {
        const list: any[] = []
        
        recentActivity?.registrations?.slice(0, 5).forEach((r: any) => {
            list.push({
                id: r._id,
                user: r.userName || 'Utilisateur',
                action: `Inscription à "${r.formation || 'une formation'}"`,
                date: fmtDate(r.createdAt),
                status: r.status || 'pending',
                createdAt: r.createdAt,
            })
        })
        
        recentActivity?.y2cMembers?.slice(0, 3).forEach((m: any) => {
            list.push({
                id: m._id,
                user: `${m.firstName || ''} ${m.lastName || ''}`.trim() || 'Membre Y2C',
                action: 'Adhésion Y2C',
                date: fmtDate(m.joinedAt || m.createdAt),
                status: m.status || 'en_attente',
                joinedAt: m.joinedAt,
            })
        })
        
        recentActivity?.messages?.slice(0, 2).forEach((m: any) => {
            list.push({
                id: m._id,
                user: m.name || 'Visiteur',
                action: 'Nouveau message',
                date: fmtDate(m.createdAt),
                status: m.isRead ? 'confirmed' : 'pending',
                createdAt: m.createdAt,
            })
        })

        recentActivity?.users?.slice(0, 2).forEach((u: any) => {
            list.push({
                id: u._id,
                user: u.user || 'Nouvel utilisateur',
                action: 'Inscription sur la plateforme',
                date: fmtDate(u.date || u.createdAt),
                status: 'confirmed',
                createdAt: u.createdAt,
            })
        })
        
        return list.sort((a, b) => {
            const dateA = a.createdAt || a.joinedAt
            const dateB = b.createdAt || b.joinedAt
            if (!dateA && !dateB) return 0
            if (!dateA) return 1
            if (!dateB) return -1
            return new Date(dateB).getTime() - new Date(dateA).getTime()
        }).slice(0, 6)
    })()

    const totalUsers = stats?.users ?? 0
    const totalY2CMembers = stats?.y2cMembers ?? 0
    const totalFormations = stats?.formations ?? 0
    const totalRegistrations = stats?.registrations ?? 0

    return (
        <div className="min-h-screen bg-[#F8F9FC] p-6 lg:p-8 space-y-7">

            {/* ── Header ── */}
            <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="w-1 h-6 rounded-full" style={{ background: `linear-gradient(180deg, ${NAVY} 0%, ${RED} 100%)` }} />
                        <h1 className="text-2xl font-bold text-[#010B40] tracking-tight">Tableau de bord</h1>
                        {isConnected && (
                            <span className="flex items-center gap-1.5 text-xs text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Live
                            </span>
                        )}
                        <span className="px-3 py-1 text-xs text-gray-400 bg-white border border-gray-100 rounded-full">
                            {liveTime}
                        </span>
                    </div>
                    <p className="pl-3 text-sm text-gray-500">
                        Bienvenue,{' '}
                        <span className="font-semibold text-gray-700">{user?.firstName} {user?.lastName}</span>
                        {' '}— voici l'activité de votre plateforme.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex p-1 bg-white border border-gray-200 shadow-sm rounded-xl">
                        {[
                            { key: 'week' as const, label: 'Semaine' },
                            { key: 'month' as const, label: 'Mois' },
                            { key: 'year' as const, label: 'Année' },
                        ].map(({ key, label }) => (
                            <button
                                key={key}
                                onClick={() => setTimeRange(key)}
                                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all ${timeRange === key
                                        ? 'bg-[#010B40] text-white shadow-sm'
                                        : 'text-gray-500 hover:text-[#010B40]'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="h-9 text-xs font-semibold border-gray-200 hover:border-[#F13544] hover:text-[#F13544] transition-colors"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                        Actualiser
                    </Button>
                </div>
            </motion.div>

            {/* Alerte mode démo */}
            {error && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-3 px-4 py-3 border rounded-xl bg-amber-50 border-amber-200"
                >
                    <WifiOff className="w-4 h-4 text-amber-600" />
                    <p className="text-xs text-amber-700">{error}</p>
                </motion.div>
            )}

            {/* ── KPI Cards avec données distinctes ── */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                {statsConfig.map((cfg, i) => (
                    <motion.div
                        key={cfg.key}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08, duration: 0.35 }}
                    >
                        <StatCard
                            {...cfg}
                            value={stats?.[cfg.key] ?? 0}
                            isLoading={isLoading}
                        />
                    </motion.div>
                ))}
            </div>

            {/* ── Charts row 1 ── */}
            <div className="grid gap-4 lg:grid-cols-3">

                {/* Area chart — inscriptions & membres */}
                <div className="p-5 bg-white border border-gray-100 shadow-sm lg:col-span-2 rounded-2xl">
                    <SectionHeader title="Évolution des inscriptions" icon={TrendingUp} subtitle="Comparaison mensuelle" />
                    <ResponsiveContainer width="100%" height={230}>
                        <AreaChart data={defaultAreaData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                            <defs>
                                <linearGradient id="gradInscriptions" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={NAVY} stopOpacity={0.15} />
                                    <stop offset="95%" stopColor={NAVY} stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="gradMembres" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={RED} stopOpacity={0.15} />
                                    <stop offset="95%" stopColor={RED} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                            <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<ChartTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="inscriptions"
                                name="Inscriptions"
                                stroke={NAVY}
                                strokeWidth={2.5}
                                fill="url(#gradInscriptions)"
                                dot={false}
                                activeDot={{ r: 5, fill: NAVY, strokeWidth: 0 }}
                            />
                            <Area
                                type="monotone"
                                dataKey="membres"
                                name="Membres"
                                stroke={RED}
                                strokeWidth={2.5}
                                fill="url(#gradMembres)"
                                dot={false}
                                activeDot={{ r: 5, fill: RED, strokeWidth: 0 }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Pie chart — catégories */}
                <div className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
                    <SectionHeader title="Catégories" icon={BarChart2} subtitle="Répartition des formations" />
                    <div className="flex flex-col items-center gap-4">
                        <ResponsiveContainer width="100%" height={160}>
                            <PieChart>
                                <Pie
                                    data={defaultPieData}
                                    cx="50%" cy="50%"
                                    innerRadius={50} outerRadius={72}
                                    paddingAngle={4}
                                    dataKey="value"
                                    strokeWidth={0}
                                >
                                    {defaultPieData.map((entry, i) => (
                                        <Cell key={i} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    formatter={(v) => [`${v}%`]}
                                    contentStyle={{ fontSize: 11, borderRadius: 10, border: '1px solid #E5E7EB' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="w-full space-y-1.5">
                            {defaultPieData.map(d => (
                                <div key={d.name} className="flex items-center gap-2">
                                    <span className="flex-shrink-0 w-2 h-2 rounded-full" style={{ background: d.color }} />
                                    <span className="text-[11px] text-gray-500 flex-1">{d.name}</span>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-16 h-1 overflow-hidden bg-gray-100 rounded-full">
                                            <div className="h-full rounded-full" style={{ width: `${d.value}%`, background: d.color }} />
                                        </div>
                                        <span className="text-[11px] font-bold text-gray-700">{d.value}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Charts row 2 ── */}
            <div className="grid gap-4 lg:grid-cols-2">

                {/* Bar chart — activités par jour */}
                <div className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
                    <SectionHeader title="Activités hebdomadaires" icon={Calendar} subtitle="Sessions, formations et projets" />
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={defaultBarData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" vertical={false} />
                            <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                            <Tooltip content={<ChartTooltip />} />
                            <Bar dataKey="sessions" name="Sessions" fill={RED} radius={[4, 4, 0, 0]} maxBarSize={24} />
                            <Bar dataKey="formations" name="Formations" fill={NAVY} radius={[4, 4, 0, 0]} maxBarSize={24} />
                            <Bar dataKey="projets" name="Projets" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={24} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Radar chart — compétences */}
                <div className="p-5 bg-white border border-gray-100 shadow-sm rounded-2xl">
                    <SectionHeader title="Compétences" icon={Target} subtitle="Niveau par domaine" />
                    <ResponsiveContainer width="100%" height={200}>
                        <RadarChart data={defaultRadarData} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
                            <PolarGrid stroke="#E5E7EB" />
                            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9, fill: '#6B7280' }} />
                            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8, fill: '#9CA3AF' }} />
                            <Radar name="Actuel" dataKey="A" stroke={NAVY} fill={NAVY} fillOpacity={0.2} />
                            <Radar name="Objectif" dataKey="B" stroke={RED} fill={RED} fillOpacity={0.2} />
                            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 10, border: '1px solid #E5E7EB' }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* ── Activity + Secondary Stats ── */}
            <div className="grid gap-4 lg:grid-cols-3">

                {/* Recent activity */}
                <div className="p-5 bg-white border border-gray-100 shadow-sm lg:col-span-2 rounded-2xl">
                    <SectionHeader title="Activités récentes" href="/admin/activites" icon={Bell} />

                    {isLoading ? (
                        <div className="flex items-center justify-center h-40">
                            <Loader2 className="h-7 w-7 animate-spin text-[#F13544]" />
                        </div>
                    ) : recentActivities.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 gap-2">
                            <Database className="w-8 h-8 text-gray-200" />
                            <p className="text-sm text-gray-400">Aucune activité récente</p>
                        </div>
                    ) : (
                        <AnimatePresence>
                            {recentActivities.map((a, i) => (
                                <ActivityRow key={a.id} item={a} index={i} />
                            ))}
                        </AnimatePresence>
                    )}
                </div>

                {/* Secondary KPIs */}
                <div className="space-y-3">
                    {[
                        {
                            label: 'Messages non lus',
                            value: stats?.unreadMessages ?? 0,
                            sub: 'À traiter',
                            icon: MessageSquare,
                            color: 'text-[#F13544]',
                            bg: 'bg-red-50',
                            subColor: 'text-[#F13544]',
                        },
                        {
                            label: 'Adhésions en attente',
                            value: stats?.pendingY2CMembers ?? 0,
                            sub: 'À valider',
                            icon: Shield,
                            color: 'text-amber-600',
                            bg: 'bg-amber-50',
                            subColor: 'text-amber-600',
                        },
                        {
                            label: 'Sessions à venir',
                            value: stats?.upcomingSessions ?? 0,
                            sub: 'Planifiées',
                            icon: Clock,
                            color: 'text-violet-600',
                            bg: 'bg-violet-50',
                            subColor: 'text-violet-600',
                        },
                        {
                            label: 'Articles publiés',
                            value: stats?.articles ?? 0,
                            sub: 'En ligne',
                            icon: FileText,
                            color: 'text-blue-600',
                            bg: 'bg-blue-50',
                            subColor: 'text-blue-600',
                        },
                    ].map(({ label, value, sub, icon: Icon, color, bg, subColor }) => (
                        <motion.div
                            key={label}
                            initial={{ opacity: 0, x: 12 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex items-center gap-4 p-4 bg-white border border-gray-100 shadow-sm rounded-2xl"
                        >
                            <div className={`${bg} p-2.5 rounded-xl flex-shrink-0`}>
                                <Icon className={`h-4 w-4 ${color}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
                                <p className="text-xl font-bold text-[#010B40] leading-tight">
                                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : value.toLocaleString('fr-FR')}
                                </p>
                            </div>
                            <span className={`text-[11px] font-semibold ${subColor} flex-shrink-0`}>{sub}</span>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* ── Quick actions ── */}
            <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Actions rapides</p>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
                    {quickActions.map(({ href, icon: Icon, label, color, bg }, i) => (
                        <motion.div
                            key={href}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.07 }}
                            whileHover={{ scale: 1.02 }}
                        >
                            <Link href={href}>
                                <button className="w-full flex flex-col items-center gap-2 px-4 py-4 bg-white border border-gray-100 rounded-xl text-xs font-semibold text-gray-600 hover:border-[#010B40]/20 hover:shadow-md transition-all duration-200 group shadow-sm">
                                    <div className={`${bg} p-2.5 rounded-xl group-hover:scale-110 transition-transform`}>
                                        <Icon className={`h-4 w-4 ${color}`} />
                                    </div>
                                    {label}
                                </button>
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </div>

        </div>
    )
}