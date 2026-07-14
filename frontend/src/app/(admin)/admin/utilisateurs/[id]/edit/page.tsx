// src/app/(admin)/admin/utilisateurs/[id]/edit/page.tsx
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, Save, User, Mail, Phone, Calendar, Shield,
    Loader2, CheckCircle, XCircle, Lock, Unlock, AlertTriangle,
    Upload, Trash2, Eye, EyeOff, Briefcase, MapPin, Globe,
    Camera, AtSign, Sparkles
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'
import { usersService } from '@/services/users.service'
import { Button } from '@/components/ui/button'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface UserFormData {
    firstName: string
    lastName: string
    email: string
    username: string
    phone: string
    role: 'contributor' | 'editor' | 'admin' | 'super_admin'
    isActive: boolean
    isEmailVerified: boolean
    bio: string
    location: string
    website: string
    title: string
    department: string
    company: string
    avatar: string
}

const ROLES = [
    { value: 'contributor', label: 'Contributeur', description: 'Accès limité en lecture', color: '#6B7280' },
    { value: 'editor', label: 'Éditeur', description: 'Peut créer et modifier du contenu', color: '#3B82F6' },
    { value: 'admin', label: 'Administrateur', description: 'Accès complet sauf super admin', color: '#8B5CF6' },
    { value: 'super_admin', label: 'Super Admin', description: 'Accès total et gestion des admins', color: '#EF4444' },
]

// ─── COMPOSANT D'UPLOAD D'AVATAR CORRIGÉ ──────────────────────────────────────
function AvatarUpload({ avatar, onChange, isLoading, userId }: {
    avatar: string
    onChange: (url: string) => void
    isLoading: boolean
    userId: string
}) {
    const [isUploading, setIsUploading] = useState(false)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            toast.error('Le fichier doit être une image')
            return
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error('L\'image ne doit pas dépasser 5MB')
            return
        }

        const reader = new FileReader()
        reader.onloadend = () => {
            setPreviewUrl(reader.result as string)
        }
        reader.readAsDataURL(file)

        handleUpload(file)
    }

    // ✅ Upload avec le service
    const handleUpload = async (file: File) => {
        setIsUploading(true)
        try {
            const formData = new FormData()
            formData.append('avatar', file)

            const result = await usersService.uploadAvatar(userId, formData)
            
            if (result) {
                const avatarUrl = result.avatarUrl || result.url || result.user?.avatar?.url
                if (avatarUrl) {
                    onChange(avatarUrl)
                    toast.success('Avatar mis à jour avec succès')
                    setPreviewUrl(null)
                } else {
                    throw new Error('URL de l\'avatar non reçue')
                }
            }
        } catch (error: any) {
            console.error('Upload error:', error)
            toast.error(error?.response?.data?.message || error.message || 'Erreur lors du téléchargement')
            setPreviewUrl(null)
        } finally {
            setIsUploading(false)
        }
    }

    // ✅ Suppression avec le service
    const handleRemove = async () => {
        if (!avatar) return

        setIsUploading(true)
        try {
            await usersService.deleteAvatar(userId)
            onChange('')
            toast.success('Avatar supprimé avec succès')
        } catch (error: any) {
            console.error('Delete error:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la suppression')
        } finally {
            setIsUploading(false)
        }
    }

    const displayAvatar = previewUrl || avatar || ''

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative group">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F13544]/20 to-[#F13544]/10 flex items-center justify-center overflow-hidden border-2 border-[#F13544]/30">
                    {displayAvatar ? (
                        <img 
                            src={displayAvatar} 
                            alt="Avatar" 
                            className="object-cover w-full h-full"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none'
                            }}
                        />
                    ) : (
                        <User className="w-10 h-10 text-[#F13544]/40" />
                    )}
                </div>
                
                <div className="absolute inset-0 flex items-center justify-center transition-opacity rounded-full opacity-0 bg-black/40 group-hover:opacity-100">
                    <Camera className="w-6 h-6 text-white" />
                </div>

                <div className="absolute flex gap-1 -bottom-2 -right-2">
                    <label className="cursor-pointer">
                        <div className="w-8 h-8 rounded-full bg-[#0F1629] border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
                            {isUploading ? (
                                <Loader2 className="w-3.5 h-3.5 text-white animate-spin" />
                            ) : (
                                <Upload className="w-3.5 h-3.5 text-white/60" />
                            )}
                        </div>
                        <input 
                            ref={fileInputRef}
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileSelect} 
                            className="hidden" 
                            disabled={isUploading || isLoading} 
                        />
                    </label>
                    {avatar && (
                        <button
                            type="button"
                            onClick={handleRemove}
                            disabled={isUploading}
                            className="flex items-center justify-center w-8 h-8 transition-colors border rounded-full bg-red-500/20 border-red-500/30 hover:bg-red-500/30 disabled:opacity-50"
                        >
                            <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                    )}
                </div>
            </div>
            
            <div className="text-center">
                <p className="text-[10px] text-gray-400">PNG, JPG, WEBP jusqu'à 5MB</p>
                <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-[#F13544] hover:underline mt-1"
                    disabled={isUploading}
                >
                    Changer la photo
                </button>
            </div>
        </div>
    )
}

