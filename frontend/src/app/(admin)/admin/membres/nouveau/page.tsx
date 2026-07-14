// src/app/(admin)/admin/membres/nouveau/page.tsx
'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ArrowLeft, Loader2, Save, User, Mail, Phone, 
    Briefcase, Building2, Globe, Linkedin, Github, 
    Twitter, UserCheck, UserX, Award, Info, ArrowRight,
    Upload, Image, X, CheckCircle, AlertCircle,
    Sparkles, Users, Star, Crown, Shield, BookOpen, Code,
    Calendar, Hand, Camera, Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip'
import { useToast } from '@/hooks/use-toast'
import { teamMembersService } from '@/services/team.service'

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

    const handleUpload = async (file: File) => {
        setIsUploading(true)
        try {
            const formData = new FormData()
            formData.append('avatar', file)

            // TODO: Implémenter l'upload avec le service
            // const result = await teamMembersService.uploadAvatar(formData)
            // if (result) {
            //     onChange(result.avatarUrl)
            //     toast.success('Avatar téléchargé avec succès')
            //     setPreviewUrl(null)
            // }
            
            // Simulation pour le moment
            setTimeout(() => {
                const mockUrl = URL.createObjectURL(file)
                onChange(mockUrl)
                toast.success('Avatar téléchargé avec succès')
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

// ─── INPUT WITH ERROR ─────────────────────────────────────────────────────────
const InputWithError = ({ label, id, error, required, ...props }: any) => (
    <div className="space-y-2">
        <Label htmlFor={id} className="font-medium">
            {label} {required && <span className="text-red-500">*</span>}
        </Label>
        <Input
            id={id}
            className={`rounded-lg ${error ? 'border-red-500 focus:ring-red-500' : ''}`}
            {...props}
        />
        {error && <p className="text-red-500 text-sm flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
        </p>}
    </div>
)

// ─── STATUS TOGGLE ────────────────────────────────────────────────────────────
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

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function NewTeamMemberPage() {
    const router = useRouter()
    const { toast } = useToast()
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('general')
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
    const [errors, setErrors] = useState<Record<string, string>>({})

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

        setLoading(true)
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
            
            await teamMembersService.createTeamMember(submitData)
            toast({
                title: 'Succès',
                description: 'Membre ajouté avec succès',
                variant: 'success'
            })
            router.push('/admin/membres')
            router.refresh()
        } catch (error: any) {
            console.error('Error creating member:', error)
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
            setLoading(false)
        }
    }

    const getCompletionScore = () => {
        let score = 0
        if (formData.firstName) score += 8
        if (formData.lastName) score += 8
        if (formData.email) score += 8
        if (formData.position) score += 8
        if (formData.department) score += 8
        if (formData.avatar) score += 10
        if (formData.specialty) score += 8
        if (formData.bio && formData.bio.length > 20) score += 12
        if (formData.socialLinks.linkedin || formData.socialLinks.github || formData.socialLinks.twitter) score += 10
        if (formData.phone) score += 5
        if (formData.isActive) score += 5
        if (formData.isFounder) score += 10
        return Math.min(score, 100)
    }

    const completionScore = getCompletionScore()

    // ─── RENDER ──────────────────────────────────────────────────────────────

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
                            <Sparkles className="w-4 h-4 text-white/80" />
                            <span className="text-sm font-medium text-white/80">Administration · Membres</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold">Ajouter un membre</h1>
                        <p className="text-white/70 text-sm mt-1">Créez un nouveau membre pour l'équipe Y2C</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                            <span className="text-sm font-medium">
                                Complétude : {completionScore}%
                            </span>
                            <Progress value={completionScore} className="h-1.5 mt-1 bg-white/20" />
                        </div>
                    </div>
                </div>
            </motion.div>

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
                                                isLoading={loading}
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
                                            badge="Obligatoire"
                                        />

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <InputWithError
                                                label="Prénom"
                                                id="firstName"
                                                value={formData.firstName}
                                                onChange={(e: any) => setFormData({ ...formData, firstName: e.target.value })}
                                                placeholder="Ex: Andry"
                                                required
                                                error={errors.firstName}
                                            />
                                            <InputWithError
                                                label="Nom"
                                                id="lastName"
                                                value={formData.lastName}
                                                onChange={(e: any) => setFormData({ ...formData, lastName: e.target.value })}
                                                placeholder="Ex: Rakoto"
                                                required
                                                error={errors.lastName}
                                            />
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <InputWithError
                                                label="Email"
                                                id="email"
                                                type="email"
                                                value={formData.email}
                                                onChange={(e: any) => setFormData({ ...formData, email: e.target.value })}
                                                placeholder="exemple@youthcomputing.mg"
                                                required
                                                error={errors.email}
                                            />
                                            <InputWithError
                                                label="Téléphone"
                                                id="phone"
                                                value={formData.phone}
                                                onChange={(e: any) => setFormData({ ...formData, phone: e.target.value })}
                                                placeholder="+261 34 00 000 00"
                                            />
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <InputWithError
                                                label="Poste"
                                                id="position"
                                                value={formData.position}
                                                onChange={(e: any) => setFormData({ ...formData, position: e.target.value })}
                                                placeholder="Ex: Président, Responsable Technique..."
                                                required
                                                error={errors.position}
                                            />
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
                                            <InputWithError
                                                label="Spécialité"
                                                id="specialty"
                                                value={formData.specialty}
                                                onChange={(e: any) => setFormData({ ...formData, specialty: e.target.value })}
                                                placeholder="Ex: React, Node.js, Marketing Digital..."
                                            />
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

                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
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
                                    <StatusToggle
                                        isActive={formData.isActive}
                                        onChange={() => setFormData({ ...formData, isActive: !formData.isActive })}
                                        label="Membre actif"
                                        description="Le membre sera visible sur le site"
                                    />

                                    <StatusToggle
                                        isActive={formData.isFounder}
                                        onChange={() => setFormData({ ...formData, isFounder: !formData.isFounder })}
                                        label="Membre fondateur"
                                        description="Fait partie de l'équipe fondatrice"
                                    />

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
                                    badge="Optionnel"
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
                                            <p className="font-medium text-[#010B40]">
                                                {formData.firstName || 'Prénom'} {formData.lastName || 'Nom'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Poste :</span>
                                            <p className="font-medium text-[#010B40]">
                                                {formData.position || 'Non défini'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Département :</span>
                                            <p className="font-medium text-[#010B40]">
                                                {DEPARTMENTS.find(d => d.value === formData.department)?.label || 'Non défini'}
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
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Save className="w-4 h-4 mr-2" />
                                            )}
                                            Ajouter le membre
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>
                        </form>
                    </Tabs>
                </CardContent>
            </Card>
        </motion.div>
    )
}