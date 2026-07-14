// src/app/(admin)/admin/utilisateurs/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Plus, Edit, Trash2, Eye, Search, Filter, X, Loader2,
  RefreshCw, CheckCircle, XCircle, Star, Shield, User,
  Mail, Phone, Calendar, MapPin, Users, Activity,
  ChevronLeft, ChevronRight, MoreVertical, Ban, Check,
  Clock, Award, UserCheck, UserX, Lock, Unlock
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { usersService } from '@/services/users.service'
import type { User, UserFilters, UserStats } from '@/types/user.types'
import { Button } from '@/components/ui/button'

// ✅ IMPORTER LE COMPOSANT UserAvatar
import { UserAvatar } from '@/components/ui/UserAvatar'

// ─── TYPES ────────────────────────────────────────────────────────────────────
type DialogType = 'delete' | 'toggle-status' | 'update-role' | null

interface DialogState {
  type: DialogType
  userId: string | null
  userName: string
  newRole?: string
}

interface RoleDialogState {
  isOpen: boolean
  userId: string | null
  userName: string
  currentRole: string
}

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const ROLES = [
  { value: 'contributor', label: 'Contributeur', color: '#10B981', icon: User },
  { value: 'editor', label: 'Éditeur', color: '#3B82F6', icon: Edit },
  { value: 'admin', label: 'Admin', color: '#F59E0B', icon: Shield },
  { value: 'super_admin', label: 'Super Admin', color: '#EF4444', icon: Award },
]

const STATUSES = [
  { value: 'active', label: 'Actif', color: '#10B981', icon: CheckCircle },
  { value: 'inactive', label: 'Inactif', color: '#EF4444', icon: XCircle },
  { value: 'banned', label: 'Banni', color: '#DC2626', icon: Ban },
]

