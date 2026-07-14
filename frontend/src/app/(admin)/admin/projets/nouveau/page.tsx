// src/app/(admin)/admin/projets/nouveau/page.tsx
'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, Save, Plus, Trash2, Upload, X,
    Loader2, Calendar, Users, Target, MapPin,
    DollarSign, Globe, EyeOff, Star, AlertCircle,
    CheckCircle, Image as ImageIcon, Link as LinkIcon,
    Tag, Clock, Award, Heart, Zap, Shield, Crown,
    Github, ExternalLink, Play, Rocket, FileText
} from 'lucide-react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { projectsService } from '@/services/projects.service'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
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

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const CATEGORIES = [
    { value: 'education', label: 'Éducation', color: '#3B82F6', icon: '📚' },
    { value: 'sante', label: 'Santé', color: '#10B981', icon: '🏥' },
    { value: 'agriculture', label: 'Agriculture', color: '#F59E0B', icon: '🌾' },
    { value: 'tech', label: 'Tech', color: '#8B5CF6', icon: '💻' },
    { value: 'social', label: 'Social', color: '#EC4899', icon: '🤝' },
    { value: 'environnement', label: 'Environnement', color: '#06B6D4', icon: '🌍' },
    { value: 'infrastructure', label: 'Infrastructure', color: '#4F46E5', icon: '🏗️' },
    { value: 'recherche', label: 'Recherche', color: '#0D9488', icon: '🔬' },
]

const STATUSES = [
    { value: 'planifie', label: 'Planifié', description: 'Projet en phase de planification', icon: '📋' },
    { value: 'en_cours', label: 'En cours', description: 'Projet actuellement en développement', icon: '⚡' },
    { value: 'termine', label: 'Terminé', description: 'Projet finalisé', icon: '✅' },
    { value: 'suspendu', label: 'Suspendu', description: 'Projet temporairement arrêté', icon: '⏸️' },
]

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface TeamMember {
    id?: string
    name: string
    role: string
    avatar?: string
    linkedin?: string
    github?: string
}

interface ProjectFormData {
    title: string
    slug: string
    description: string
    content: string
    category: string
    status: string
    year: string
    location: string
    budget: string
    objectives: string[]
    teamMembers: TeamMember[]
    coverImage: string
    gallery: string[]
    isPublished: boolean
    isFeatured: boolean
    seoTitle: string
    seoDescription: string
    github: string
    demo: string
    externalLink: string
    tags: string[]
    partners: string[]
}

// ─── COMPOSANTS ───────────────────────────────────────────────────────────────

function ImageUpload({ label, value, onChange, accept = "image/*" }: {
    label: string
    value: string
    onChange: (url: string) => void
    accept?: string
}) {
    const [isUploading, setIsUploading] = useState(false)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        try {
            await new Promise(resolve => setTimeout(resolve, 1500))
            const mockUrl = URL.createObjectURL(file)
            onChange(mockUrl)
            toast.success('Image téléchargée avec succès')
        } catch {
            toast.error('Erreur lors du téléchargement')
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <div className="space-y-2">
            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                {label}
            </Label>
            {value ? (
                <div className="relative group">
                    <img
                        src={value}
                        alt="Preview"
                        className="w-full h-48 object-cover rounded-xl border border-gray-200"
                    />
                    <div className="absolute inset-0 bg-black/50 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                            type="button"
                            onClick={() => onChange('')}
                            className="p-2 bg-red-500 rounded-lg text-white hover:bg-red-600 transition-colors"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                        <label className="p-2 bg-blue-500 rounded-lg text-white hover:bg-blue-600 transition-colors cursor-pointer">
                            <Upload className="h-4 w-4" />
                            <input type="file" accept={accept} onChange={handleUpload} className="hidden" />
                        </label>
                    </div>
                </div>
            ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-[#F13544] transition-colors group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {isUploading ? (
                            <Loader2 className="w-8 h-8 text-[#F13544] animate-spin" />
                        ) : (
                            <>
                                <Upload className="w-8 h-8 text-gray-400 group-hover:text-[#F13544] transition-colors" />
                                <p className="mt-2 text-sm text-gray-500 group-hover:text-[#F13544] transition-colors">
                                    Cliquez pour télécharger
                                </p>
                                <p className="text-xs text-gray-400">PNG, JPG, JPEG jusqu'à 5MB</p>
                            </>
                        )}
                    </div>
                    <input type="file" accept={accept} onChange={handleUpload} className="hidden" disabled={isUploading} />
                </label>
            )}
        </div>
    )
}

