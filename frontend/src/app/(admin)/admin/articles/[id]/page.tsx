// src/app/(admin)/admin/articles/[id]/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Save, Globe, Lock, Trash2, Eye } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { articlesService } from '@/services/articles.service'
import type { Article } from '@/types/article.types'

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

export default function EditArticlePage() {
    const params = useParams()
    const router = useRouter()
    const { user } = useAuth()
    const id = params.id as string

    const [article, setArticle] = useState<Article | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        category: '',
        tags: '',
        isPublished: false,
        isFeatured: false,
    })

    // Vérifier que l'ID est valide
    useEffect(() => {
        if (!id || id === 'undefined') {
            toast.error('ID d\'article invalide')
            router.push('/admin/articles')
            return
        }

        const loadArticle = async () => {
            try {
                const data = await articlesService.getArticleById(id)
                setArticle(data)
                setFormData({
                    title: data.title,
                    content: data.content || '',
                    excerpt: data.excerpt || '',
                    category: data.category,
                    tags: data.tags?.join(', ') || '',
                    isPublished: data.isPublished,
                    isFeatured: data.isFeatured,
                })
            } catch (error) {
                console.error('Error loading article:', error)
                toast.error('Article non trouvé')
                router.push('/admin/articles')
            } finally {
                setIsLoading(false)
            }
        }

        loadArticle()
    }, [id, router])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!id || id === 'undefined') {
            toast.error('ID d\'article invalide')
            return
        }

        setIsSaving(true)
        try {
            await articlesService.updateArticle(id, {
                title: formData.title,
                content: formData.content,
                excerpt: formData.excerpt,
                category: formData.category,
                tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag),
                isPublished: formData.isPublished,
                isFeatured: formData.isFeatured,
            })
            toast.success('Article mis à jour')
            router.push('/admin/articles')
        } catch (error) {
            console.error('Error updating article:', error)
            toast.error('Erreur lors de la mise à jour')
        } finally {
            setIsSaving(false)
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
                <div className="w-8 h-8 border-4 rounded-full animate-spin border-[#F13544] border-t-transparent" />
            </div>
        )
    }

    if (!article) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] gap-4">
                <p className="text-gray-500">Article non trouvé</p>
                <Link href="/admin/articles">
                    <Button variant="outline">Retour à la liste</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/admin/articles">
                        <Button variant="ghost" size="sm">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-[#010B40]">Modifier l'article</h1>
                        <p className="text-sm text-gray-500">{article.title}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Link href={`/blog/${article.slug}`} target="_blank">
                        <Button variant="outline">
                            <Eye className="mr-2 h-4 w-4" />
                            Voir sur le site
                        </Button>
                    </Link>
                    <Button onClick={handleSubmit} disabled={isSaving} className="bg-[#F13544] hover:bg-[#F13544]/90">
                        <Save className="mr-2 h-4 w-4" />
                        {isSaving ? 'Enregistrement...' : 'Enregistrer'}
                    </Button>
                </div>
            </div>

            {/* Formulaire */}
            <form onSubmit={handleSubmit} className="space-y-6">
                <Card>
                    <CardContent className="p-6 space-y-4">
                        <div>
                            <Label>Titre</Label>
                            <Input
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                            />
                        </div>

                        <div>
                            <Label>Extrait</Label>
                            <Textarea
                                rows={3}
                                value={formData.excerpt}
                                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                                placeholder="Résumé de l'article..."
                                required
                            />
                        </div>

                        <div>
                            <Label>Contenu</Label>
                            <Textarea
                                rows={15}
                                value={formData.content}
                                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                placeholder="Contenu détaillé de l'article..."
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label>Catégorie</Label>
                                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Sélectionner" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {CATEGORIES.map(cat => (
                                            <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label>Tags</Label>
                                <Input
                                    value={formData.tags}
                                    onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                    placeholder="react, nextjs, typescript"
                                />
                            </div>
                        </div>

                        <div className="flex gap-6">
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={formData.isPublished}
                                    onCheckedChange={(c) => setFormData({ ...formData, isPublished: c })}
                                />
                                <Label>Publié</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Switch
                                    checked={formData.isFeatured}
                                    onCheckedChange={(c) => setFormData({ ...formData, isFeatured: c })}
                                />
                                <Label>À la une</Label>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </form>
        </div>
    )
}