// ─── COMPOSANT DE STATUT ──────────────────────────────────────────────────────
function StatusToggle({ isActive, onChange, disabled }: {
    isActive: boolean
    onChange: () => void
    disabled?: boolean
}) {
    return (
        <button
            type="button"
            onClick={onChange}
            disabled={disabled}
            className={`relative w-12 h-6 rounded-full transition-all duration-200 ${
                isActive ? 'bg-emerald-500' : 'bg-gray-400'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        >
            <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                isActive ? 'translate-x-6' : 'translate-x-0.5'
            }`} />
        </button>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function EditUtilisateurPage() {
    const router = useRouter()
    const params = useParams()
    const userId = params.id as string
    const { user: currentUser } = useAuth()
    const { isConnected, sendNotification } = useSocket()

    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [formData, setFormData] = useState<UserFormData>({
        firstName: '',
        lastName: '',
        email: '',
        username: '',
        phone: '',
        role: 'contributor',
        isActive: true,
        isEmailVerified: false,
        bio: '',
        location: '',
        website: '',
        title: '',
        department: '',
        company: '',
        avatar: '',
    })
    const [errors, setErrors] = useState<Partial<Record<keyof UserFormData, string>>>({})

    const canEditRole = ['admin', 'super_admin'].includes(currentUser?.role || '')
    const canEditStatus = ['admin', 'super_admin'].includes(currentUser?.role || '')
    const isSuperAdmin = currentUser?.role === 'super_admin'
    const isEditingSelf = currentUser?._id === userId

    // Charger l'utilisateur
    const loadUser = useCallback(async () => {
        setIsLoading(true)
        try {
            const user = await usersService.getUserById(userId)
            
            // ✅ Gérer l'avatar correctement (string ou objet)
            let avatarUrl = ''
            if (typeof user.avatar === 'string') {
                avatarUrl = user.avatar
            } else if (user.avatar && typeof user.avatar === 'object') {
                avatarUrl = user.avatar.url || ''
            }

            setFormData({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                username: user.username || '',
                phone: user.phone || '',
                role: user.role || 'contributor',
                isActive: user.isActive ?? true,
                isEmailVerified: user.isEmailVerified ?? false,
                bio: user.bio || '',
                location: user.location || user.city || '',
                website: user.website || '',
                title: user.title || '',
                department: user.department || '',
                company: user.company || '',
                avatar: avatarUrl,
            })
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

    // Écouter les événements WebSocket
    useEffect(() => {
        if (!isConnected) return

        const handleUserUpdate = (event: CustomEvent) => {
            const data = event.detail
            if (data.userId === userId) {
                toast.info(`🔄 ${data.message || 'Mise à jour en temps réel'}`)
                loadUser()
            }
        }

        window.addEventListener('user-updated', handleUserUpdate as EventListener)
        return () => {
            window.removeEventListener('user-updated', handleUserUpdate as EventListener)
        }
    }, [isConnected, userId, loadUser])

    const validateForm = (): boolean => {
        const newErrors: Partial<Record<keyof UserFormData, string>> = {}

        if (!formData.firstName.trim()) {
            newErrors.firstName = 'Le prénom est requis'
        }
        if (!formData.lastName.trim()) {
            newErrors.lastName = 'Le nom est requis'
        }
        if (!formData.email.trim()) {
            newErrors.email = 'L\'email est requis'
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Email invalide'
        }
        if (formData.phone && !/^[0-9+\s-]{8,}$/.test(formData.phone)) {
            newErrors.phone = 'Numéro de téléphone invalide'
        }
        if (formData.website && !/^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)$/.test(formData.website)) {
            newErrors.website = 'URL invalide'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) {
            toast.error('Veuillez corriger les erreurs')
            return
        }

        setIsSaving(true)
        try {
            const updateData: Partial<UserFormData> = { ...formData }

            // Restrictions de sécurité
            if (!isSuperAdmin) {
                delete updateData.role
            }

            if (isEditingSelf && updateData.isActive === false) {
                toast.error('Vous ne pouvez pas désactiver votre propre compte')
                delete updateData.isActive
            }

            await usersService.updateUser(userId, updateData)
            
            // Envoyer notification WebSocket
            if (isConnected) {
                sendNotification({
                    to: currentUser?._id || '',
                    title: 'Utilisateur mis à jour',
                    body: `${formData.firstName} ${formData.lastName} a été modifié`,
                    type: 'admin',
                    priority: 'normal'
                })
            }
            
            toast.success('Utilisateur mis à jour avec succès')
            router.push('/admin/utilisateurs')
        } catch (error: any) {
            console.error('Error updating user:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la mise à jour')
        } finally {
            setIsSaving(false)
        }
    }

    const handleChange = (field: keyof UserFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }))
        }
    }

    const generateUsername = () => {
        if (formData.firstName && formData.lastName) {
            const username = `${formData.firstName.toLowerCase()}.${formData.lastName.toLowerCase()}`
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9.]/g, '')
            handleChange('username', username)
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

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 shadow-sm">
                <div className="max-w-5xl px-6 py-4 mx-auto">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/utilisateurs">
                                <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-100">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Retour
                                </Button>
                            </Link>
                            <div>
                                <div className="flex items-center gap-2">
                                    <h1 className="text-xl font-bold text-[#010B40]">Modifier l'utilisateur</h1>
                                    {isConnected && (
                                        <span className="flex items-center gap-1.5 text-emerald-500">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            Live
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-gray-400">{formData.email}</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Link href="/admin/utilisateurs">
                                <Button variant="outline" className="border-gray-200">Annuler</Button>
                            </Link>
                            <Button
                                onClick={handleSubmit}
                                disabled={isSaving}
                                className="bg-[#F13544] hover:bg-[#F13544]/90 shadow-lg shadow-[#F13544]/25"
                            >
                                {isSaving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Enregistrement...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4 mr-2" />
                                        Enregistrer
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulaire */}
            <div className="max-w-5xl px-6 py-8 mx-auto">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Colonne gauche */}
                        <div className="space-y-6">
                            {/* Avatar */}
                            <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                <h3 className="mb-4 text-sm font-semibold text-gray-900">Photo de profil</h3>
                                <AvatarUpload
                                    avatar={formData.avatar}
                                    onChange={(url) => handleChange('avatar', url)}
                                    isLoading={isSaving}
                                    userId={userId}
                                />
                            </div>

                            {/* Statut */}
                            <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                <h3 className="mb-4 text-sm font-semibold text-gray-900">Statut du compte</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Compte actif</p>
                                            <p className="text-xs text-gray-400">L'utilisateur peut se connecter</p>
                                        </div>
                                        <StatusToggle
                                            isActive={formData.isActive}
                                            onChange={() => handleChange('isActive', !formData.isActive)}
                                            disabled={!canEditStatus || isEditingSelf}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50">
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Email vérifié</p>
                                            <p className="text-xs text-gray-400">Confirmation de l'adresse email</p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {formData.isEmailVerified ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                                                    <CheckCircle className="h-3.5 w-3.5" /> Vérifié
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-600">
                                                    <XCircle className="h-3.5 w-3.5" /> Non vérifié
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Rôle */}
                            {canEditRole && (
                                <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                    <h3 className="mb-4 text-sm font-semibold text-gray-900">Rôle et permissions</h3>
                                    <div className="space-y-2">
                                        {ROLES.map((role) => {
                                            const isSelected = formData.role === role.value
                                            const isDisabled = role.value === 'super_admin' && !isSuperAdmin
                                            const canSelect = isSuperAdmin || (role.value !== 'super_admin')

                                            return (
                                                <button
                                                    key={role.value}
                                                    type="button"
                                                    onClick={() => canSelect && handleChange('role', role.value)}
                                                    disabled={!canSelect}
                                                    className={`
                                                        w-full flex items-center gap-3 p-3 rounded-xl border transition-all
                                                        ${isSelected
                                                            ? 'border-[#F13544] bg-[#F13544]/5'
                                                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                        }
                                                        ${!canSelect ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                                    `}
                                                >
                                                    <div className={`p-2 rounded-lg ${isSelected ? 'bg-[#F13544]/10' : 'bg-gray-100'}`}>
                                                        <Shield className={`h-4 w-4 ${isSelected ? 'text-[#F13544]' : 'text-gray-500'}`} />
                                                    </div>
                                                    <div className="flex-1 text-left">
                                                        <p className={`text-sm font-semibold ${isSelected ? 'text-[#F13544]' : 'text-gray-700'}`}>
                                                            {role.label}
                                                        </p>
                                                        <p className="text-xs text-gray-400">{role.description}</p>
                                                    </div>
                                                    {isSelected && <CheckCircle className="h-4 w-4 text-[#F13544]" />}
                                                </button>
                                            )
                                        })}
                                    </div>
                                    {!isSuperAdmin && (
                                        <p className="mt-3 text-[10px] text-amber-600 flex items-center gap-1">
                                            <AlertTriangle className="w-3 h-3" />
                                            Seul un Super Admin peut modifier les rôles
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Colonne droite */}
                        <div className="space-y-6 lg:col-span-2">
                            {/* Informations personnelles */}
                            <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F13544]/10">
                                        <User className="h-5 w-5 text-[#F13544]" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Informations personnelles</h2>
                                        <p className="text-sm text-gray-400">Modifier les informations de l'utilisateur</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Prénom <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.firstName}
                                            onChange={(e) => handleChange('firstName', e.target.value)}
                                            className={`w-full px-4 py-2.5 rounded-xl border ${
                                                errors.firstName ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                        />
                                        {errors.firstName && (
                                            <p className="mt-1 text-xs text-red-500">{errors.firstName}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Nom <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.lastName}
                                            onChange={(e) => handleChange('lastName', e.target.value)}
                                            className={`w-full px-4 py-2.5 rounded-xl border ${
                                                errors.lastName ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                        />
                                        {errors.lastName && (
                                            <p className="mt-1 text-xs text-red-500">{errors.lastName}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">
                                            Nom d'utilisateur
                                        </label>
                                        <button
                                            type="button"
                                            onClick={generateUsername}
                                            className="text-[10px] text-[#F13544] hover:underline flex items-center gap-1"
                                        >
                                            <Sparkles className="w-3 h-3" />
                                            Générer
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <AtSign className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                        <input
                                            type="text"
                                            value={formData.username}
                                            onChange={(e) => handleChange('username', e.target.value)}
                                            placeholder="username"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 mt-4">
                                    <div>
                                        <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Titre / Poste
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={(e) => handleChange('title', e.target.value)}
                                            placeholder="Développeur Full Stack"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Département
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.department}
                                            onChange={(e) => handleChange('department', e.target.value)}
                                            placeholder="Informatique"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Entreprise
                                    </label>
                                    <div className="relative">
                                        <Briefcase className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                        <input
                                            type="text"
                                            value={formData.company}
                                            onChange={(e) => handleChange('company', e.target.value)}
                                            placeholder="Nom de l'entreprise"
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Bio
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={formData.bio}
                                        onChange={(e) => handleChange('bio', e.target.value)}
                                        placeholder="Description / Biographie"
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all resize-none"
                                    />
                                    <p className="mt-1 text-xs text-gray-400">
                                        {formData.bio.length}/500 caractères
                                    </p>
                                </div>
                            </div>

                            {/* Contact */}
                            <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-500/10">
                                        <Mail className="w-5 h-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Contact</h2>
                                        <p className="text-sm text-gray-400">Coordonnées de l'utilisateur</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Email <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => handleChange('email', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                        />
                                    </div>
                                    {errors.email && (
                                        <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                                    )}
                                </div>

                                <div className="mt-4">
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Téléphone
                                    </label>
                                    <div className="relative">
                                        <Phone className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => handleChange('phone', e.target.value)}
                                            placeholder="+261 XX XXX XXXX"
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                        />
                                    </div>
                                    {errors.phone && (
                                        <p className="mt-1 text-xs text-red-500">{errors.phone}</p>
                                    )}
                                </div>
                            </div>

                            {/* Localisation et web */}
                            <div className="p-6 bg-white border border-gray-100 shadow-sm rounded-2xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-purple-500/10">
                                        <Globe className="w-5 h-5 text-purple-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Localisation & Web</h2>
                                        <p className="text-sm text-gray-400">Informations additionnelles</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Localisation
                                        </label>
                                        <div className="relative">
                                            <MapPin className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                            <input
                                                type="text"
                                                value={formData.location}
                                                onChange={(e) => handleChange('location', e.target.value)}
                                                placeholder="Ville, Pays"
                                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Site web
                                        </label>
                                        <div className="relative">
                                            <Globe className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
                                            <input
                                                type="url"
                                                value={formData.website}
                                                onChange={(e) => handleChange('website', e.target.value)}
                                                placeholder="https://..."
                                                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                    errors.website ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                                } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                            />
                                        </div>
                                        {errors.website && (
                                            <p className="mt-1 text-xs text-red-500">{errors.website}</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {isEditingSelf && (
                                <div className="p-4 border bg-amber-50 border-amber-200 rounded-2xl">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="text-sm font-semibold text-amber-800">Attention</p>
                                            <p className="mt-1 text-xs text-amber-700">
                                                Vous êtes en train de modifier votre propre compte.
                                                Certaines modifications ne sont pas autorisées pour éviter de vous bloquer vous-même.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}