function TagsManager({ tags, onChange, placeholder = "Ajouter un tag" }: {
    tags: string[]
    onChange: (tags: string[]) => void
    placeholder?: string
}) {
    const [input, setInput] = useState('')

    const addTag = () => {
        const trimmed = input.trim()
        if (trimmed && !tags.includes(trimmed)) {
            onChange([...tags, trimmed])
            setInput('')
        }
    }

    const removeTag = (index: number) => {
        onChange(tags.filter((_, i) => i !== index))
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault()
            addTag()
        }
    }

    return (
        <div className="space-y-2">
            <div className="flex gap-2">
                <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    className="flex-1 rounded-lg"
                />
                <Button type="button" variant="outline" onClick={addTag} size="sm" className="rounded-lg">
                    <Plus className="h-4 w-4" />
                </Button>
            </div>
            {tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="flex items-center gap-1">
                            {tag}
                            <button
                                type="button"
                                onClick={() => removeTag(index)}
                                className="hover:text-red-500 transition-colors"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    )
}

function GalleryManager({ images, onChange }: {
    images: string[]
    onChange: (images: string[]) => void
}) {
    const [isUploading, setIsUploading] = useState(false)

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || [])
        if (files.length === 0) return

        setIsUploading(true)
        try {
            for (const file of files) {
                await new Promise(resolve => setTimeout(resolve, 500))
                const mockUrl = URL.createObjectURL(file)
                onChange([...images, mockUrl])
            }
            toast.success(`${files.length} image(s) ajoutée(s)`)
        } catch {
            toast.error('Erreur lors du téléchargement')
        } finally {
            setIsUploading(false)
        }
    }

    const removeImage = (index: number) => {
        onChange(images.filter((_, i) => i !== index))
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{images.length} image(s)</span>
                <label className="cursor-pointer">
                    <Button type="button" variant="outline" size="sm" disabled={isUploading}>
                        {isUploading ? (
                            <Loader2 className="h-3 w-3 animate-spin mr-1" />
                        ) : (
                            <Plus className="h-3 w-3 mr-1" />
                        )}
                        Ajouter
                    </Button>
                    <input type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" />
                </label>
            </div>
            {images.length > 0 && (
                <div className="grid grid-cols-4 gap-3">
                    {images.map((image, index) => (
                        <div key={index} className="relative group">
                            <img
                                src={image}
                                alt={`Galerie ${index + 1}`}
                                className="w-full h-24 object-cover rounded-lg border border-gray-200"
                            />
                            <button
                                type="button"
                                onClick={() => removeImage(index)}
                                className="absolute -top-2 -right-2 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function NouveauProjetPage() {
    const router = useRouter()
    const { user } = useAuth()
    const [isLoading, setIsLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('general')
    const [formData, setFormData] = useState<ProjectFormData>({
        title: '',
        slug: '',
        description: '',
        content: '',
        category: '',
        status: 'planifie',
        year: new Date().getFullYear().toString(),
        location: '',
        budget: '',
        objectives: [''],
        teamMembers: [{ name: '', role: '' }],
        coverImage: '',
        gallery: [],
        isPublished: false,
        isFeatured: false,
        seoTitle: '',
        seoDescription: '',
        github: '',
        demo: '',
        externalLink: '',
        tags: [],
        partners: [],
    })

    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')

    const generateSlug = (title: string) => {
        return title
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
    }

    const handleChange = (field: keyof ProjectFormData, value: any) => {
        if (field === 'title') {
            setFormData({
                ...formData,
                title: value,
                slug: generateSlug(value)
            })
        } else {
            setFormData({ ...formData, [field]: value })
        }
    }

    const handleObjectiveChange = (index: number, value: string) => {
        const newObjectives = [...formData.objectives]
        newObjectives[index] = value
        setFormData({ ...formData, objectives: newObjectives })
    }

    const addObjective = () => {
        setFormData({ ...formData, objectives: [...formData.objectives, ''] })
    }

    const removeObjective = (index: number) => {
        const newObjectives = formData.objectives.filter((_, i) => i !== index)
        setFormData({ ...formData, objectives: newObjectives.length ? newObjectives : [''] })
    }

    const handleTeamMemberChange = (index: number, field: keyof TeamMember, value: string) => {
        const newMembers = [...formData.teamMembers]
        newMembers[index][field] = value
        setFormData({ ...formData, teamMembers: newMembers })
    }

    const addTeamMember = () => {
        setFormData({ ...formData, teamMembers: [...formData.teamMembers, { name: '', role: '' }] })
    }

    const removeTeamMember = (index: number) => {
        const newMembers = formData.teamMembers.filter((_, i) => i !== index)
        setFormData({ ...formData, teamMembers: newMembers.length ? newMembers : [{ name: '', role: '' }] })
    }

    // ─── VALIDATION ──────────────────────────────────────────────────────────
    const validateForm = () => {
        const errors: string[] = []
        
        if (!formData.title.trim()) {
            errors.push('Le titre est requis')
        }
        if (!formData.description.trim()) {
            errors.push('La description est requise')
        }
        if (!formData.category) {
            errors.push('La catégorie est requise')
        }
        if (formData.objectives.every(obj => !obj.trim())) {
            errors.push('Au moins un objectif est requis')
        }
        
        return errors
    }

    // ─── SUBMIT ──────────────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const errors = validateForm()
        if (errors.length > 0) {
            errors.forEach(error => toast.error(error))
            return
        }

        setIsLoading(true)
        try {
            // Filtrer les données vides
            const objectives = formData.objectives.filter(obj => obj.trim())
            const teamMembers = formData.teamMembers.filter(m => m.name.trim() && m.role.trim())
            const tags = formData.tags.filter(t => t.trim())
            const partners = formData.partners.filter(p => p.trim())

            // Construire le payload
            const payload: any = {
                title: formData.title.trim(),
                slug: formData.slug || generateSlug(formData.title),
                description: formData.description.trim(),
                content: formData.content || undefined,
                category: formData.category,
                status: formData.status,
                year: parseInt(formData.year) || new Date().getFullYear(),
                location: formData.location || undefined,
                budget: formData.budget ? parseInt(formData.budget) : undefined,
                objectives: objectives.length ? objectives : undefined,
                teamMembers: teamMembers.length ? teamMembers : undefined,
                coverImage: formData.coverImage || undefined,
                gallery: formData.gallery.length ? formData.gallery : undefined,
                isPublished: formData.isPublished,
                isFeatured: formData.isFeatured,
                seoTitle: formData.seoTitle || undefined,
                seoDescription: formData.seoDescription || undefined,
                github: formData.github || undefined,
                demo: formData.demo || undefined,
                externalLink: formData.externalLink || undefined,
                tags: tags.length ? tags : undefined,
                partners: partners.length ? partners : undefined,
            }

            // Nettoyer les undefined
            Object.keys(payload).forEach(key => {
                if (payload[key] === undefined || payload[key] === '') {
                    delete payload[key]
                }
            })

            console.log('Sending data to server:', payload)

            await projectsService.createProject(payload)
            toast.success('Projet créé avec succès')
            router.push('/admin/projets')
            router.refresh()
        } catch (error: any) {
            console.error('Error creating project:', error)
            
            // Gérer les erreurs de validation du backend
            if (error.response?.data?.errors) {
                const backendErrors = error.response.data.errors
                if (Array.isArray(backendErrors)) {
                    backendErrors.forEach((err: any) => {
                        toast.error(err.message || err.msg || 'Erreur de validation')
                    })
                } else if (typeof backendErrors === 'object') {
                    Object.values(backendErrors).forEach((err: any) => {
                        toast.error(err.message || err.msg || 'Erreur de validation')
                    })
                }
            } else if (error.response?.data?.message) {
                toast.error(error.response.data.message)
            } else {
                toast.error('Erreur lors de la création du projet. Veuillez réessayer.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    if (!canEdit) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Accès non autorisé</h2>
                    <p className="text-gray-500">Vous n'avez pas les permissions nécessaires.</p>
                    <Link href="/admin/projets">
                        <Button className="mt-4 bg-[#F13544] hover:bg-[#F13544]/90">
                            Retour à la liste
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    const completionScore = (() => {
        let score = 0
        if (formData.title) score += 15
        if (formData.description) score += 15
        if (formData.category) score += 15
        if (formData.content) score += 10
        if (formData.objectives.some(o => o.trim())) score += 10
        if (formData.teamMembers.some(m => m.name.trim() && m.role.trim())) score += 10
        if (formData.coverImage) score += 10
        if (formData.isPublished) score += 10
        if (formData.tags.length) score += 5
        return score
    })()

    return (
        <div className="min-h-screen bg-[#F7F8FC]">
            {/* Header */}
            <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/projets">
                                <Button variant="ghost" size="sm" className="text-gray-600">
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Retour
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-xl font-bold text-[#010B40]">Nouveau projet</h1>
                                <p className="text-xs text-gray-400">Créez un nouveau projet innovant</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden md:block">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-gray-500">Complétude</span>
                                    <Progress value={completionScore} className="w-24 h-2" />
                                    <span className="text-xs font-bold text-[#F13544]">{completionScore}%</span>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <Link href="/admin/projets">
                                    <Button variant="outline">Annuler</Button>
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
                                            <Rocket className="mr-2 h-4 w-4" />
                                            Créer le projet
                                        </>
                                    )}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Formulaire */}
            <div className="max-w-7xl mx-auto px-6 py-8">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Colonne principale */}
                        <div className="lg:col-span-2 space-y-6">
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                                <TabsList className="bg-white border border-gray-100 shadow-sm rounded-xl p-1">
                                    <TabsTrigger value="general" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                                        Général
                                    </TabsTrigger>
                                    <TabsTrigger value="content" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                                        Contenu
                                    </TabsTrigger>
                                    <TabsTrigger value="team" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                                        Équipe
                                    </TabsTrigger>
                                    <TabsTrigger value="media" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
                                        Média
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            {/* Onglet Général */}
                            {activeTab === 'general' && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Target className="h-5 w-5 text-[#F13544]" />
                                            Informations générales
                                        </CardTitle>
                                        <CardDescription>Détails principaux du projet</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-5">
                                        <div>
                                            <Label className="font-medium">Titre du projet *</Label>
                                            <Input
                                                value={formData.title}
                                                onChange={(e) => handleChange('title', e.target.value)}
                                                placeholder="Ex: DigiSchool Madagascar"
                                                className="mt-1.5 rounded-xl"
                                            />
                                        </div>

                                        <div>
                                            <Label className="font-medium">Slug / URL</Label>
                                            <div className="flex items-center gap-2 mt-1.5">
                                                <span className="text-sm text-gray-400 bg-gray-100 px-3 py-2 rounded-l-xl border border-gray-200 border-r-0">
                                                    /projets/
                                                </span>
                                                <Input
                                                    value={formData.slug}
                                                    onChange={(e) => handleChange('slug', e.target.value)}
                                                    placeholder="digischool-madagascar"
                                                    className="rounded-l-none rounded-xl"
                                                />
                                            </div>
                                            <p className="mt-1 text-xs text-gray-400">Laissez vide pour génération automatique</p>
                                        </div>

                                        <div>
                                            <Label className="font-medium">Description courte *</Label>
                                            <Textarea
                                                rows={3}
                                                value={formData.description}
                                                onChange={(e) => handleChange('description', e.target.value)}
                                                placeholder="Brève description du projet (150-200 caractères)"
                                                className="mt-1.5 rounded-xl resize-none"
                                            />
                                            <p className="mt-1 text-xs text-gray-400">
                                                {formData.description.length}/200 caractères
                                            </p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label className="font-medium">Catégorie *</Label>
                                                <Select
                                                    value={formData.category}
                                                    onValueChange={(value) => handleChange('category', value)}
                                                >
                                                    <SelectTrigger className="mt-1.5 rounded-xl">
                                                        <SelectValue placeholder="Sélectionner" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {CATEGORIES.map(cat => (
                                                            <SelectItem key={cat.value} value={cat.value}>
                                                                {cat.icon} {cat.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div>
                                                <Label className="font-medium">Statut</Label>
                                                <Select
                                                    value={formData.status}
                                                    onValueChange={(value) => handleChange('status', value)}
                                                >
                                                    <SelectTrigger className="mt-1.5 rounded-xl">
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {STATUSES.map(status => (
                                                            <SelectItem key={status.value} value={status.value}>
                                                                {status.icon} {status.label}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <Label className="font-medium">Année</Label>
                                                <Input
                                                    type="number"
                                                    value={formData.year}
                                                    onChange={(e) => handleChange('year', e.target.value)}
                                                    min="2000"
                                                    max="2030"
                                                    className="mt-1.5 rounded-xl"
                                                />
                                            </div>
                                            <div>
                                                <Label className="font-medium">Localisation</Label>
                                                <div className="relative mt-1.5">
                                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        value={formData.location}
                                                        onChange={(e) => handleChange('location', e.target.value)}
                                                        placeholder="Antananarivo, Madagascar"
                                                        className="pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="font-medium">Objectifs *</Label>
                                            <div className="space-y-2 mt-1.5">
                                                {formData.objectives.map((objective, index) => (
                                                    <div key={index} className="flex gap-2">
                                                        <Input
                                                            value={objective}
                                                            onChange={(e) => handleObjectiveChange(index, e.target.value)}
                                                            placeholder={`Objectif ${index + 1}`}
                                                            className="flex-1 rounded-xl"
                                                        />
                                                        {formData.objectives.length > 1 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeObjective(index)}
                                                                className="text-red-500"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                ))}
                                                <Button type="button" variant="outline" size="sm" onClick={addObjective} className="rounded-xl">
                                                    <Plus className="h-4 w-4 mr-1" />
                                                    Ajouter un objectif
                                                </Button>
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="font-medium">Tags</Label>
                                            <TagsManager
                                                tags={formData.tags}
                                                onChange={(tags) => handleChange('tags', tags)}
                                                placeholder="Ex: Innovation, Digital, Éducation..."
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Onglet Contenu */}
                            {activeTab === 'content' && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <FileText className="h-5 w-5 text-[#F13544]" />
                                            Contenu détaillé
                                        </CardTitle>
                                        <CardDescription>Description complète du projet</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-5">
                                        <div>
                                            <Label className="font-medium">Contenu détaillé</Label>
                                            <Textarea
                                                rows={10}
                                                value={formData.content}
                                                onChange={(e) => handleChange('content', e.target.value)}
                                                placeholder="Description complète du projet, méthodologie, résultats attendus..."
                                                className="mt-1.5 rounded-xl resize-none font-mono text-sm"
                                            />
                                            <p className="mt-1 text-xs text-gray-400">
                                                Supporte le format Markdown pour la mise en forme
                                            </p>
                                        </div>

                                        <div className="space-y-4">
                                            <h4 className="text-sm font-semibold text-gray-700">Liens utiles</h4>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <Label className="text-xs text-gray-500">GitHub</Label>
                                                    <div className="relative mt-1">
                                                        <Github className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                        <Input
                                                            value={formData.github}
                                                            onChange={(e) => handleChange('github', e.target.value)}
                                                            placeholder="https://github.com/..."
                                                            className="pl-10 rounded-xl"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <Label className="text-xs text-gray-500">Démo</Label>
                                                    <div className="relative mt-1">
                                                        <Play className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                        <Input
                                                            value={formData.demo}
                                                            onChange={(e) => handleChange('demo', e.target.value)}
                                                            placeholder="https://demo.com"
                                                            className="pl-10 rounded-xl"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <div>
                                                <Label className="text-xs text-gray-500">Lien externe</Label>
                                                <div className="relative mt-1">
                                                    <ExternalLink className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <Input
                                                        value={formData.externalLink}
                                                        onChange={(e) => handleChange('externalLink', e.target.value)}
                                                        placeholder="https://..."
                                                        className="pl-10 rounded-xl"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <Label className="font-medium">Partenaires</Label>
                                            <TagsManager
                                                tags={formData.partners}
                                                onChange={(partners) => handleChange('partners', partners)}
                                                placeholder="Ex: UNESCO, Orange, USAID..."
                                            />
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Onglet Équipe */}
                            {activeTab === 'team' && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Users className="h-5 w-5 text-[#F13544]" />
                                            Équipe projet
                                        </CardTitle>
                                        <CardDescription>Membres de l'équipe impliqués</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-3">
                                            {formData.teamMembers.map((member, index) => (
                                                <div key={index} className="flex gap-3 p-4 bg-gray-50 rounded-xl">
                                                    <div className="flex-1 grid grid-cols-2 gap-3">
                                                        <Input
                                                            value={member.name}
                                                            onChange={(e) => handleTeamMemberChange(index, 'name', e.target.value)}
                                                            placeholder="Nom complet"
                                                            className="rounded-lg"
                                                        />
                                                        <Input
                                                            value={member.role}
                                                            onChange={(e) => handleTeamMemberChange(index, 'role', e.target.value)}
                                                            placeholder="Rôle / Fonction"
                                                            className="rounded-lg"
                                                        />
                                                    </div>
                                                    <div className="flex gap-2">
                                                        <Input
                                                            value={member.linkedin || ''}
                                                            onChange={(e) => handleTeamMemberChange(index, 'linkedin', e.target.value)}
                                                            placeholder="LinkedIn"
                                                            className="w-32 rounded-lg"
                                                        />
                                                        {formData.teamMembers.length > 1 && (
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => removeTeamMember(index)}
                                                                className="text-red-500"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                            <Button type="button" variant="outline" size="sm" onClick={addTeamMember} className="rounded-xl">
                                                <Plus className="h-4 w-4 mr-1" />
                                                Ajouter un membre
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Onglet Média */}
                            {activeTab === 'media' && (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <ImageIcon className="h-5 w-5 text-[#F13544]" />
                                            Médias
                                        </CardTitle>
                                        <CardDescription>Images et visuels du projet</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <ImageUpload
                                            label="Image de couverture"
                                            value={formData.coverImage}
                                            onChange={(url) => handleChange('coverImage', url)}
                                        />
                                        <p className="text-xs text-gray-400 -mt-4">
                                            Image principale qui apparaîtra dans les listes
                                        </p>

                                        <div>
                                            <Label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                                Galerie d'images
                                            </Label>
                                            <div className="mt-2">
                                                <GalleryManager
                                                    images={formData.gallery}
                                                    onChange={(gallery) => handleChange('gallery', gallery)}
                                                />
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Colonne latérale */}
                        <div className="space-y-6">
                            {/* Publication */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                                        <Globe className="h-4 w-4 text-[#F13544]" />
                                        Publication
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium">Publier</p>
                                            <p className="text-xs text-gray-400">Visible par tous</p>
                                        </div>
                                        <Switch
                                            checked={formData.isPublished}
                                            onCheckedChange={(checked) => handleChange('isPublished', checked)}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-sm font-medium">À la une</p>
                                            <p className="text-xs text-gray-400">Mis en avant</p>
                                        </div>
                                        <Switch
                                            checked={formData.isFeatured}
                                            onCheckedChange={(checked) => handleChange('isFeatured', checked)}
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Budget */}
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold flex items-center gap-2">
                                        <DollarSign className="h-4 w-4 text-[#F13544]" />
                                        Budget
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">Ar</span>
                                        <Input
                                            type="number"
                                            value={formData.budget}
                                            onChange={(e) => handleChange('budget', e.target.value)}
                                            placeholder="0"
                                            className="pl-10 rounded-xl"
                                        />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Aperçu */}
                            {formData.title && (
                                <Card className="border-[#F13544]/20 bg-gradient-to-br from-[#F13544]/5 to-transparent">
                                    <CardHeader>
                                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                                            <CheckCircle className="h-4 w-4 text-[#F13544]" />
                                            Aperçu
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Titre</span>
                                            <span className="font-medium">{formData.title || '—'}</span>
                                        </div>
                                        {formData.category && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Catégorie</span>
                                                <span>{CATEGORIES.find(c => c.value === formData.category)?.label || '—'}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Statut</span>
                                            <span>{STATUSES.find(s => s.value === formData.status)?.label || '—'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Publication</span>
                                            <span className={formData.isPublished ? 'text-green-600' : 'text-amber-600'}>
                                                {formData.isPublished ? 'Publié' : 'Brouillon'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Objectifs</span>
                                            <span>{formData.objectives.filter(o => o.trim()).length}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">Membres</span>
                                            <span>{formData.teamMembers.filter(m => m.name.trim()).length}</span>
                                        </div>
                                        {formData.budget && (
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Budget</span>
                                                <span>{parseInt(formData.budget).toLocaleString()} Ar</span>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}