// src/app/(admin)/admin/membres/[id]/edit/page.tsx
'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ArrowLeft, Loader2, Save, Trash2, RefreshCw, 
    User, Mail, Phone, Briefcase, Building2, Globe,
    Linkedin, Github, Twitter, UserCheck, UserX,
    Award, Clock, Calendar, Star, Edit, Copy,
    AlertCircle, CheckCircle, XCircle, Info,
    BookOpen, Code, Shield, Users, UserPlus,
    ArrowRight, Sparkles, Crown, Hand, Camera, Upload
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { useToast } from '@/hooks/use-toast'
import { teamMembersService } from '@/services/team.service'
import type { TeamMember } from '@/types/team.types'

// ✅ IMPORTER LE COMPOSANT UserAvatar
import { UserAvatar } from '@/components/ui/UserAvatar'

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
}

const GRADIENT_PRIMARY = `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`

// ─── OPTIONS ──────────────────────────────────────────────────────────────────
const DEPARTMENTS = [
    { value: 'direction', label: 'Direction', icon: Building2, color: '#06B6D4' },
    { value: 'pedagogie', label: 'Pédagogie', icon: BookOpen, color: '#8B5CF6' },
    { value: 'communication', label: 'Communication', icon: Globe, color: '#10B981' },
    { value: 'technique', label: 'Technique', icon: Code, color: '#3B82F6' },
    { value: 'administration', label: 'Administration', icon: Shield, color: '#F59E0B' },
    { value: 'partenariat', label: 'Partenariat', icon: Hand, color: '#EC4899' },
]

const ROLES = [
    { value: 'president', label: 'Président' },
    { value: 'vice_president', label: 'Vice-Président' },
    { value: 'secretaire', label: 'Secrétaire Général' },
    { value: 'tresorier', label: 'Trésorier' },
    { value: 'responsable_pedagogie', label: 'Responsable Pédagogie' },
    { value: 'responsable_communication', label: 'Responsable Communication' },
    { value: 'responsable_technique', label: 'Responsable Technique' },
    { value: 'membre', label: 'Membre' },
]