// ─── DIALOG DE CONFIRMATION ───────────────────────────────────────────────────
function ConfirmDialog({
  isOpen,
  type,
  userName,
  onConfirm,
  onCancel,
  isLoading,
}: {
  isOpen: boolean
  type: DialogType
  userName: string
  onConfirm: () => void
  onCancel: () => void
  isLoading: boolean
}) {
  if (!isOpen || !type) return null

  const config = {
    delete: {
      icon: <Trash2 className="w-6 h-6" />,
      iconBg: 'bg-red-500/10',
      iconColor: 'text-red-500',
      title: 'Supprimer l\'utilisateur',
      message: `Vous êtes sur le point de supprimer définitivement "${userName}". Cette action est irréversible.`,
      confirmLabel: 'Supprimer',
      confirmClass: 'bg-red-500 hover:bg-red-600 text-white',
    },
    'toggle-status': {
      icon: <Ban className="w-6 h-6" />,
      iconBg: 'bg-amber-500/10',
      iconColor: 'text-amber-500',
      title: 'Changer le statut',
      message: `Êtes-vous sûr de vouloir modifier le statut de "${userName}" ?`,
      confirmLabel: 'Confirmer',
      confirmClass: 'bg-amber-500 hover:bg-amber-600 text-white',
    },
    'update-role': {
      icon: <Shield className="w-6 h-6" />,
      iconBg: 'bg-blue-500/10',
      iconColor: 'text-blue-500',
      title: 'Changer le rôle',
      message: `Êtes-vous sûr de vouloir modifier le rôle de "${userName}" ?`,
      confirmLabel: 'Changer',
      confirmClass: 'bg-blue-500 hover:bg-blue-600 text-white',
    },
  }

  const cfg = config[type]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md">
        <div className="relative overflow-hidden bg-white border border-gray-100 shadow-2xl rounded-2xl">
          <div className={`h-1 w-full ${
            type === 'delete' ? 'bg-red-500' :
            type === 'toggle-status' ? 'bg-amber-500' : 'bg-blue-500'
          }`} />
          <div className="p-6">
            <div className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${cfg.iconBg}`}>
              <span className={cfg.iconColor}>{cfg.icon}</span>
            </div>
            <div className="text-center">
              <h3 className="mb-2 text-lg font-bold text-gray-900">{cfg.title}</h3>
              <p className="text-sm leading-relaxed text-gray-500">
                {cfg.message}
              </p>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={onCancel}
                disabled={isLoading}
                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={onConfirm}
                disabled={isLoading}
                className={`flex-1 flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 ${cfg.confirmClass}`}
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {cfg.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── DIALOG DE CHANGEMENT DE RÔLE ─────────────────────────────────────────────
function RoleDialog({
  isOpen,
  user,
  onConfirm,
  onCancel,
  isLoading,
}: {
  isOpen: boolean
  user: { id: string; name: string; currentRole: string } | null
  onConfirm: (role: string) => void
  onCancel: () => void
  isLoading: boolean
}) {
  const [selectedRole, setSelectedRole] = useState(user?.currentRole || 'user')

  useEffect(() => {
    if (user) {
      setSelectedRole(user.currentRole)
    }
  }, [user])

  if (!isOpen || !user) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative w-full max-w-md">
        <div className="relative overflow-hidden bg-white border border-gray-100 shadow-2xl rounded-2xl">
          <div className="w-full h-1 bg-blue-500" />
          <div className="p-6">
            <div className="flex items-center justify-center mx-auto mb-4 h-14 w-14 rounded-2xl bg-blue-500/10">
              <Shield className="w-6 h-6 text-blue-500" />
            </div>
            <div className="text-center">
              <h3 className="mb-2 text-lg font-bold text-gray-900">Changer le rôle</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-500">
                Modifier le rôle de <span className="font-semibold">{user.name}</span>
              </p>
            </div>
            
            <div className="mb-6 space-y-2">
              {ROLES.map((role) => {
                const RoleIcon = role.icon
                const isSelected = selectedRole === role.value
                const isDisabled = role.value === 'super_admin' && user.currentRole !== 'super_admin'
                
                return (
                  <button
                    key={role.value}
                    type="button"
                    onClick={() => !isDisabled && setSelectedRole(role.value)}
                    disabled={isDisabled}
                    className={`
                      w-full flex items-center gap-3 p-3 rounded-xl border transition-all
                      ${isSelected 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }
                      ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                    `}
                  >
                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-500/10' : 'bg-gray-100'}`}>
                      <RoleIcon className={`h-4 w-4 ${isSelected ? 'text-blue-500' : 'text-gray-500'}`} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className={`text-sm font-semibold ${isSelected ? 'text-blue-700' : 'text-gray-700'}`}>
                        {role.label}
                      </p>
                      <p className="text-xs text-gray-400">
                        {role.value === 'user' && 'Accès limité au site'}
                        {role.value === 'editor' && 'Peut créer et modifier du contenu'}
                        {role.value === 'admin' && 'Accès complet sauf super admin'}
                        {role.value === 'super_admin' && 'Accès total et gestion des admins'}
                      </p>
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-blue-500" />}
                  </button>
                )
              })}
            </div>

            <div className="flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={() => onConfirm(selectedRole)}
                disabled={isLoading || selectedRole === user.currentRole}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                Confirmer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── BADGE RÔLE ───────────────────────────────────────────────────────────────
