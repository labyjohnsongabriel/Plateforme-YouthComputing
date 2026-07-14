// src/app/(admin)/admin/utilisateurs/nouveau/page.tsx
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, Save, User, Mail, Phone, Calendar, Shield,
    Loader2, CheckCircle, XCircle, Lock, AlertTriangle,
    Upload, Trash2, Eye, EyeOff, Briefcase, MapPin, Globe,
    Key, UserPlus, Sparkles, Send, Award, AtSign, Copy,
    Camera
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
    password: string
    confirmPassword: string
    role: 'contributor' | 'editor' | 'admin' | 'super_admin'
    isActive: boolean
    isEmailVerified: boolean
    bio: string
    location: string
    website: string
    avatar: string
    sendWelcomeEmail: boolean
}

const ROLES = [
    { value: 'contributor', label: 'Contributeur', description: 'Accès limité au site', color: '#10B981', icon: User },
    { value: 'editor', label: 'Éditeur', description: 'Peut créer et modifier du contenu', color: '#3B82F6', icon: Shield },
    { value: 'admin', label: 'Administrateur', description: 'Accès complet sauf super admin', color: '#F59E0B', icon: Shield },
    { value: 'super_admin', label: 'Super Admin', description: 'Accès total et gestion des admins', color: '#EF4444', icon: Award },
]

