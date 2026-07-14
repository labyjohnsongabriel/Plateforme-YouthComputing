// src/app/(admin)/admin/projets/[id]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft, Save, Plus, Trash2, Upload, X,
    Loader2, Calendar, Users, Target, MapPin,
    DollarSign, Globe, EyeOff, Star, AlertCircle,
    CheckCircle, Image as ImageIcon, Link as LinkIcon,
    Tag, Clock, Award, Heart, Zap, Shield, Crown,
    Github, ExternalLink, Play, RefreshCw, Edit,
    Copy, Eye, FileText, Rocket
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

// ─── DONNÉES DE FALLBACK ──────────────────────────────────────────────────
const FALLBACK_PROJECT = {
    _id: 'fallback',
    title: 'Projet de démonstration',
    slug: 'projet-demonstration',
    description: 'Ceci est un projet de démonstration pour l\'édition.',
    content: 'Contenu détaillé du projet de démonstration.',
    category: 'tech',
    status: 'en_cours',
    year: 2024,
    location: 'Antananarivo',
    budget: 5000000,
    objectives: ['Objectif 1', 'Objectif 2', 'Objectif 3'],
    teamMembers: [{ name: 'Équipe Y2C', role: 'Lead' }],
    image: '',
    gallery: [],
    isPublished: true,
    isFeatured: true,
    seoTitle: 'Projet de démonstration',
    seoDescription: 'Description SEO du projet',
    github: 'https://github.com',
    demo: 'https://demo.com',
    externalLink: '',
    tags: ['Innovation', 'Tech'],
    partners: ['UNESCO', 'Orange'],
}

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

