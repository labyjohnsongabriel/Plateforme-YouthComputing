// src/app/(admin)/admin/utilisateurs/[id]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, User, Mail, Phone, Calendar, Shield,
    Loader2, CheckCircle, XCircle, Lock, MapPin, Globe,
    Edit, Trash2, Activity, Clock, Award, BookOpen,
    Users, FileText, MessageSquare, Heart, Star, TrendingUp,
    Eye, EyeOff, RefreshCw, AlertTriangle, Send, Key
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { usersService } from '@/services/users.service'
import { Button } from '@/components/ui/button'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface UserDetail {
    _id: string
    firstName: string
    lastName: string
    email: string
    username: string
    phone: string
    role: 'user' | 'editor' | 'admin' | 'super_admin'
    isActive: boolean
    isEmailVerified: boolean
    bio: string
    location: string
    website: string
    avatar: string
    createdAt: string
    updatedAt: string
    lastLogin?: string
}

interface ActivityLog {
    id: string
    action: string
    timestamp: string
    ip: string
    details?: any
}

const ROLES = {
    user: { label: 'Utilisateur', color: '#10B981', bg: 'bg-emerald-50', text: 'text-emerald-600' },
    editor: { label: 'Éditeur', color: '#3B82F6', bg: 'bg-blue-50', text: 'text-blue-600' },
    admin: { label: 'Administrateur', color: '#F59E0B', bg: 'bg-amber-50', text: 'text-amber-600' },
    super_admin: { label: 'Super Admin', color: '#EF4444', bg: 'bg-red-50', text: 'text-red-600' },
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color }: {
    label: string
    value: string | number
    icon: React.ReactNode
    color: string
}) {
    return (
        <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-xl">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium tracking-wider text-gray-400 uppercase">{label}</p>
                    <p className="mt-1 text-xl font-bold" style={{ color }}>{value}</p>
                </div>
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${color}15` }}>
                    <span style={{ color }}>{icon}</span>
                </div>
            </div>
        </div>
    )
}

// ─── ACTIVITY LOG COMPONENT ───────────────────────────────────────────────────
function ActivityLogComponent({ logs }: { logs: ActivityLog[] }) {
    const [expanded, setExpanded] = useState(false)
    const displayLogs = expanded ? logs : logs.slice(0, 5)

    const getActionIcon = (action: string) => {
        if (action.includes('login')) return <Activity className="w-3 h-3" />
        if (action.includes('update')) return <RefreshCw className="w-3 h-3" />
        if (action.includes('delete')) return <Trash2 className="w-3 h-3" />
        if (action.includes('create')) return <Star className="w-3 h-3" />
        return <Clock className="w-3 h-3" />
    }

    if (logs.length === 0) {
        return (
            <div className="py-8 text-center">
                <Activity className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-400">Aucune activité récente</p>
            </div>
        )
    }

    return (
        <div className="space-y-3">
            {displayLogs.map((log, index) => (
                <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center justify-center w-6 h-6 bg-gray-200 rounded-full">
                        {getActionIcon(log.action)}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-700">{log.action}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[10px] text-gray-400">
                                {new Date(log.timestamp).toLocaleString('fr-FR')}
                            </p>
                            {log.ip && (
                                <p className="text-[10px] text-gray-400">• IP: {log.ip}</p>
                            )}
                        </div>
                        {log.details && (
                            <details className="mt-1">
                                <summary className="text-[9px] text-gray-400 cursor-pointer">Détails</summary>
                                <pre className="mt-1 text-[9px] text-gray-500 bg-gray-100 p-1 rounded overflow-x-auto">
                                    {JSON.stringify(log.details, null, 2)}
                                </pre>
                            </details>
                        )}
                    </div>
                </div>
            ))}
            {logs.length > 5 && (
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="w-full text-center text-xs text-[#F13544] hover:underline py-2"
                >
                    {expanded ? 'Voir moins' : `Voir ${logs.length - 5} activités supplémentaires`}
                </button>
            )}
        </div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function UserDetailPage() {
    const router = useRouter()
    const params = useParams()
    const userId = params.id as string
    const { user: currentUser } = useAuth()

    const [user, setUser] = useState<UserDetail | null>(null)
    const [activities, setActivities] = useState<ActivityLog[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isDeleting, setIsDeleting] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [showResetPassword, setShowResetPassword] = useState(false)
    const [newPassword, setNewPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [isResetting, setIsResetting] = useState(false)

    const canEdit = ['admin', 'super_admin'].includes(currentUser?.role || '')
    const canDelete = currentUser?.role === 'super_admin'
    const isEditingSelf = currentUser?._id === userId

    // Charger les données
    const loadUser = useCallback(async () => {
        setIsLoading(true)
        try {
            const userData = await usersService.getUserById(userId)
            setUser(userData)

            // Charger les activités
            try {
                const logs = await usersService.getUserActivity(userId)
                setActivities(logs || [])
            } catch (error) {
                console.error('Error loading activities:', error)
            }
        } catch (error: any) {
            console.error('Error loading user:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors du chargement')
            router.push('/admin/utilisateurs')
        } finally {
            setIsLoading(false)
        }
    }, [userId, router])

    useEffect(() => {
        loadUser()
    }, [loadUser])

    const handleDelete = async () => {
        if (!user) return
        setIsDeleting(true)
        try {
            await usersService.deleteUser(user._id)
            toast.success('Utilisateur supprimé avec succès')
            router.push('/admin/utilisateurs')
        } catch (error: any) {
            console.error('Error deleting user:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la suppression')
        } finally {
            setIsDeleting(false)
            setShowDeleteConfirm(false)
        }
    }

    const handleResetPassword = async () => {
        if (!user) return
        if (!newPassword || newPassword.length < 6) {
            toast.error('Le mot de passe doit contenir au moins 6 caractères')
            return
        }

        setIsResetting(true)
        try {
            await usersService.resetPassword(user._id, newPassword)
            toast.success('Mot de passe réinitialisé avec succès')
            setShowResetPassword(false)
            setNewPassword('')
        } catch (error: any) {
            console.error('Error resetting password:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la réinitialisation')
        } finally {
            setIsResetting(false)
        }
    }

    const handleSendVerificationEmail = async () => {
        if (!user) return
        try {
            await usersService.sendVerificationEmail(user._id)
            toast.success('Email de vérification envoyé')
        } catch (error: any) {
            console.error('Error sending verification:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de l\'envoi')
        }
    }

    const handleToggleStatus = async () => {
        if (!user) return
        try {
            const updated = await usersService.toggleUserStatus(user._id)
            setUser(prev => prev ? { ...prev, isActive: updated.isActive } : null)
            toast.success(`Compte ${updated.isActive ? 'activé' : 'désactivé'} avec succès`)
        } catch (error: any) {
            console.error('Error toggling status:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors du changement de statut')
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin text-[#F13544] mx-auto mb-3" />
                    <p className="text-gray-500">Chargement...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
                <div className="text-center">
                    <AlertTriangle className="w-12 h-12 mx-auto mb-3 text-red-500" />
                    <p className="text-gray-500">Utilisateur non trouvé</p>
                    <Link href="/admin/utilisateurs">
                        <Button className="mt-4 bg-[#F13544] hover:bg-[#F13544]/90">
                            Retour à la liste
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    const roleConfig = ROLES[user.role] || ROLES.user

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100">
                <div className="max-w-6xl px-6 py-4 mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/utilisateurs">
                                <Button variant="ghost" size="sm" className="text-gray-600">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Retour
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-[#010B40]">
                                    {user.firstName} {user.lastName}
                                </h1>
                                <p className="text-xs text-gray-400">{user.email}</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {canEdit && !isEditingSelf && (
                                <>
                                    <button
                                        onClick={handleToggleStatus}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${user.isActive
                                                ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                                                : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                                            }`}
                                    >
                                        {user.isActive ? (
                                            <>
                                                <Lock className="h-3.5 w-3.5" />
                                                Désactiver
                                            </>
                                        ) : (
                                            <>
                                                <Unlock className="h-3.5 w-3.5" />
                                                Activer
                                            </>
                                        )}
                                    </button>

                                    <Link href={`/admin/utilisateurs/${user._id}/edit`}>
                                        <Button variant="outline" size="sm">
                                            <Edit className="h-3.5 w-3.5 mr-1" />
                                            Modifier
                                        </Button>
                                    </Link>
                                </>
                            )}

                            {canDelete && !isEditingSelf && (
                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Supprimer
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Contenu principal */}
            <div className="max-w-6xl px-6 py-8 mx-auto">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    {/* Colonne gauche - Profil */}
                    <div className="space-y-6">
                        {/* Carte de profil */}
                        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                            <div className="flex flex-col items-center text-center">
                                {/* Avatar */}
                                <div className="w-28 h-28 rounded-full bg-gradient-to-br from-[#F13544]/20 to-[#F13544]/10 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt={user.firstName} className="object-cover w-full h-full" />
                                    ) : (
                                        <span className="text-3xl font-bold text-[#F13544]">
                                            {user.firstName?.[0]}{user.lastName?.[0]}
                                        </span>
                                    )}
                                </div>

                                {/* Nom et rôle */}
                                <h2 className="mt-4 text-xl font-bold text-gray-900">
                                    {user.firstName} {user.lastName}
                                </h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${roleConfig.bg} ${roleConfig.text}`}>
                                        <Shield className="w-3 h-3" />
                                        {roleConfig.label}
                                    </span>
                                    {user.isActive ? (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600">
                                            <CheckCircle className="w-3 h-3" />
                                            Actif
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">
                                            <XCircle className="w-3 h-3" />
                                            Inactif
                                        </span>
                                    )}
                                </div>

                                {/* Bio */}
                                {user.bio && (
                                    <p className="mt-4 text-sm italic text-gray-600">"{user.bio}"</p>
                                )}

                                {/* Infos contact */}
                                <div className="w-full pt-6 mt-6 space-y-3 border-t border-gray-100">
                                    <div className="flex items-center gap-3 text-sm">
                                        <Mail className="w-4 h-4 text-gray-400" />
                                        <span className="text-gray-600">{user.email}</span>
                                        {user.isEmailVerified ? (
                                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                                        ) : (
                                            <button
                                                onClick={handleSendVerificationEmail}
                                                className="text-[10px] text-[#F13544] hover:underline"
                                            >
                                                Non vérifié
                                            </button>
                                        )}
                                    </div>
                                    {user.phone && (
                                        <div className="flex items-center gap-3 text-sm">
                                            <Phone className="w-4 h-4 text-gray-400" />
                                            <span className="text-gray-600">{user.phone}</span>
                                        </div>
                                    )}
                                    {user.location && (
                                        <div className="flex items-center gap-3 text-sm">
                                            <MapPin className="w-4 h-4 text-gray-400" />
                                            <span className="text-gray-600">{user.location}</span>
                                        </div>
                                    )}
                                    {user.website && (
                                        <div className="flex items-center gap-3 text-sm">
                                            <Globe className="w-4 h-4 text-gray-400" />
                                            <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-[#F13544] hover:underline">
                                                {user.website}
                                            </a>
                                        </div>
                                    )}
                                    {user.username && (
                                        <div className="flex items-center gap-3 text-sm">
                                            <AtSign className="w-4 h-4 text-gray-400" />
                                            <span className="text-gray-600">@{user.username}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Statistiques */}
                        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                            <h3 className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-900">
                                <TrendingUp className="h-4 w-4 text-[#F13544]" />
                                Statistiques
                            </h3>
                            <div className="grid grid-cols-2 gap-3">
                                <StatCard
                                    label="Inscrit le"
                                    value={new Date(user.createdAt).toLocaleDateString('fr-FR')}
                                    icon={<Calendar className="w-4 h-4" />}
                                    color="#3B82F6"
                                />
                                <StatCard
                                    label="Dernière connexion"
                                    value={user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('fr-FR') : 'Jamais'}
                                    icon={<Clock className="w-4 h-4" />}
                                    color="#F59E0B"
                                />
                            </div>
                        </div>

                        {/* Actions rapides */}
                        {(canEdit || canDelete) && !isEditingSelf && (
                            <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                <h3 className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-900">
                                    <Key className="h-4 w-4 text-[#F13544]" />
                                    Actions
                                </h3>
                                <div className="space-y-2">
                                    <button
                                        onClick={() => setShowResetPassword(true)}
                                        className="flex items-center justify-center w-full gap-2 px-4 py-2 text-sm transition-colors border rounded-lg border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100"
                                    >
                                        <Key className="h-3.5 w-3.5" />
                                        Réinitialiser le mot de passe
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Colonne droite - Détails et activités */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Informations détaillées */}
                        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                            <h3 className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-900">
                                <User className="h-4 w-4 text-[#F13544]" />
                                Informations détaillées
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">ID Utilisateur</label>
                                    <p className="mt-1 font-mono text-xs text-gray-600">{user._id}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Rôle</label>
                                    <p className="mt-1 text-sm text-gray-700">{roleConfig.label}</p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Statut du compte</label>
                                    <p className="flex items-center gap-1 mt-1 text-sm text-gray-700">
                                        {user.isActive ? (
                                            <>
                                                <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                Actif
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-3 h-3 text-red-500" />
                                                Inactif
                                            </>
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Email vérifié</label>
                                    <p className="flex items-center gap-1 mt-1 text-sm text-gray-700">
                                        {user.isEmailVerified ? (
                                            <>
                                                <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                Oui
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="w-3 h-3 text-red-500" />
                                                Non
                                            </>
                                        )}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Date d'inscription</label>
                                    <p className="mt-1 text-sm text-gray-700">
                                        {new Date(user.createdAt).toLocaleString('fr-FR')}
                                    </p>
                                </div>
                                <div>
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Dernière modification</label>
                                    <p className="mt-1 text-sm text-gray-700">
                                        {new Date(user.updatedAt).toLocaleString('fr-FR')}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Activités récentes */}
                        <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                            <h3 className="flex items-center gap-2 mb-4 text-sm font-semibold text-gray-900">
                                <Activity className="h-4 w-4 text-[#F13544]" />
                                Activités récentes
                            </h3>
                            <ActivityLogComponent logs={activities} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de confirmation de suppression */}
            {showDeleteConfirm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowDeleteConfirm(false)} />
                    <div className="relative w-full max-w-md bg-white shadow-2xl rounded-2xl">
                        <div className="w-full h-1 bg-red-500 rounded-t-2xl" />
                        <div className="p-6">
                            <div className="flex items-center justify-center mx-auto mb-4 h-14 w-14 rounded-2xl bg-red-500/10">
                                <Trash2 className="w-6 h-6 text-red-500" />
                            </div>
                            <div className="text-center">
                                <h3 className="mb-2 text-lg font-bold text-gray-900">Supprimer l'utilisateur</h3>
                                <p className="text-sm text-gray-500">
                                    Êtes-vous sûr de vouloir supprimer <span className="font-semibold">{user.firstName} {user.lastName}</span> ? Cette action est irréversible.
                                </p>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50"
                                >
                                    {isDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Supprimer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de réinitialisation du mot de passe */}
            {showResetPassword && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowResetPassword(false)} />
                    <div className="relative w-full max-w-md bg-white shadow-2xl rounded-2xl">
                        <div className="w-full h-1 bg-amber-500 rounded-t-2xl" />
                        <div className="p-6">
                            <div className="flex items-center justify-center mx-auto mb-4 h-14 w-14 rounded-2xl bg-amber-500/10">
                                <Key className="w-6 h-6 text-amber-500" />
                            </div>
                            <div className="text-center">
                                <h3 className="mb-2 text-lg font-bold text-gray-900">Réinitialiser le mot de passe</h3>
                                <p className="mb-4 text-sm text-gray-500">
                                    Nouveau mot de passe pour <span className="font-semibold">{user.firstName} {user.lastName}</span>
                                </p>
                            </div>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Nouveau mot de passe (min. 6 caractères)"
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#F13544] focus:outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute -translate-y-1/2 right-3 top-1/2"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4 text-gray-400" />
                                    ) : (
                                        <Eye className="w-4 h-4 text-gray-400" />
                                    )}
                                </button>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button
                                    onClick={() => {
                                        setShowResetPassword(false)
                                        setNewPassword('')
                                    }}
                                    className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleResetPassword}
                                    disabled={isResetting}
                                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 disabled:opacity-50"
                                >
                                    {isResetting && <Loader2 className="w-4 h-4 animate-spin" />}
                                    Réinitialiser
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

// Composant AtSign manquant
function AtSign(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="4" />
            <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8" />
        </svg>
    )
}

// Composant Unlock manquant
function Unlock(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
        </svg>
    )
}