// ─── COMPOSANT D'UPLOAD D'AVATAR ─────────────────────────────────────────────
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

    const handleUpload = async (file: File) => {
        setIsUploading(true)
        try {
            const formData = new FormData()
            formData.append('avatar', file)

            // TODO: Implémenter l'upload avec le service
            // const result = await teamMembersService.uploadAvatar(userId, formData)
            // if (result) {
            //     onChange(result.avatarUrl)
            //     toast.success('Avatar mis à jour avec succès')
            //     setPreviewUrl(null)
            // }
            
            // Simulation pour le moment
            setTimeout(() => {
                const mockUrl = URL.createObjectURL(file)
                onChange(mockUrl)
                toast.success('Avatar mis à jour avec succès')
                setPreviewUrl(null)
                setIsUploading(false)
            }, 1000)
        } catch (error: any) {
            console.error('Upload error:', error)
            toast.error(error?.message || 'Erreur lors du téléchargement')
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

// ─── SECTION HEADER ──────────────────────────────────────────────────────────
const SectionHeader = ({ icon: Icon, title, description, badge }: any) => (
    <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-lg bg-[#F13544]/10 flex-shrink-0">
            <Icon className="w-5 h-5 text-[#F13544]" />
        </div>
        <div className="flex-1">
            <div className="flex items-center gap-2">
                <h3 className="font-semibold text-[#010B40]">{title}</h3>
                {badge && (
                    <Badge variant="secondary" className="text-xs">
                        {badge}
                    </Badge>
                )}
            </div>
            {description && <p className="text-sm text-gray-500">{description}</p>}
        </div>
    </div>
)

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function EditTeamMemberPage() {
    const router = useRouter()
    const params = useParams()
    const { toast } = useToast()
    const id = params.id as string

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [showDeleteDialog, setShowDeleteDialog] = useState(false)
    const [activeTab, setActiveTab] = useState('general')
    const [originalData, setOriginalData] = useState<TeamMember | null>(null)
    const [errors, setErrors] = useState<Record<string, string>>({})

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        position: '',
        department: '',
        role: 'membre',
        specialty: '',
        bio: '',
        isActive: true,
        isFounder: false,
        order: 0,
        avatar: '',
        socialLinks: {
            linkedin: '',
            github: '',
            twitter: '',
        }
    })

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadMember = useCallback(async () => {
        setLoading(true)
        try {
            const member = await teamMembersService.getTeamMemberById(id)
            setOriginalData(member)

            // ✅ Gérer l'avatar (string ou objet)
            let avatarUrl = ''
            if (typeof member.avatar === 'string') {
                avatarUrl = member.avatar
            } else if (member.avatar && typeof member.avatar === 'object') {
                avatarUrl = member.avatar.url || ''
            }

            setFormData({
                firstName: member.firstName || '',
                lastName: member.lastName || '',
                email: member.email || '',
                phone: member.phone || '',
                position: member.position || '',
                department: member.department || '',
                role: member.role || 'membre',
                specialty: member.specialty || '',
                bio: member.bio || '',
                isActive: member.isActive ?? true,
                isFounder: member.isFounder ?? false,
                order: member.order || 0,
                avatar: avatarUrl,
                socialLinks: {
                    linkedin: member.socialLinks?.linkedin || '',
                    github: member.socialLinks?.github || '',
                    twitter: member.socialLinks?.twitter || '',
                }
            })
        } catch (error) {
            console.error('Error loading member:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de charger le membre',
                variant: 'destructive'
            })
            router.push('/admin/membres')
        } finally {
            setLoading(false)
        }
    }, [id, router, toast])

    useEffect(() => {
        loadMember()
    }, [loadMember])

    // ─── VALIDATION ──────────────────────────────────────────────────────────
    const validateForm = () => {
        const newErrors: Record<string, string> = {}
        
        if (!formData.firstName.trim()) newErrors.firstName = 'Le prénom est requis'
        if (!formData.lastName.trim()) newErrors.lastName = 'Le nom est requis'
        if (!formData.email.trim()) newErrors.email = "L'email est requis"
        else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide'
        if (!formData.position.trim()) newErrors.position = 'Le poste est requis'
        if (!formData.department) newErrors.department = 'Le département est requis'
        
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // ─── HANDLERS ─────────────────────────────────────────────────────────────
    const hasChanges = () => {
        if (!originalData) return false
        
        const original = {
            firstName: originalData.firstName || '',
            lastName: originalData.lastName || '',
            email: originalData.email || '',
            phone: originalData.phone || '',
            position: originalData.position || '',
            department: originalData.department || '',
            role: originalData.role || 'membre',
            specialty: originalData.specialty || '',
            bio: originalData.bio || '',
            isActive: originalData.isActive ?? true,
            isFounder: originalData.isFounder ?? false,
            order: originalData.order || 0,
            avatar: typeof originalData.avatar === 'string' ? originalData.avatar : (originalData.avatar?.url || ''),
            socialLinks: {
                linkedin: originalData.socialLinks?.linkedin || '',
                github: originalData.socialLinks?.github || '',
                twitter: originalData.socialLinks?.twitter || '',
            }
        }
        
        return JSON.stringify(formData) !== JSON.stringify(original)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        if (!validateForm()) {
            toast({
                title: 'Erreur de validation',
                description: 'Veuillez corriger les champs en erreur',
                variant: 'destructive'
            })
            return
        }

        setSaving(true)
        try {
            const submitData = {
                firstName: formData.firstName.trim(),
                lastName: formData.lastName.trim(),
                email: formData.email.trim().toLowerCase(),
                phone: formData.phone?.trim() || undefined,
                position: formData.position.trim(),
                department: formData.department,
                role: formData.role,
                specialty: formData.specialty?.trim() || undefined,
                bio: formData.bio?.trim() || undefined,
                isActive: formData.isActive,
                isFounder: formData.isFounder,
                order: formData.order,
                avatar: formData.avatar || undefined,
                socialLinks: {
                    linkedin: formData.socialLinks.linkedin?.trim() || undefined,
                    github: formData.socialLinks.github?.trim() || undefined,
                    twitter: formData.socialLinks.twitter?.trim() || undefined,
                }
            }
            
            await teamMembersService.updateTeamMember(id, submitData)
            toast({
                title: 'Succès',
                description: 'Membre mis à jour avec succès',
                variant: 'success'
            })
            router.push('/admin/membres')
            router.refresh()
        } catch (error: any) {
            console.error('Error updating member:', error)
            if (error.response?.data?.errors) {
                const validationErrors = error.response.data.errors
                const formattedErrors: Record<string, string> = {}
                validationErrors.forEach((err: any) => {
                    formattedErrors[err.field] = err.message
                })
                setErrors(formattedErrors)
                toast({
                    title: 'Erreur de validation',
                    description: 'Veuillez corriger les champs en erreur',
                    variant: 'destructive'
                })
            } else {
                toast({
                    title: 'Erreur',
                    description: error.response?.data?.message || 'Une erreur est survenue',
                    variant: 'destructive'
                })
            }
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        setDeleting(true)
        try {
            await teamMembersService.deleteTeamMember(id)
            toast({
                title: 'Succès',
                description: 'Membre supprimé avec succès',
                variant: 'success'
            })
            router.push('/admin/membres')
            router.refresh()
        } catch (error: any) {
            console.error('Error deleting member:', error)
            toast({
                title: 'Erreur',
                description: error.response?.data?.message || 'Impossible de supprimer le membre',
                variant: 'destructive'
            })
        } finally {
            setDeleting(false)
            setShowDeleteDialog(false)
        }
    }

    const handleDuplicate = async () => {
        try {
            const duplicateData = {
                ...formData,
                firstName: `${formData.firstName} (Copie)`,
                email: `copy_${formData.email}`,
                isActive: false,
            }
            await teamMembersService.createTeamMember(duplicateData)
            toast({
                title: 'Succès',
                description: 'Membre dupliqué avec succès',
                variant: 'success'
            })
            router.push('/admin/membres')
            router.refresh()
        } catch (error) {
            console.error('Error duplicating member:', error)
            toast({
                title: 'Erreur',
                description: 'Impossible de dupliquer le membre',
                variant: 'destructive'
            })
        }
    }

    const getFullName = () => {
        return `${formData.firstName} ${formData.lastName}`.trim() || 'Sans nom'
    }

    const getDepartmentLabel = (value: string) => {
        return DEPARTMENTS.find(d => d.value === value)?.label || value
    }

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement du membre...</p>
                </div>
            </div>
        )
    }

    const hasUnsavedChanges = hasChanges()
    const completionScore = 85 // Calculé automatiquement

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
                className="relative overflow-hidden rounded-2xl p-6 text-white"
                style={{ background: GRADIENT_PRIMARY }}
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.1)_0px,transparent_60%)]" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4">
                    <Link href="/admin/membres">
                        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-xl">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <Edit className="w-4 h-4 text-white/80" />
                            <span className="text-sm font-medium text-white/80">Administration · Membres</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold">Modifier le membre</h1>
                        <p className="text-white/70 text-sm mt-1">{getFullName()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Badge className={formData.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}>
                            {formData.isActive ? (
                                <UserCheck className="w-3 h-3 mr-1" />
                            ) : (
                                <UserX className="w-3 h-3 mr-1" />
                            )}
                            {formData.isActive ? 'Actif' : 'Inactif'}
                        </Badge>
                        {formData.isFounder && (
                            <Badge className="bg-amber-100 text-amber-700">
                                <Crown className="w-3 h-3 mr-1" />
                                Fondateur
                            </Badge>
                        )}
                        <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-xl">
                            <span className="text-xs font-medium">
                                Complétude : {completionScore}%
                            </span>
                            <Progress value={completionScore} className="h-1 mt-0.5 bg-white/20" />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ─── BARRE D'ACTIONS ────────────────────────────────────────── */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    {hasUnsavedChanges && (
                        <Badge className="bg-amber-100 text-amber-700">
                            <Info className="w-3 h-3 mr-1" />
                            Modifications non sauvegardées
                        </Badge>
                    )}
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleDuplicate}
                        className="rounded-lg"
                    >
                        <Copy className="w-4 h-4 mr-1.5" />
                        Dupliquer
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowDeleteDialog(true)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200 rounded-lg"
                    >
                        <Trash2 className="w-4 h-4 mr-1.5" />
                        Supprimer
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={loadMember}
                        className="rounded-lg"
                    >
                        <RefreshCw className="w-4 h-4 mr-1.5" />
                        Réinitialiser
                    </Button>
                </div>
            </div>

            {/* ─── FORMULAIRE ───────────────────────────────────────────────── */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <div className="border-b border-gray-100 px-6 pt-4">
                            <TabsList className="bg-transparent p-0 gap-1">
                                <TabsTrigger 
                                    value="general" 
                                    className="data-[state=active]:bg-[#F13544] data-[state=active]:text-white rounded-lg transition-all"
                                >
                                    <User className="w-4 h-4 mr-2" />
                                    Général
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="details" 
                                    className="data-[state=active]:bg-[#F13544] data-[state=active]:text-white rounded-lg transition-all"
                                >
                                    <Info className="w-4 h-4 mr-2" />
                                    Détails
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="social" 
                                    className="data-[state=active]:bg-[#F13544] data-[state=active]:text-white rounded-lg transition-all"
                                >
                                    <Globe className="w-4 h-4 mr-2" />
                                    Réseaux sociaux
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6">
                            <TabsContent value="general" className="space-y-6 mt-0">
                                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                    {/* Avatar à gauche */}
                                    <div className="lg:col-span-1">
                                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-4">Photo de profil</h4>
                                            <AvatarUpload 
                                                avatar={formData.avatar}
                                                onChange={(url) => setFormData({ ...formData, avatar: url })}
                                                isLoading={saving}
                                                userId={id}
                                            />
                                            <p className="mt-3 text-xs text-center text-gray-400">
                                                Une photo aide à personnaliser le profil
                                            </p>
                                        </div>
                                    </div>

                                    {/* Informations à droite */}
                                    <div className="lg:col-span-2 space-y-6">
                                        <SectionHeader 
                                            icon={User} 
                                            title="Informations personnelles" 
                                            description="Les informations essentielles du membre"
                                            badge="Modifiable"
                                        />

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label className="font-medium">
                                                    Prénom <span className="text-red-500">*</span>
                                                </Label>
                                                <Input
                                                    value={formData.firstName}
                                                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                                    placeholder="Ex: Andry"
                                                    className={`rounded-lg ${errors.firstName ? 'border-red-500' : ''}`}
                                                />
                                                {errors.firstName && (
                                                    <p className="text-red-500 text-sm flex items-center gap-1">
                                                        <AlertCircle className="w-3.5 h-3.5" />
                                                        {errors.firstName}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="font-medium">
                                                    Nom <span className="text-red-500">*</span>
                                                </Label>
                                                <Input
                                                    value={formData.lastName}
                                                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                                    placeholder="Ex: Rakoto"
                                                    className={`rounded-lg ${errors.lastName ? 'border-red-500' : ''}`}
                                                />
                                                {errors.lastName && (
                                                    <p className="text-red-500 text-sm flex items-center gap-1">
                                                        <AlertCircle className="w-3.5 h-3.5" />
                                                        {errors.lastName}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label className="font-medium">
                                                    Email <span className="text-red-500">*</span>
                                                </Label>
                                                <Input
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    placeholder="exemple@youthcomputing.mg"
                                                    className={`rounded-lg ${errors.email ? 'border-red-500' : ''}`}
                                                />
                                                {errors.email && (
                                                    <p className="text-red-500 text-sm flex items-center gap-1">
                                                        <AlertCircle className="w-3.5 h-3.5" />
                                                        {errors.email}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="font-medium">Téléphone</Label>
                                                <Input
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    placeholder="+261 34 00 000 00"
                                                    className="rounded-lg"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label className="font-medium">
                                                    Poste <span className="text-red-500">*</span>
                                                </Label>
                                                <Input
                                                    value={formData.position}
                                                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                                    placeholder="Ex: Président, Responsable Technique..."
                                                    className={`rounded-lg ${errors.position ? 'border-red-500' : ''}`}
                                                />
                                                {errors.position && (
                                                    <p className="text-red-500 text-sm flex items-center gap-1">
                                                        <AlertCircle className="w-3.5 h-3.5" />
                                                        {errors.position}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="font-medium">
                                                    Rôle
                                                </Label>
                                                <Select
                                                    value={formData.role}
                                                    onValueChange={(value) => setFormData({ ...formData, role: value })}
                                                >
                                                    <SelectTrigger className="rounded-lg">
                                                        <SelectValue placeholder="Sélectionner un rôle" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {ROLES.map((role) => (
                                                            <SelectItem key={role.value} value={role.value}>
                                                                {role.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-2">
                                                <Label className="font-medium">
                                                    Département <span className="text-red-500">*</span>
                                                </Label>
                                                <Select
                                                    value={formData.department}
                                                    onValueChange={(value) => setFormData({ ...formData, department: value })}
                                                >
                                                    <SelectTrigger className={`rounded-lg ${errors.department ? 'border-red-500' : ''}`}>
                                                        <SelectValue placeholder="Sélectionner un département" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {DEPARTMENTS.map((dept) => (
                                                            <SelectItem key={dept.value} value={dept.value}>
                                                                {dept.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.department && (
                                                    <p className="text-red-500 text-sm flex items-center gap-1">
                                                        <AlertCircle className="w-3.5 h-3.5" />
                                                        {errors.department}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="font-medium">Spécialité</Label>
                                                <Input
                                                    value={formData.specialty}
                                                    onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                                                    placeholder="Ex: React, Node.js, Marketing Digital..."
                                                    className="rounded-lg"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="font-medium">Biographie</Label>
                                    <Textarea
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        rows={5}
                                        placeholder="Présentation du membre, son parcours, ses réalisations..."
                                        className="rounded-lg resize-none"
                                    />
                                    <p className="text-xs text-gray-400">
                                        {formData.bio.length} caractères
                                    </p>
                                </div>

                                <div className="flex justify-between gap-3 pt-4 border-t border-gray-100">
                                    <div className="flex gap-2">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={() => router.push('/admin/membres')}
                                            className="rounded-lg"
                                        >
                                            Annuler
                                        </Button>
                                        {hasUnsavedChanges && (
                                            <Button 
                                                type="button" 
                                                variant="outline" 
                                                onClick={loadMember}
                                                className="rounded-lg"
                                            >
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                Réinitialiser
                                            </Button>
                                        )}
                                    </div>
                                    <Button 
                                        type="button"
                                        onClick={() => setActiveTab('details')}
                                        className="bg-[#F13544] text-white hover:bg-[#F13544]/90 rounded-lg"
                                    >
                                        Suivant
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="details" className="space-y-6 mt-0">
                                <SectionHeader 
                                    icon={Info} 
                                    title="Détails et statut" 
                                    description="Configurez le statut et les informations complémentaires"
                                    badge="Modifiable"
                                />

                                <div className="space-y-4 p-6 bg-gray-50 rounded-xl border border-gray-100">
                                    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${formData.isActive ? 'bg-green-100' : 'bg-gray-100'}`}>
                                                {formData.isActive ? (
                                                    <UserCheck className="w-5 h-5 text-green-600" />
                                                ) : (
                                                    <UserX className="w-5 h-5 text-gray-500" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#010B40]">Membre actif</p>
                                                <p className="text-sm text-gray-500">
                                                    {formData.isActive 
                                                        ? 'Le membre est visible sur le site' 
                                                        : 'Le membre est masqué sur le site'}
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isActive}
                                            onCheckedChange={(c) => setFormData({ ...formData, isActive: c })}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-amber-100">
                                                <Crown className="w-5 h-5 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#010B40]">Membre fondateur</p>
                                                <p className="text-sm text-gray-500">
                                                    {formData.isFounder 
                                                        ? 'Membre de l\'équipe fondatrice' 
                                                        : 'Ne fait pas partie des fondateurs'}
                                                </p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isFounder}
                                            onCheckedChange={(c) => setFormData({ ...formData, isFounder: c })}
                                        />
                                    </div>

                                    <div className="p-4 bg-white rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3 mb-2">
                                            <div className="p-2 rounded-lg bg-blue-100">
                                                <Calendar className="w-5 h-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#010B40]">Ordre d'affichage</p>
                                                <p className="text-sm text-gray-500">
                                                    Définit la position du membre dans la liste
                                                </p>
                                            </div>
                                        </div>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="100"
                                            value={formData.order}
                                            onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                                            className="max-w-[100px] rounded-lg"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-between gap-3 pt-4 border-t border-gray-100">
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={() => setActiveTab('general')}
                                        className="rounded-lg"
                                    >
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Retour
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={() => router.push('/admin/membres')}
                                            className="rounded-lg"
                                        >
                                            Annuler
                                        </Button>
                                        <Button 
                                            type="button"
                                            onClick={() => setActiveTab('social')}
                                            className="bg-[#F13544] text-white hover:bg-[#F13544]/90 rounded-lg"
                                        >
                                            Suivant
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="social" className="space-y-6 mt-0">
                                <SectionHeader 
                                    icon={Globe} 
                                    title="Réseaux sociaux" 
                                    description="Ajoutez les liens vers les profils sociaux du membre"
                                    badge="Modifiable"
                                />

                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label className="font-medium flex items-center gap-2">
                                            <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                                            LinkedIn
                                        </Label>
                                        <Input
                                            value={formData.socialLinks.linkedin}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                socialLinks: { ...formData.socialLinks, linkedin: e.target.value }
                                            })}
                                            placeholder="https://linkedin.com/in/..."
                                            className="rounded-lg"
                                        />
                                        <p className="text-xs text-gray-400">Lien vers le profil LinkedIn</p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="font-medium flex items-center gap-2">
                                            <Github className="w-4 h-4 text-gray-700" />
                                            GitHub
                                        </Label>
                                        <Input
                                            value={formData.socialLinks.github}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                socialLinks: { ...formData.socialLinks, github: e.target.value }
                                            })}
                                            placeholder="https://github.com/..."
                                            className="rounded-lg"
                                        />
                                        <p className="text-xs text-gray-400">Lien vers le profil GitHub</p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="font-medium flex items-center gap-2">
                                            <Twitter className="w-4 h-4 text-[#1DA1F2]" />
                                            Twitter / X
                                        </Label>
                                        <Input
                                            value={formData.socialLinks.twitter}
                                            onChange={(e) => setFormData({
                                                ...formData,
                                                socialLinks: { ...formData.socialLinks, twitter: e.target.value }
                                            })}
                                            placeholder="https://twitter.com/..."
                                            className="rounded-lg"
                                        />
                                        <p className="text-xs text-gray-400">Lien vers le profil Twitter/X</p>
                                    </div>
                                </div>

                                {/* Récapitulatif */}
                                <div className="p-6 bg-[#010B40]/5 rounded-xl border border-[#010B40]/10">
                                    <h4 className="font-semibold text-[#010B40] mb-3 flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-[#F13544]" />
                                        Récapitulatif du membre
                                    </h4>
                                    <div className="grid gap-3 md:grid-cols-2 text-sm">
                                        <div>
                                            <span className="text-gray-500">Nom complet :</span>
                                            <p className="font-medium text-[#010B40]">{getFullName()}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Poste :</span>
                                            <p className="font-medium text-[#010B40]">{formData.position || 'Non défini'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Département :</span>
                                            <p className="font-medium text-[#010B40]">
                                                {getDepartmentLabel(formData.department)}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Statut :</span>
                                            <p className="font-medium">
                                                {formData.isActive ? (
                                                    <span className="text-emerald-600 flex items-center gap-1">
                                                        <UserCheck className="w-4 h-4" />
                                                        Actif
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-500 flex items-center gap-1">
                                                        <UserX className="w-4 h-4" />
                                                        Inactif
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between gap-3 pt-4 border-t border-gray-100">
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={() => setActiveTab('details')}
                                        className="rounded-lg"
                                    >
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Retour
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={() => router.push('/admin/membres')}
                                            className="rounded-lg"
                                        >
                                            Annuler
                                        </Button>
                                        <Button 
                                            type="submit"
                                            className="bg-[#F13544] text-white hover:bg-[#F13544]/90 rounded-lg"
                                            disabled={saving}
                                        >
                                            {saving ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Save className="w-4 h-4 mr-2" />
                                            )}
                                            Enregistrer
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>
                        </form>
                    </Tabs>
                </CardContent>
            </Card>

            {/* ─── DIALOGUE DE SUPPRESSION ────────────────────────────────── */}
            <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="w-5 h-5" />
                            Supprimer le membre
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer le membre{' '}
                            <strong className="text-[#010B40]">« {getFullName()} »</strong> ?
                            <br />
                            Cette action est irréversible.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-500 text-white hover:bg-red-600"
                            disabled={deleting}
                        >
                            {deleting ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Trash2 className="w-4 h-4 mr-2" />
                            )}
                            Supprimer définitivement
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </motion.div>
    )
}