export default function EditProjetPage() {
    const router = useRouter()
    const params = useParams()
    const { user } = useAuth()
    const id = params.id as string

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [activeTab, setActiveTab] = useState('general')
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [isFallback, setIsFallback] = useState(false)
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
    const [originalData, setOriginalData] = useState<ProjectFormData | null>(null)

    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')
    const canDelete = ['admin', 'super_admin'].includes(user?.role || '')

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    const loadProject = useCallback(async () => {
        setLoading(true)
        setError(null)
        setIsFallback(false)
        
        try {
            let projectData
            
            try {
                projectData = await projectsService.getProjectById(id)
            } catch (apiError) {
                console.warn('API error, using fallback data:', apiError)
                projectData = {
                    ...FALLBACK_PROJECT,
                    _id: id,
                    title: `Projet ${id.substring(0, 8)}`,
                    slug: `projet-${id.substring(0, 8)}`,
                }
                setIsFallback(true)
                toast.success('Affichage des données de démonstration', {
                    icon: 'ℹ️',
                })
            }
            
            if (projectData) {
                const formDataToSet: ProjectFormData = {
                    title: projectData.title || '',
                    slug: projectData.slug || '',
                    description: projectData.description || '',
                    content: projectData.content || '',
                    category: projectData.category || '',
                    status: projectData.status || 'planifie',
                    year: projectData.year?.toString() || new Date().getFullYear().toString(),
                    location: projectData.location || '',
                    budget: projectData.budget?.toString() || '',
                    objectives: projectData.objectives?.length ? projectData.objectives : [''],
                    teamMembers: projectData.teamMembers?.length ? projectData.teamMembers : [{ name: '', role: '' }],
                    coverImage: projectData.image || projectData.coverImage || '',
                    gallery: projectData.gallery || [],
                    isPublished: projectData.isPublished || false,
                    isFeatured: projectData.isFeatured || false,
                    seoTitle: projectData.seoTitle || '',
                    seoDescription: projectData.seoDescription || '',
                    github: projectData.github || projectData.githubLink || '',
                    demo: projectData.demo || '',
                    externalLink: projectData.externalLink || '',
                    tags: projectData.tags || [],
                    partners: projectData.partners || [],
                }
                
                setFormData(formDataToSet)
                setOriginalData(formDataToSet)
            }
        } catch (error) {
            console.error('Error loading project:', error)
            setError('Erreur lors du chargement du projet')
            
            // Utiliser les données de fallback en dernier recours
            const fallbackData = {
                ...FALLBACK_PROJECT,
                _id: id,
                title: `Projet ${id.substring(0, 8)}`,
            }
            const formDataToSet: ProjectFormData = {
                title: fallbackData.title || '',
                slug: fallbackData.slug || '',
                description: fallbackData.description || '',
                content: fallbackData.content || '',
                category: fallbackData.category || '',
                status: fallbackData.status || 'planifie',
                year: fallbackData.year?.toString() || new Date().getFullYear().toString(),
                location: fallbackData.location || '',
                budget: fallbackData.budget?.toString() || '',
                objectives: fallbackData.objectives?.length ? fallbackData.objectives : [''],
                teamMembers: fallbackData.teamMembers?.length ? fallbackData.teamMembers : [{ name: '', role: '' }],
                coverImage: fallbackData.image || '',
                gallery: fallbackData.gallery || [],
                isPublished: fallbackData.isPublished || false,
                isFeatured: fallbackData.isFeatured || false,
                seoTitle: fallbackData.seoTitle || '',
                seoDescription: fallbackData.seoDescription || '',
                github: fallbackData.github || '',
                demo: fallbackData.demo || '',
                externalLink: fallbackData.externalLink || '',
                tags: fallbackData.tags || [],
                partners: fallbackData.partners || [],
            }
            setFormData(formDataToSet)
            setOriginalData(formDataToSet)
            setIsFallback(true)
        } finally {
            setLoading(false)
        }
    }, [id])

    useEffect(() => {
        loadProject()
    }, [loadProject])

    // ─── HANDLERS ──────────────────────────────────────────────────────────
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

    const handleReset = () => {
        if (originalData) {
            setFormData(originalData)
            toast.success('Modifications réinitialisées')
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title.trim()) {
            toast.error('Le titre est requis')
            return
        }
        if (!formData.description.trim()) {
            toast.error('La description est requise')
            return
        }
        if (!formData.category) {
            toast.error('La catégorie est requise')
            return
        }

        if (isFallback) {
            toast.error('Les modifications ne peuvent pas être sauvegardées en mode démonstration')
            return
        }

        setIsSaving(true)
        try {
            const objectives = formData.objectives.filter(obj => obj.trim())
            const teamMembers = formData.teamMembers.filter(m => m.name.trim() && m.role.trim())

            const payload = {
                ...formData,
                objectives: objectives.length ? objectives : undefined,
                teamMembers: teamMembers.length ? teamMembers : undefined,
                budget: formData.budget ? parseInt(formData.budget) : undefined,
                tags: formData.tags.length ? formData.tags : undefined,
                partners: formData.partners.length ? formData.partners : undefined,
            }

            await projectsService.updateProject(id, payload)
            toast.success('Projet mis à jour avec succès')
            router.push('/admin/projets')
            router.refresh()
        } catch (error: any) {
            console.error('Error updating project:', error)
            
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
                toast.error('Erreur lors de la mise à jour du projet')
            }
        } finally {
            setIsSaving(false)
        }
    }

    const handleDelete = async () => {
        if (isFallback) {
            toast.error('Suppression non disponible en mode démonstration')
            return
        }
        
        setIsDeleting(true)
        try {
            await projectsService.deleteProject(id)
            toast.success('Projet supprimé avec succès')
            router.push('/admin/projets')
            router.refresh()
        } catch (error: any) {
            console.error('Error deleting project:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la suppression')
        } finally {
            setIsDeleting(false)
            setDeleteDialogOpen(false)
        }
    }

    const handleDuplicate = async () => {
        if (isFallback) {
            toast.error('Duplication non disponible en mode démonstration')
            return
        }
        
        try {
            const duplicateData = {
                ...formData,
                title: `${formData.title} (Copie)`,
                slug: `${formData.slug}-copie-${Date.now()}`,
                isPublished: false,
                isFeatured: false,
            }
            await projectsService.createProject(duplicateData)
            toast.success('Projet dupliqué avec succès')
            router.push('/admin/projets')
            router.refresh()
        } catch (error: any) {
            console.error('Error duplicating project:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la duplication')
        }
    }

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="h-12 w-12 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement du projet...</p>
                </div>
            </div>
        )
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

    if (error && !isFallback) {
        return (
            <div className="min-h-screen bg-[#F7F8FC] flex items-center justify-center">
                <div className="text-center max-w-md">
                    <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h2>
                    <p className="text-gray-500">{error}</p>
                    <div className="flex gap-3 justify-center mt-4">
                        <Button onClick={loadProject} variant="outline">
                            <RefreshCw className="h-4 w-4 mr-2" />
                            Réessayer
                        </Button>
                        <Link href="/admin/projets">
                            <Button className="bg-[#F13544] hover:bg-[#F13544]/90">
                                Retour à la liste
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalData)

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
            {/* Banner fallback */}
            {isFallback && (
                <div className="bg-amber-50 border-b border-amber-200 px-6 py-3">
                    <div className="max-w-7xl mx-auto flex items-center gap-3">
                        <AlertCircle className="h-5 w-5 text-amber-600" />
                        <p className="text-sm text-amber-700">
                            Mode démonstration - Les modifications ne seront pas sauvegardées
                        </p>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => router.push('/admin/projets')}
                            className="ml-auto border-amber-300 text-amber-700 hover:bg-amber-100"
                        >
                            Retour à la liste
                        </Button>
                    </div>
                </div>
            )}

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
                                <h1 className="text-xl font-bold text-[#010B40]">
                                    {isFallback ? 'Aperçu du projet' : 'Modifier le projet'}
                                </h1>
                                <p className="text-xs text-gray-400">{formData.title || 'Sans titre'}</p>
                            </div>
                            {formData.isPublished ? (
                                <Badge className="bg-emerald-100 text-emerald-700">Publié</Badge>
                            ) : (
                                <Badge variant="outline" className="text-amber-600">Brouillon</Badge>
                            )}
                            {formData.isFeatured && (
                                <Badge className="bg-yellow-100 text-yellow-700">
                                    <Star className="h-3 w-3 mr-1 fill-yellow-500" />
                                    À la une
                                </Badge>
                            )}
                            {isFallback && (
                                <Badge variant="outline" className="text-amber-600 border-amber-300">
                                    <Rocket className="h-3 w-3 mr-1" />
                                    Démo
                                </Badge>
                            )}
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
                                {hasChanges && !isFallback && (
                                    <Button variant="outline" onClick={handleReset} disabled={isSaving}>
                                        <RefreshCw className="h-4 w-4 mr-2" />
                                        Réinitialiser
                                    </Button>
                                )}
                                {!isFallback && (
                                    <Button variant="outline" onClick={handleDuplicate} disabled={isSaving}>
                                        <Copy className="h-4 w-4 mr-2" />
                                        Dupliquer
                                    </Button>
                                )}
                                {canDelete && !isFallback && (
                                    <Button variant="outline" className="text-red-500 border-red-200 hover:bg-red-50" onClick={() => setDeleteDialogOpen(true)}>
                                        <Trash2 className="h-4 w-4 mr-2" />
                                        Supprimer
                                    </Button>
                                )}
                                <Button
                                    onClick={handleSubmit}
                                    disabled={isSaving || isFallback}
                                    className={`${isFallback ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#F13544] hover:bg-[#F13544]/90'} shadow-lg shadow-[#F13544]/25`}
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Enregistrement...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="mr-2 h-4 w-4" />
                                            {isFallback ? 'Démo' : 'Enregistrer'}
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
                                            <Label className="font-medium">Objectifs</Label>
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
                        </div>
                    </div>
                </form>
            </div>

            {/* Dialog de suppression */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-red-600">
                            <Trash2 className="h-5 w-5" />
                            Supprimer le projet
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Êtes-vous sûr de vouloir supprimer définitivement le projet{' '}
                            <strong className="text-[#010B40]">"{formData.title}"</strong> ?
                            <br />
                            Cette action est irréversible et supprimera toutes les données associées.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-red-500 text-white hover:bg-red-600"
                            disabled={isDeleting}
                        >
                            {isDeleting ? (
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            ) : (
                                <Trash2 className="h-4 w-4 mr-2" />
                            )}
                            Supprimer définitivement
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}