// ─── COMPOSANT D'UPLOAD D'AVATAR CORRIGÉ ──────────────────────────────────────
function AvatarUpload({ avatar, onChange, isLoading }: {
    avatar: string
    onChange: (url: string) => void
    isLoading: boolean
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

            const result = await usersService.uploadMyAvatar(formData)
            
            if (result) {
                const avatarUrl = result.avatarUrl || result.url
                if (avatarUrl) {
                    onChange(avatarUrl)
                    toast.success('Avatar téléchargé avec succès')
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

    const handleRemove = () => {
        onChange('')
        toast.success('Avatar supprimé')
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
                            className="w-full h-full object-cover"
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
                            className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/30 flex items-center justify-center hover:bg-red-500/30 transition-colors disabled:opacity-50"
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
function StatusToggle({ isActive, onChange, label, description }: {
    isActive: boolean
    onChange: () => void
    label: string
    description: string
}) {
    return (
        <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100/50 transition-colors">
            <div>
                <p className="text-sm font-medium text-gray-700">{label}</p>
                <p className="text-xs text-gray-400">{description}</p>
            </div>
            <button
                type="button"
                onClick={onChange}
                className={`relative w-12 h-6 rounded-full transition-all duration-200 ${
                    isActive ? 'bg-emerald-500' : 'bg-gray-400'
                }`}
            >
                <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    isActive ? 'translate-x-6' : 'translate-x-0.5'
                }`} />
            </button>
        </div>
    )
}

// ─── COMPOSANT DE CHAMP AVEC LABEL ──────────────────────────────────────────
function FormField({ 
    label, 
    required, 
    error, 
    icon: Icon, 
    children 
}: { 
    label: string
    required?: boolean
    error?: string
    icon?: React.ElementType
    children: React.ReactNode
}) {
    return (
        <div>
            <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <div className="relative">
                {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />}
                {children}
            </div>
            {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
        </div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function NouvelUtilisateurPage() {
    const router = useRouter()
    const { user: currentUser } = useAuth()
    const { isConnected, sendNotification } = useSocket()
    
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    
    const [formData, setFormData] = useState<UserFormData>({
        firstName: '',
        lastName: '',
        email: '',
        username: '',
        phone: '',
        password: '',
        confirmPassword: '',
        role: 'contributor',
        isActive: true,
        isEmailVerified: false,
        bio: '',
        location: '',
        website: '',
        avatar: '',
        sendWelcomeEmail: true,
    })
    
    const [errors, setErrors] = useState<Partial<Record<keyof UserFormData, string>>>({})

    const isSuperAdmin = currentUser?.role === 'super_admin'
    const canCreateAdmin = isSuperAdmin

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
        if (!formData.password) {
            newErrors.password = 'Le mot de passe est requis'
        } else if (formData.password.length < 6) {
            newErrors.password = 'Le mot de passe doit contenir au moins 6 caractères'
        }
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Les mots de passe ne correspondent pas'
        }
        if (formData.phone && !/^[0-9+\s-]{8,}$/.test(formData.phone)) {
            newErrors.phone = 'Numéro de téléphone invalide'
        }
        if (formData.website && !/^https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&\/=]*)$/.test(formData.website)) {
            newErrors.website = 'URL invalide'
        }
        if (!formData.username.trim()) {
            newErrors.username = 'Le nom d\'utilisateur est requis'
        } else if (formData.username.length < 3) {
            newErrors.username = 'Le nom d\'utilisateur doit contenir au moins 3 caractères'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const generateUsername = () => {
        if (formData.firstName && formData.lastName) {
            const username = `${formData.firstName.toLowerCase()}.${formData.lastName.toLowerCase()}`
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9.]/g, '')
            setFormData(prev => ({ ...prev, username }))
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        if (!validateForm()) {
            toast.error('Veuillez corriger les erreurs')
            return
        }

        setIsLoading(true)
        try {
            const { confirmPassword, sendWelcomeEmail, ...submitData } = formData
            
            // Seul super_admin peut créer des admins
            if (!canCreateAdmin && (submitData.role === 'admin' || submitData.role === 'super_admin')) {
                toast.error('Vous n\'avez pas les permissions pour créer ce rôle')
                setIsLoading(false)
                return
            }

            const response = await usersService.createUser({
                ...submitData,
                sendWelcomeEmail,
            })
            
            toast.success('Utilisateur créé avec succès')
            
            // Envoyer notification WebSocket
            if (isConnected) {
                sendNotification({
                    to: currentUser?._id || '',
                    title: 'Nouvel utilisateur créé',
                    body: `${formData.firstName} ${formData.lastName} a été créé`,
                    type: 'admin',
                    priority: 'high'
                })
            }
            
            if (sendWelcomeEmail) {
                toast.success('Email de bienvenue envoyé')
            }
            
            router.push('/admin/utilisateurs')
        } catch (error: any) {
            console.error('Error creating user:', error)
            const message = error?.response?.data?.message || 'Erreur lors de la création'
            if (message.includes('duplicate') || message.includes('already exists')) {
                toast.error('Cet email est déjà utilisé')
            } else {
                toast.error(message)
            }
        } finally {
            setIsLoading(false)
        }
    }

    const handleChange = (field: keyof UserFormData, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: undefined }))
        }
        
        // Générer automatiquement le username
        if (field === 'firstName' || field === 'lastName') {
            if (formData.firstName && formData.lastName) {
                const username = `${formData.firstName.toLowerCase()}.${formData.lastName.toLowerCase()}`
                    .normalize('NFD')
                    .replace(/[\u0300-\u036f]/g, '')
                    .replace(/[^a-z0-9.]/g, '')
                setFormData(prev => ({ ...prev, username }))
            }
        }
    }

    const getPasswordStrength = () => {
        const pwd = formData.password
        if (!pwd) return { score: 0, label: 'Très faible', color: 'bg-red-500' }
        
        let score = 0
        if (pwd.length >= 8) score++
        if (pwd.match(/[a-z]/) && pwd.match(/[A-Z]/)) score++
        if (pwd.match(/[0-9]/)) score++
        if (pwd.match(/[^a-zA-Z0-9]/)) score++
        
        const strengths = [
            { score: 0, label: 'Très faible', color: 'bg-red-500' },
            { score: 1, label: 'Faible', color: 'bg-orange-500' },
            { score: 2, label: 'Moyen', color: 'bg-yellow-500' },
            { score: 3, label: 'Fort', color: 'bg-green-500' },
            { score: 4, label: 'Très fort', color: 'bg-emerald-500' },
        ]
        
        return strengths[score] || strengths[0]
    }

    const passwordStrength = getPasswordStrength()

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            {/* Header */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
                <div className="max-w-5xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/utilisateurs">
                                <Button variant="ghost" size="sm" className="text-gray-600 hover:bg-gray-100">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Retour
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-[#010B40]">Nouvel utilisateur</h1>
                                <p className="text-xs text-gray-400 flex items-center gap-2">
                                    Créer un compte utilisateur
                                    {isConnected && (
                                        <span className="flex items-center gap-1.5 text-emerald-500">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                            Live
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Link href="/admin/utilisateurs">
                                <Button variant="outline" className="border-gray-200">Annuler</Button>
                            </Link>
                            <Button 
                                onClick={handleSubmit}
                                disabled={isLoading}
                                className="bg-[#F13544] hover:bg-[#F13544]/90 shadow-lg shadow-[#F13544]/25"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Création...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus className="mr-2 h-4 w-4" />
                                        Créer l'utilisateur
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulaire */}
            <div className="max-w-5xl mx-auto px-6 py-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Colonne gauche - Avatar et options */}
                        <div className="space-y-6">
                            {/* Avatar */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h3 className="text-sm font-semibold text-gray-900 mb-4">Photo de profil</h3>
                                <AvatarUpload 
                                    avatar={formData.avatar}
                                    onChange={(url) => handleChange('avatar', url)}
                                    isLoading={isLoading}
                                />
                            </div>

                            {/* Statut du compte */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h3 className="text-sm font-semibold text-gray-900 mb-4">Statut du compte</h3>
                                <div className="space-y-3">
                                    <StatusToggle 
                                        isActive={formData.isActive}
                                        onChange={() => handleChange('isActive', !formData.isActive)}
                                        label="Compte actif"
                                        description="L'utilisateur peut se connecter immédiatement"
                                    />
                                    <StatusToggle 
                                        isActive={formData.isEmailVerified}
                                        onChange={() => handleChange('isEmailVerified', !formData.isEmailVerified)}
                                        label="Email vérifié"
                                        description="Marquer l'email comme vérifié"
                                    />
                                    <StatusToggle 
                                        isActive={formData.sendWelcomeEmail}
                                        onChange={() => handleChange('sendWelcomeEmail', !formData.sendWelcomeEmail)}
                                        label="Email de bienvenue"
                                        description="Envoyer un email avec les identifiants"
                                    />
                                </div>
                            </div>

                            {/* Rôle */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <h3 className="text-sm font-semibold text-gray-900 mb-4">Rôle et permissions</h3>
                                <div className="space-y-2">
                                    {ROLES.map((role) => {
                                        const Icon = role.icon
                                        const isSelected = formData.role === role.value
                                        const isDisabled = !canCreateAdmin && (role.value === 'admin' || role.value === 'super_admin')
                                        
                                        return (
                                            <button
                                                key={role.value}
                                                type="button"
                                                onClick={() => !isDisabled && handleChange('role', role.value)}
                                                disabled={isDisabled}
                                                className={`
                                                    w-full flex items-center gap-3 p-3 rounded-xl border transition-all
                                                    ${isSelected 
                                                        ? 'border-[#F13544] bg-[#F13544]/5' 
                                                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                                                    }
                                                    ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                                                `}
                                            >
                                                <div className={`p-2 rounded-lg ${isSelected ? 'bg-[#F13544]/10' : 'bg-gray-100'}`}>
                                                    <Icon className={`h-4 w-4 ${isSelected ? 'text-[#F13544]' : 'text-gray-500'}`} />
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
                                {!canCreateAdmin && (
                                    <p className="mt-3 text-[10px] text-amber-600 flex items-center gap-1">
                                        <AlertTriangle className="h-3 w-3" />
                                        Seul un Super Admin peut créer des administrateurs
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Colonne droite - Informations */}
                        <div className="lg:col-span-2 space-y-6">
                            {/* Informations personnelles */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F13544]/10">
                                        <User className="h-5 w-5 text-[#F13544]" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Informations personnelles</h2>
                                        <p className="text-sm text-gray-400">Identité de l'utilisateur</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField 
                                        label="Prénom" 
                                        required 
                                        error={errors.firstName}
                                        icon={User}
                                    >
                                        <input
                                            type="text"
                                            value={formData.firstName}
                                            onChange={(e) => handleChange('firstName', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.firstName ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                            placeholder="Jean"
                                        />
                                    </FormField>
                                    <FormField 
                                        label="Nom" 
                                        required 
                                        error={errors.lastName}
                                        icon={User}
                                    >
                                        <input
                                            type="text"
                                            value={formData.lastName}
                                            onChange={(e) => handleChange('lastName', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.lastName ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                            placeholder="Dupont"
                                        />
                                    </FormField>
                                </div>

                                <div className="mt-4">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                            Nom d'utilisateur <span className="text-red-500">*</span>
                                        </label>
                                        <button
                                            type="button"
                                            onClick={generateUsername}
                                            className="text-[10px] text-[#F13544] hover:underline flex items-center gap-1"
                                        >
                                            <Sparkles className="h-3 w-3" />
                                            Générer
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            value={formData.username}
                                            onChange={(e) => handleChange('username', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.username ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                            placeholder="jean.dupont"
                                        />
                                    </div>
                                    {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username}</p>}
                                </div>

                                <div className="mt-4">
                                    <FormField label="Bio">
                                        <textarea
                                            rows={3}
                                            value={formData.bio}
                                            onChange={(e) => handleChange('bio', e.target.value)}
                                            placeholder="Description / Biographie"
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all resize-none"
                                        />
                                    </FormField>
                                    <p className="mt-1 text-xs text-gray-400">{formData.bio.length}/500 caractères</p>
                                </div>
                            </div>

                            {/* Contact */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
                                        <Mail className="h-5 w-5 text-blue-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Contact</h2>
                                        <p className="text-sm text-gray-400">Coordonnées de l'utilisateur</p>
                                    </div>
                                </div>

                                <FormField 
                                    label="Email" 
                                    required 
                                    error={errors.email}
                                    icon={Mail}
                                >
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => handleChange('email', e.target.value)}
                                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                            errors.email ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                        } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                        placeholder="jean.dupont@email.com"
                                    />
                                </FormField>

                                <div className="mt-4">
                                    <FormField label="Téléphone" error={errors.phone} icon={Phone}>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => handleChange('phone', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                            placeholder="+261 32 XX XXX XX"
                                        />
                                    </FormField>
                                </div>
                            </div>

                            {/* Sécurité - Mot de passe */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10">
                                        <Key className="h-5 w-5 text-red-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Sécurité</h2>
                                        <p className="text-sm text-gray-400">Mot de passe du compte</p>
                                    </div>
                                </div>

                                <FormField 
                                    label="Mot de passe" 
                                    required 
                                    error={errors.password}
                                >
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.password}
                                            onChange={(e) => handleChange('password', e.target.value)}
                                            className={`w-full px-4 py-2.5 rounded-xl border ${
                                                errors.password ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all pr-10`}
                                            placeholder="••••••••"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2"
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors" />
                                            ) : (
                                                <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors" />
                                            )}
                                        </button>
                                    </div>
                                </FormField>

                                {formData.password && (
                                    <div className="mt-3">
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                                                <div 
                                                    className={`h-full ${passwordStrength.color} transition-all duration-300`}
                                                    style={{ width: `${(passwordStrength.score + 1) * 20}%` }}
                                                />
                                            </div>
                                            <span className="text-[10px] font-medium text-gray-500">{passwordStrength.label}</span>
                                        </div>
                                        <p className="mt-1 text-[10px] text-gray-400">
                                            Minimum 6 caractères, incluant lettres et chiffres
                                        </p>
                                    </div>
                                )}

                                <div className="mt-4">
                                    <FormField 
                                        label="Confirmer le mot de passe" 
                                        required 
                                        error={errors.confirmPassword}
                                    >
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={formData.confirmPassword}
                                                onChange={(e) => handleChange('confirmPassword', e.target.value)}
                                                className={`w-full px-4 py-2.5 rounded-xl border ${
                                                    errors.confirmPassword ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                                } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all pr-10`}
                                                placeholder="••••••••"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2"
                                            >
                                                {showConfirmPassword ? (
                                                    <EyeOff className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors" />
                                                ) : (
                                                    <Eye className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors" />
                                                )}
                                            </button>
                                        </div>
                                    </FormField>
                                </div>
                            </div>

                            {/* Localisation et web */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10">
                                        <Globe className="h-5 w-5 text-purple-500" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">Localisation & Web</h2>
                                        <p className="text-sm text-gray-400">Informations additionnelles</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <FormField label="Localisation" icon={MapPin}>
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => handleChange('location', e.target.value)}
                                            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                            placeholder="Ville, Pays"
                                        />
                                    </FormField>
                                    <FormField label="Site web" error={errors.website} icon={Globe}>
                                        <input
                                            type="url"
                                            value={formData.website}
                                            onChange={(e) => handleChange('website', e.target.value)}
                                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border ${
                                                errors.website ? 'border-red-500 bg-red-50' : 'border-gray-200 bg-gray-50'
                                            } text-sm focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all`}
                                            placeholder="https://..."
                                        />
                                    </FormField>
                                </div>
                            </div>

                            {/* Résumé */}
                            <div className="bg-gradient-to-r from-[#F13544]/5 to-transparent rounded-2xl border border-[#F13544]/20 p-4">
                                <div className="flex items-start gap-3">
                                    <Sparkles className="h-5 w-5 text-[#F13544] flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">Récapitulatif</p>
                                        <div className="mt-2 space-y-1 text-xs text-gray-600">
                                            <p>• Email de bienvenue : {formData.sendWelcomeEmail ? '✅ Envoyé' : '❌ Non envoyé'}</p>
                                            <p>• Statut du compte : {formData.isActive ? '🟢 Actif' : '🔴 Inactif'}</p>
                                            <p>• Rôle : {ROLES.find(r => r.value === formData.role)?.label}</p>
                                            {formData.sendWelcomeEmail && (
                                                <p className="text-emerald-600 flex items-center gap-1">
                                                    <Send className="h-3 w-3" />
                                                    Un email sera envoyé avec les identifiants
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}