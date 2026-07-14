// src/app/(admin)/admin/articles/nouveau/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, Eye, Globe, Lock, Star, Tag, Calendar, Image as ImageIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import articlesService from '@/services/articles.service'

// Configuration des catégories
const CATEGORIES = [
    { value: 'actualite', label: 'Actualités' },
    { value: 'evenement', label: 'Événements' },
    { value: 'ressource', label: 'Ressources' },
    { value: 'tutoriel', label: 'Tutoriels' },
    { value: 'annonce', label: 'Annonces' },
    { value: 'formation', label: 'Formations' },
    { value: 'communaute', label: 'Communauté' },
    { value: 'autre', label: 'Autre' },
]

interface ArticleForm {
    title: string
    content: string
    excerpt: string
    category: string
    tags: string
    isPublished: boolean
    isFeatured: boolean
}

export default function NewArticlePage() {
    const router = useRouter()
    const { user } = useAuth()
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formData, setFormData] = useState<ArticleForm>({
        title: '',
        content: '',
        excerpt: '',
        category: '',
        tags: '',
        isPublished: false,
        isFeatured: false,
    })
    const [errors, setErrors] = useState<Partial<ArticleForm>>({})

    const validateForm = (): boolean => {
        const newErrors: Partial<ArticleForm> = {}

        if (!formData.title.trim()) {
            newErrors.title = 'Le titre est requis'
        } else if (formData.title.length < 3) {
            newErrors.title = 'Le titre doit contenir au moins 3 caractères'
        } else if (formData.title.length > 200) {
            newErrors.title = 'Le titre ne peut pas dépasser 200 caractères'
        }

        if (!formData.content.trim()) {
            newErrors.content = 'Le contenu est requis'
        } else if (formData.content.length < 50) {
            newErrors.content = 'Le contenu doit contenir au moins 50 caractères'
        }

        if (!formData.excerpt.trim()) {
            newErrors.excerpt = 'Un extrait est requis'
        } else if (formData.excerpt.length > 500) {
            newErrors.excerpt = "L'extrait ne peut pas dépasser 500 caractères"
        }

        if (!formData.category) {
            newErrors.category = 'La catégorie est requise'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!validateForm()) {
            toast.error('Veuillez corriger les erreurs dans le formulaire')
            return
        }

        setIsSubmitting(true)

        try {
            const articleData = {
                title: formData.title,
                content: formData.content,
                excerpt: formData.excerpt,
                category: formData.category,
                tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
                isPublished: formData.isPublished,
                isFeatured: formData.isFeatured,
            }

            const article = await articlesService.createArticle(articleData)

            toast.success(formData.isPublished ? 'Article publié avec succès' : 'Brouillon sauvegardé')

            if (formData.isPublished) {
                router.push('/admin/articles')
            } else {
                router.push(`/admin/articles/${article._id}`)
            }
        } catch (error: any) {
            console.error('Error creating article:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la création de l\'article')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleSaveDraft = async () => {
        setIsSubmitting(true)

        try {
            const articleData = {
                title: formData.title || 'Nouveau brouillon',
                content: formData.content || '',
                excerpt: formData.excerpt || '',
                category: formData.category || 'autre',
                tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
                isPublished: false,
                isFeatured: false,
            }

            const article = await articlesService.createArticle(articleData)

            toast.success('Brouillon sauvegardé')
            router.push(`/admin/articles/${article._id}`)
        } catch (error: any) {
            console.error('Error saving draft:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de la sauvegarde du brouillon')
        } finally {
            setIsSubmitting(false)
        }
    }

    const canPublish = ['admin', 'super_admin', 'editor'].includes(user?.role || '')

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.back()}
                        className="text-gray-500"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Retour
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-[#010B40]">Nouvel article</h1>
                        <p className="mt-1 text-gray-500">Créez un nouvel article pour le blog</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        onClick={handleSaveDraft}
                        disabled={isSubmitting}
                    >
                        <Save className="w-4 h-4 mr-2" />
                        Sauvegarder brouillon
                    </Button>
                    {canPublish && (
                        <Button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className="bg-[#F13544] hover:bg-[#F13544]/90 text-white"
                        >
                            <Globe className="w-4 h-4 mr-2" />
                            Publier
                        </Button>
                    )}
                </div>
            </div>

            {/* Formulaire */}
            <form onSubmit={handleSubmit}>
                <div className="grid gap-6 lg:grid-cols-3">
                    {/* Colonne principale */}
                    <div className="space-y-6 lg:col-span-2">
                        {/* Titre */}
                        <Card>
                            <CardContent className="p-6">
                                <label className="block mb-2 text-sm font-semibold text-gray-700">
                                    Titre de l'article <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    placeholder="Titre accrocheur pour votre article..."
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className={errors.title ? 'border-red-500' : ''}
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-red-500">{errors.title}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-400">
                                    {formData.title.length}/200 caractères
                                </p>
                            </CardContent>
                        </Card>

                        {/* Contenu */}
                        <Card>
                            <CardContent className="p-6">
                                <label className="block mb-2 text-sm font-semibold text-gray-700">
                                    Contenu <span className="text-red-500">*</span>
                                </label>
                                <Textarea
                                    placeholder="Rédigez votre article ici..."
                                    rows={20}
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    className={`font-mono ${errors.content ? 'border-red-500' : ''}`}
                                />
                                {errors.content && (
                                    <p className="mt-1 text-xs text-red-500">{errors.content}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-400">
                                    {formData.content.length} caractères
                                </p>
                            </CardContent>
                        </Card>

                        {/* Extrait */}
                        <Card>
                            <CardContent className="p-6">
                                <label className="block mb-2 text-sm font-semibold text-gray-700">
                                    Extrait <span className="text-red-500">*</span>
                                </label>
                                <Textarea
                                    placeholder="Résumé de l'article pour l'aperçu..."
                                    rows={4}
                                    value={formData.excerpt}
                                    onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                    className={errors.excerpt ? 'border-red-500' : ''}
                                />
                                {errors.excerpt && (
                                    <p className="mt-1 text-xs text-red-500">{errors.excerpt}</p>
                                )}
                                <p className="mt-2 text-xs text-gray-400">
                                    {formData.excerpt.length}/500 caractères
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Publication */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Publication</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Globe className="w-4 h-4 text-gray-500" />
                                        <Label htmlFor="published">Publier immédiatement</Label>
                                    </div>
                                    <Switch
                                        id="published"
                                        checked={formData.isPublished}
                                        onCheckedChange={(checked) => setFormData({ ...formData, isPublished: checked })}
                                        disabled={!canPublish}
                                    />
                                </div>

                                {canPublish && (
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Star className="w-4 h-4 text-gray-500" />
                                            <Label htmlFor="featured">Mettre en avant</Label>
                                        </div>
                                        <Switch
                                            id="featured"
                                            checked={formData.isFeatured}
                                            onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Catégorie */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Catégorie</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Select
                                    value={formData.category}
                                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                                >
                                    <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                                        <SelectValue placeholder="Sélectionner une catégorie" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map((cat) => (
                                            <SelectItem key={cat.value} value={cat.value}>
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                {errors.category && (
                                    <p className="mt-1 text-xs text-red-500">{errors.category}</p>
                                )}
                            </CardContent>
                        </Card>

                        {/* Tags */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Tags</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <Input
                                    placeholder="react, nextjs, typescript"
                                    value={formData.tags}
                                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                />
                                <p className="mt-2 text-xs text-gray-400">
                                    Séparez les tags par des virgules
                                </p>
                            </CardContent>
                        </Card>

                        {/* Preview */}
                        {formData.title && formData.excerpt && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">Aperçu</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-2">
                                        <h3 className="font-bold text-[#010B40] line-clamp-2">
                                            {formData.title}
                                        </h3>
                                        <p className="text-sm text-gray-600 line-clamp-3">
                                            {formData.excerpt}
                                        </p>
                                        <div className="flex items-center gap-2 pt-2">
                                            <Badge variant="outline">
                                                {CATEGORIES.find(c => c.value === formData.category)?.label || 'Non catégorisé'}
                                            </Badge>
                                            {formData.isPublished && (
                                                <Badge variant="success">Publié</Badge>
                                            )}
                                            {formData.isFeatured && (
                                                <Badge variant="warning">À la une</Badge>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </form>
        </div>
    )
}