function RoleBadge({ role }: { role: string }) {
  const roleConfig: Record<string, { label: string; color: string; bg: string }> = {
    user: { label: 'Utilisateur', color: 'text-emerald-600', bg: 'bg-emerald-50' },
    editor: { label: 'Éditeur', color: 'text-blue-600', bg: 'bg-blue-50' },
    admin: { label: 'Admin', color: 'text-amber-600', bg: 'bg-amber-50' },
    super_admin: { label: 'Super Admin', color: 'text-red-600', bg: 'bg-red-50' },
  }
  const config = roleConfig[role] || { label: role, color: 'text-gray-600', bg: 'bg-gray-50' }
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${config.bg} px-2.5 py-1 text-xs font-semibold ${config.color} border border-current/20`}>
      <Shield className="w-3 h-3" />
      {config.label}
    </span>
  )
}

// ─── BADGE STATUT ─────────────────────────────────────────────────────────────
function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; color: string; bg: string; icon: any }> = {
    active: { label: 'Actif', color: 'text-emerald-600', bg: 'bg-emerald-50', icon: CheckCircle },
    inactive: { label: 'Inactif', color: 'text-gray-600', bg: 'bg-gray-50', icon: XCircle },
    banned: { label: 'Banni', color: 'text-red-600', bg: 'bg-red-50', icon: Ban },
  }
  const config = statusConfig[status] || { label: status, color: 'text-gray-600', bg: 'bg-gray-50', icon: User }
  const Icon = config.icon
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full ${config.bg} px-2.5 py-1 text-xs font-semibold ${config.color} border border-current/20`}>
      <Icon className="w-3 h-3" />
      {config.label}
    </span>
  )
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ label, value, icon, color, trend }: {
  label: string
  value: string | number
  icon: React.ReactNode
  color: string
  trend?: { value: number; isPositive: boolean }
}) {
  return (
    <div className="relative p-5 overflow-hidden transition-shadow bg-white border border-gray-100 shadow-sm rounded-2xl hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium tracking-wider text-gray-400 uppercase">{label}</p>
          <p className="mt-1.5 text-2xl font-black" style={{ color }}>{value}</p>
          {trend && (
            <p className={`mt-0.5 text-xs flex items-center gap-1 ${trend.isPositive ? 'text-green-500' : 'text-red-500'}`}>
              {trend.isPositive ? '+' : '-'}{trend.value}% ce mois
            </p>
          )}
        </div>
        <div className="rounded-xl p-2.5" style={{ backgroundColor: `${color}18` }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <div className="absolute bottom-0 left-0 h-0.5 w-1/3 rounded-full" style={{ backgroundColor: color }} />
    </div>
  )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function AdminUtilisateursPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isActionLoading, setIsActionLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [dialog, setDialog] = useState<DialogState>({
    type: null, userId: null, userName: '',
  })
  const [roleDialog, setRoleDialog] = useState<RoleDialogState>({
    isOpen: false, userId: null, userName: '', currentRole: '',
  })
  const [pagination, setPagination] = useState({
    page: 1, limit: 10, total: 0, pages: 0,
  })

  const canEditRoles = ['admin', 'super_admin'].includes(currentUser?.role || '')
  const canDelete = ['super_admin'].includes(currentUser?.role || '')

  const loadUsers = useCallback(async () => {
    setIsLoading(true)
    try {
      const filters: UserFilters = { page: pagination.page, limit: pagination.limit }
      if (searchTerm) filters.search = searchTerm
      if (roleFilter !== 'all') filters.role = roleFilter
      if (statusFilter !== 'all') filters.isActive = statusFilter === 'active'

      const response = await usersService.getUsers(filters)
      setUsers(response.data)
      setPagination(response.pagination)
    } catch (error) {
      console.error('Error loading users:', error)
      toast.error('Erreur lors du chargement des utilisateurs')
    } finally {
      setIsLoading(false)
    }
  }, [pagination.page, pagination.limit, searchTerm, roleFilter, statusFilter])

  const loadStats = useCallback(async () => {
    try {
      const response = await usersService.getStats()
      setStats(response)
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }, [])

  useEffect(() => {
    loadUsers()
    loadStats()
  }, [loadUsers, loadStats])

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await Promise.all([loadUsers(), loadStats()])
    setTimeout(() => setIsRefreshing(false), 800)
    toast.success('Données actualisées')
  }

  const openDialog = (type: DialogType, user: User) => {
    setDialog({ type, userId: user._id, userName: `${user.firstName} ${user.lastName}` })
  }

  const closeDialog = () => {
    setDialog({ type: null, userId: null, userName: '' })
  }

  const openRoleDialog = (user: User) => {
    setRoleDialog({
      isOpen: true,
      userId: user._id,
      userName: `${user.firstName} ${user.lastName}`,
      currentRole: user.role,
    })
  }

  const closeRoleDialog = () => {
    setRoleDialog({
      isOpen: false, userId: null, userName: '', currentRole: '',
    })
  }

  const handleConfirm = async () => {
    if (!dialog.type || !dialog.userId) return
    setIsActionLoading(true)
    try {
      switch (dialog.type) {
        case 'delete':
          await usersService.deleteUser(dialog.userId)
          toast.success('Utilisateur supprimé')
          break
        case 'toggle-status':
          await usersService.toggleUserStatus(dialog.userId)
          toast.success('Statut modifié')
          break
        case 'update-role':
          // Handled by role dialog
          break
      }
      closeDialog()
      await Promise.all([loadUsers(), loadStats()])
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Une erreur est survenue')
    } finally {
      setIsActionLoading(false)
    }
  }

  const handleRoleChange = async (newRole: string) => {
    if (!roleDialog.userId) return
    setIsActionLoading(true)
    try {
      await usersService.updateUserRole(roleDialog.userId, newRole)
      toast.success('Rôle modifié avec succès')
      closeRoleDialog()
      await Promise.all([loadUsers(), loadStats()])
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Erreur lors du changement de rôle')
    } finally {
      setIsActionLoading(false)
    }
  }

  const handlePageChange = (p: number) => {
    if (p >= 1 && p <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: p }))
    }
  }

  const handleResetFilters = () => {
    setSearchTerm('')
    setRoleFilter('all')
    setStatusFilter('all')
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  return (
    <>
      <ConfirmDialog
        isOpen={dialog.type !== null}
        type={dialog.type}
        userName={dialog.userName}
        onConfirm={handleConfirm}
        onCancel={closeDialog}
        isLoading={isActionLoading}
      />

      <RoleDialog
        isOpen={roleDialog.isOpen}
        user={roleDialog.userId ? {
          id: roleDialog.userId,
          name: roleDialog.userName,
          currentRole: roleDialog.currentRole,
        } : null}
        onConfirm={handleRoleChange}
        onCancel={closeRoleDialog}
        isLoading={isActionLoading}
      />

      <div className="min-h-screen bg-[#F7F8FC] p-6 space-y-6">

        {/* HEADER */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-8 w-1 rounded-full bg-[#F13544]" />
              <h1 className="text-2xl font-black text-[#010B40] tracking-tight">
                Gestion des Utilisateurs
              </h1>
            </div>
            <p className="ml-3 text-sm text-gray-400">
              {pagination.total} utilisateur{pagination.total !== 1 ? 's' : ''} au total
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Actualiser
            </Button>
            {canEditRoles && (
              <Link href="/admin/utilisateurs/nouveau">
                <Button className="bg-[#F13544] hover:bg-[#F13544]/90 shadow-lg shadow-[#F13544]/25">
                  <Plus className="w-4 h-4 mr-2" />
                  Nouvel utilisateur
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* STATS */}
        {stats && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            <StatCard label="Total" value={stats.total} icon={<Users className="w-5 h-5" />} color="#010B40" />
            <StatCard label="Actifs" value={stats.active} icon={<UserCheck className="w-5 h-5" />} color="#10B981" />
            <StatCard label="Inactifs" value={stats.inactive} icon={<UserX className="w-5 h-5" />} color="#F59E0B" />
            <StatCard label="Bannis" value={stats.banned || 0} icon={<Ban className="w-5 h-5" />} color="#EF4444" />
            <StatCard label="Nouveaux" value={stats.lastWeek || 0} icon={<Calendar className="w-5 h-5" />} color="#8B5CF6" trend={{ value: 12, isPositive: true }} />
          </div>
        )}

        {/* FILTRES */}
        <div className="p-4 bg-white border border-gray-100 shadow-sm rounded-2xl">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un utilisateur..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
              />
              {searchTerm && (
                <button onClick={() => setSearchTerm('')} className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className={showFilters ? 'border-[#F13544] bg-[#F13544]/5 text-[#F13544]' : ''}
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtres
              {(roleFilter !== 'all' || statusFilter !== 'all') && (
                <span className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#F13544] text-[10px] font-bold text-white">
                  {[roleFilter !== 'all', statusFilter !== 'all'].filter(Boolean).length}
                </span>
              )}
            </Button>

            {(searchTerm || roleFilter !== 'all' || statusFilter !== 'all') && (
              <Button variant="ghost" onClick={handleResetFilters}>
                <X className="w-4 h-4 mr-2" />
                Réinitialiser
              </Button>
            )}
          </div>

          {showFilters && (
            <div className="flex flex-wrap gap-4 pt-4 mt-4 border-t border-gray-100">
              <div className="flex-1 min-w-[160px]">
                <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Rôle</label>
                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none">
                  <option value="all">Tous les rôles</option>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div className="flex-1 min-w-[160px]">
                <label className="block mb-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">Statut</label>
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none">
                  <option value="all">Tous</option>
                  {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* TABLEAU */}
        <div className="overflow-hidden bg-white border border-gray-100 shadow-sm rounded-2xl">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-2 border-[#F13544]/20" />
                <div className="absolute inset-0 rounded-full border-2 border-t-[#F13544] animate-spin" />
              </div>
              <p className="text-sm text-gray-400">Chargement des utilisateurs...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-4 py-20">
              <div className="flex items-center justify-center w-16 h-16 bg-gray-100 rounded-2xl">
                <Users className="w-8 h-8 text-gray-300" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-700">Aucun utilisateur trouvé</p>
                <p className="mt-1 text-sm text-gray-400">
                  {searchTerm ? 'Essayez de modifier votre recherche' : 'Commencez par créer votre premier utilisateur'}
                </p>
              </div>
              {canEditRoles && (
                <Link href="/admin/utilisateurs/nouveau">
                  <Button className="bg-[#F13544]/10 text-[#F13544] hover:bg-[#F13544]/20">
                    <Plus className="w-4 h-4 mr-2" />
                    Créer un utilisateur
                  </Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/70">
                    <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Utilisateur</th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Contact</th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Rôle</th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Statut</th>
                    <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Inscrit le</th>
                    <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map((user) => (
                    <tr key={user._id} className="transition-colors duration-150 group hover:bg-blue-50/30">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {/* ✅ UTILISER UserAvatar AU LIEU DE LA DIV MANUELLE */}
                          <UserAvatar 
                            user={user}
                            size="md"
                            showStatus={user.isActive}
                            status={user.isActive ? 'online' : 'offline'}
                            className="border-2 border-gray-100"
                          />
                          <div>
                            <p className="font-semibold text-[#010B40] text-sm">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-gray-400">@{user.username || user.email.split('@')[0]}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-xs text-gray-600">
                            <Mail className="w-3 h-3 text-gray-400" />
                            {user.email}
                          </div>
                          {user.phone && (
                            <div className="flex items-center gap-1 text-xs text-gray-600">
                              <Phone className="w-3 h-3 text-gray-400" />
                              {user.phone}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-4 py-4">
                        <StatusBadge status={user.isActive ? 'active' : 'inactive'} />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          {new Date(user.createdAt).toLocaleDateString('fr-FR')}
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-center gap-0.5">
                          <Link href={`/admin/utilisateurs/${user._id}`}>
                            <button className="flex items-center justify-center w-8 h-8 text-gray-400 transition-all rounded-lg hover:bg-blue-50 hover:text-blue-600" title="Voir détails">
                              <Eye className="w-4 h-4" />
                            </button>
                          </Link>

                          {canEditRoles && (
                            <>
                              <Link href={`/admin/utilisateurs/${user._id}/edit`}>
                                <button className="flex items-center justify-center w-8 h-8 text-gray-400 transition-all rounded-lg hover:bg-indigo-50 hover:text-indigo-600" title="Modifier">
                                  <Edit className="w-4 h-4" />
                                </button>
                              </Link>

                              <button
                                onClick={() => openRoleDialog(user)}
                                className="flex items-center justify-center w-8 h-8 text-gray-400 transition-all rounded-lg hover:bg-purple-50 hover:text-purple-600"
                                title="Changer le rôle"
                              >
                                <Shield className="w-4 h-4" />
                              </button>

                              <button
                                onClick={() => openDialog('toggle-status', user)}
                                className="flex items-center justify-center w-8 h-8 text-gray-400 transition-all rounded-lg hover:bg-amber-50 hover:text-amber-600"
                                title={user.isActive ? 'Désactiver' : 'Activer'}
                              >
                                {user.isActive ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                              </button>
                            </>
                          )}

                          {canDelete && currentUser?._id !== user._id && (
                            <button
                              onClick={() => openDialog('delete', user)}
                              className="flex items-center justify-center w-8 h-8 text-gray-300 transition-all rounded-lg hover:bg-red-50 hover:text-red-500"
                              title="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {pagination.pages > 1 && !isLoading && (
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-sm text-gray-400">
              Affichage <span className="font-semibold text-gray-700">
                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}
              </span> sur <span className="font-semibold text-gray-700">{pagination.total}</span> utilisateurs
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="flex items-center justify-center text-gray-500 transition-colors border border-gray-200 h-9 w-9 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                let p: number
                if (pagination.pages <= 5) p = i + 1
                else if (pagination.page <= 3) p = i + 1
                else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i
                else p = pagination.page - 2 + i
                const isActive = pagination.page === p
                return (
                  <button
                    key={p}
                    onClick={() => handlePageChange(p)}
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-[#F13544] text-white shadow-lg shadow-[#F13544]/30'
                        : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {p}
                  </button>
                )
              })}

              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="flex items-center justify-center text-gray-500 transition-colors border border-gray-200 h-9 w-9 rounded-xl hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}