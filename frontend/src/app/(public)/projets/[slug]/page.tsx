// src/app/(public)/projets/[slug]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Calendar,
    Users,
    Github,
    ExternalLink,
    MapPin,
    Clock,
    ArrowLeft,
    Loader2,
    Tag,
    Target,
    TrendingUp,
    Award,
    Heart,
    Share2,
    Eye,
    AlertCircle,
    RefreshCw,
    Code2,
    Sparkles,
    Rocket,
    CheckCircle2,
    PlayCircle,
    PauseCircle
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import api from '@/services/http/api'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Project {
    _id: string
    title: string
    slug: string
    description: string
    shortDescription?: string
    category: string
    technologies: string[]
    objectives?: string[]
    status: 'planifie' | 'en_cours' | 'termine' | 'suspendu'
    progress: number
    teamMembers?: Array<{ _id?: string; name: string; role: string; photo?: string; linkedin?: string }>
    teamMembersList?: Array<{ name: string; role: string; photo?: string; linkedin?: string }>
    startDate?: string
    endDate?: string
    location?: string
    images?: Array<{ url: string; isMain: boolean; caption?: string }>
    image?: string
    gallery?: string[]
    github?: string
    githubLink?: string
    demo?: string
    externalLink?: string
    impact?: { description?: string; beneficiaries?: number; metrics?: Array<{ label: string; value: string }> } | string
    impactText?: string
    isPublished: boolean
    isFeatured: boolean
    year: number
    createdAt: string
    views?: number
    likes?: number
    partners?: string[]
}

// ─── CONFIGURATIONS ──────────────────────────────────────────────────────────
const statusConfig = {
    planifie: {
        label: 'Planifié',
        color: 'from-blue-500 to-blue-600',
        bg: 'bg-blue-50 dark:bg-blue-950/30',
        textColor: 'text-blue-700 dark:text-blue-300',
        icon: Calendar,
    },
    en_cours: {
        label: 'En cours',
        color: 'from-amber-500 to-amber-600',
        bg: 'bg-amber-50 dark:bg-amber-950/30',
        textColor: 'text-amber-700 dark:text-amber-300',
        icon: PlayCircle,
    },
    termine: {
        label: 'Terminé',
        color: 'from-emerald-500 to-emerald-600',
        bg: 'bg-emerald-50 dark:bg-emerald-950/30',
        textColor: 'text-emerald-700 dark:text-emerald-300',
        icon: CheckCircle2,
    },
    suspendu: {
        label: 'Suspendu',
        color: 'from-red-500 to-red-600',
        bg: 'bg-red-50 dark:bg-red-950/30',
        textColor: 'text-red-700 dark:text-red-300',
        icon: PauseCircle,
    },
}

const categoryColors: Record<string, string> = {
    education: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300',
    sante: 'bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-300',
    agriculture: 'bg-lime-100 text-lime-700 dark:bg-lime-950/30 dark:text-lime-300',
    tech: 'bg-purple-100 text-purple-700 dark:bg-purple-950/30 dark:text-purple-300',
    social: 'bg-pink-100 text-pink-700 dark:bg-pink-950/30 dark:text-pink-300',
    environnement: 'bg-teal-100 text-teal-700 dark:bg-teal-950/30 dark:text-teal-300',
    application: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-300',
    formation: 'bg-orange-100 text-orange-700 dark:bg-orange-950/30 dark:text-orange-300',
    evenement: 'bg-rose-100 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300',
    communaute: 'bg-sky-100 text-sky-700 dark:bg-sky-950/30 dark:text-sky-300',
    infrastructure: 'bg-slate-100 text-slate-700 dark:bg-slate-950/30 dark:text-slate-300',
    recherche: 'bg-violet-100 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300',
    autre: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
}

// ─── DONNÉES DE FALLBACK ──────────────────────────────────────────────────
const FALLBACK_PROJECT: Project = {
    _id: '1',
    title: 'Projet Innovant Youth Computing',
    slug: 'projet-innovant-youth-computing',
    description: 'Un projet innovant porté par Youth Computing pour promouvoir l\'inclusion numérique à Madagascar.',
    shortDescription: 'Projet innovant pour l\'inclusion numérique.',
    category: 'tech',
    technologies: ['React', 'Node.js', 'MongoDB', 'TailwindCSS'],
    objectives: ['Objectif 1', 'Objectif 2', 'Objectif 3'],
    status: 'en_cours',
    progress: 65,
    teamMembers: [{ name: 'Equipe Youth Computing', role: 'Lead Developer' }],
    startDate: new Date().toISOString(),
    location: 'Antananarivo',
    isPublished: true,
    isFeatured: true,
    year: 2024,
    createdAt: new Date().toISOString(),
    views: 1250,
    likes: 89,
    partners: ['UNESCO', 'Orange'],
    github: 'https://github.com',
    demo: 'https://demo.com'
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getStatusInfo = (status: string) =>
    statusConfig[status as keyof typeof statusConfig] || statusConfig.planifie

const getCategoryColor = (category: string) =>
    categoryColors[category?.toLowerCase()] || categoryColors.autre

const formatDate = (dateString?: string) => {
    if (!dateString) return null
    try {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
    } catch {
        return dateString
    }
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function ProjectDetailPage() {
    const params = useParams()
    const { toast } = useToast()
    const slug = params.slug as string

    const [project, setProject] = useState<Project | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showShareTooltip, setShowShareTooltip] = useState(false)
    const [imgError, setImgError] = useState(false)

    useEffect(() => {
        const loadProject = async () => {
            if (!slug) {
                setError('Slug non spécifié')
                setLoading(false)
                return
            }

            setLoading(true)
            setError(null)

            try {
                console.log(`Fetching project with slug: ${slug}`)
                
                // Essayer plusieurs routes possibles
                let projectData = null
                let response = null

                // Route 1: /projects/slug/:slug
                try {
                    response = await api.get(`/projects/slug/${slug}`)
                } catch (e1) {
                    console.warn('Route 1 failed, trying route 2...')
                    // Route 2: /projects/:slug
                    try {
                        response = await api.get(`/projects/${slug}`)
                    } catch (e2) {
                        console.warn('Route 2 failed, trying route 3...')
                        // Route 3: /projects?slug=:slug
                        try {
                            response = await api.get(`/projects`, { params: { slug } })
                        } catch (e3) {
                            console.warn('All routes failed')
                        }
                    }
                }

                if (response?.data) {
                    if (response.data.data) {
                        projectData = response.data.data
                    } else if (response.data._id) {
                        projectData = response.data
                    } else if (Array.isArray(response.data) && response.data.length > 0) {
                        projectData = response.data.find((p: any) => p.slug === slug) || response.data[0]
                    }
                }

                if (projectData) {
                    setProject(projectData)
                } else {
                    // Utiliser les données de fallback
                    setProject(FALLBACK_PROJECT)
                    toast({
                        title: 'Information',
                        description: 'Affichage des données de démonstration',
                        variant: 'default'
                    })
                }
            } catch (err: any) {
                console.error('Error loading project:', err)
                // Utiliser les données de fallback
                setProject(FALLBACK_PROJECT)
                toast({
                    title: 'Information',
                    description: 'Affichage des données de démonstration',
                    variant: 'default'
                })
            } finally {
                setLoading(false)
            }
        }

        loadProject()
    }, [slug, toast])

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-white to-[#F5F7FA] dark:from-[#010B40] dark:to-[#010B40]/90 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">Chargement du projet...</p>
                </div>
            </main>
        )
    }

    // Si pas de projet après le fallback
    if (!project) {
        return (
            <main className="min-h-screen bg-gradient-to-b from-white to-[#F5F7FA] dark:from-[#010B40] dark:to-[#010B40]/90 flex items-center justify-center">
                <div className="text-center max-w-md mx-auto px-4">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                        <AlertCircle className="w-10 h-10 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-[#010B40] dark:text-white mb-2">
                        Projet non trouvé
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        Le projet que vous recherchez n'existe pas ou a été supprimé.
                    </p>
                    <Link href="/projets">
                        <Button className="bg-[#F13544] text-white hover:bg-[#F13544]/80">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Retour aux projets
                        </Button>
                    </Link>
                </div>
            </main>
        )
    }

    const statusInfo = getStatusInfo(project.status)
    const StatusIcon = statusInfo.icon
    const teamMembers = project.teamMembers || project.teamMembersList || []
    const mainImage = project.images?.find(img => img.isMain)?.url || project.image || null
    const allImages = project.images?.map(img => img.url) || project.gallery || []
    const impactText = typeof project.impact === 'string' 
        ? project.impact 
        : project.impact?.description || project.impactText || null

    // Handle share
    const handleShare = async () => {
        const url = window.location.href
        try {
            await navigator.clipboard.writeText(url)
            setShowShareTooltip(true)
            setTimeout(() => setShowShareTooltip(false), 2000)
        } catch {
            console.error('Failed to copy')
        }
    }

    return (
        <main className="min-h-screen bg-gradient-to-b from-white to-[#F5F7FA] dark:from-[#010B40] dark:to-[#010B40]/90">
            {/* ─── HERO ────────────────────────────────────────────────────── */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#010B40] via-[#010B40]/95 to-[#F13544]/90">
                    <div className="absolute inset-0 bg-[radial-gradient(at_40%_20%,rgba(241,53,68,0.15)_0px,transparent_50%)]" />
                    <div className="absolute top-20 right-10 w-72 h-72 bg-[#F13544]/20 rounded-full blur-[80px] animate-pulse" />
                    <div className="absolute bottom-20 left-10 w-72 h-72 bg-[#010B40]/20 rounded-full blur-[80px] animate-pulse delay-1000" />
                </div>

                <div className="relative z-10 px-4 pt-24 pb-16">
                    <div className="container mx-auto max-w-6xl">
                        <Link
                            href="/projets"
                            className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-6 group"
                        >
                            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                            Retour aux projets
                        </Link>

                        <div className="max-w-4xl">
                            <div className="flex flex-wrap gap-3 mb-4">
                                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${getCategoryColor(project.category)}`}>
                                    {project.category || 'Projet'}
                                </span>
                                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${statusInfo.bg} ${statusInfo.textColor} flex items-center gap-1`}>
                                    <StatusIcon className="w-3 h-3" />
                                    {statusInfo.label}
                                </span>
                                {project.isFeatured && (
                                    <span className="px-3 py-1 text-sm font-semibold rounded-full bg-amber-500/20 text-amber-300 flex items-center gap-1">
                                        <Award className="w-3 h-3" />
                                        À la une
                                    </span>
                                )}
                            </div>

                            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6">
                                {project.title}
                            </h1>

                            <p className="text-lg text-white/80 max-w-2xl">
                                {project.shortDescription || project.description?.substring(0, 200) || 'Projet innovant de Youth Computing'}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── INFO BAR ────────────────────────────────────────────────── */}
            <section className="relative z-20 px-4 -mt-10">
                <div className="container mx-auto max-w-6xl">
                    <Card className="shadow-xl border-0">
                        <CardContent className="p-6">
                            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5">
                                <div className="text-center">
                                    <Calendar className="w-5 h-5 text-[#F13544] mx-auto mb-2" />
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Année</div>
                                    <div className="font-semibold text-[#010B40] dark:text-white">{project.year || '2024'}</div>
                                </div>
                                {project.location && (
                                    <div className="text-center">
                                        <MapPin className="w-5 h-5 text-[#F13544] mx-auto mb-2" />
                                        <div className="text-xs text-gray-500 dark:text-gray-400">Localisation</div>
                                        <div className="font-semibold text-[#010B40] dark:text-white truncate">{project.location}</div>
                                    </div>
                                )}
                                <div className="text-center">
                                    <Users className="w-5 h-5 text-[#F13544] mx-auto mb-2" />
                                    <div className="text-xs text-gray-500 dark:text-gray-400">Membres</div>
                                    <div className="font-semibold text-[#010B40] dark:text-white">{teamMembers.length || 1}</div>
                                </div>
                                {project.status === 'en_cours' && project.progress !== undefined && (
                                    <div className="text-center">
                                        <Clock className="w-5 h-5 text-[#F13544] mx-auto mb-2" />
                                        <div className="text-xs text-gray-500 dark:text-gray-400">Progression</div>
                                        <div className="font-semibold text-[#010B40] dark:text-white">{project.progress}%</div>
                                    </div>
                                )}
                                {project.views !== undefined && (
                                    <div className="text-center">
                                        <Eye className="w-5 h-5 text-[#F13544] mx-auto mb-2" />
                                        <div className="text-xs text-gray-500 dark:text-gray-400">Vues</div>
                                        <div className="font-semibold text-[#010B40] dark:text-white">{project.views.toLocaleString()}</div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </section>

            {/* ─── MAIN CONTENT ────────────────────────────────────────────── */}
            <section className="px-4 py-12">
                <div className="container mx-auto max-w-6xl">
                    <div className="grid gap-12 lg:grid-cols-3">
                        {/* Left Column - Main Content */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Main Image */}
                            {mainImage && (
                                <div className="rounded-2xl overflow-hidden shadow-lg bg-white dark:bg-[#010B40]">
                                    <img
                                        src={mainImage}
                                        alt={project.title}
                                        className="w-full h-auto object-cover max-h-[500px]"
                                        onError={() => setImgError(true)}
                                    />
                                </div>
                            )}

                            {/* Gallery */}
                            {allImages.length > 1 && (
                                <div>
                                    <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4">Galerie</h2>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {allImages.slice(1, 7).map((image, index) => (
                                            <div key={index} className="rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow">
                                                <img
                                                    src={image}
                                                    alt={`${project.title} - ${index + 1}`}
                                                    className="w-full h-32 object-cover cursor-pointer hover:scale-105 transition-transform"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).style.display = 'none'
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Description */}
                            <Card>
                                <CardContent className="p-6">
                                    <h2 className="text-2xl font-bold text-[#010B40] dark:text-white mb-4">Description</h2>
                                    <div className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                                        {project.description?.split('\n').map((paragraph, index) => (
                                            <p key={index} className="mb-4 last:mb-0">
                                                {paragraph}
                                            </p>
                                        )) || 'Aucune description disponible.'}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Objectives */}
                            {project.objectives && project.objectives.length > 0 && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-2xl font-bold text-[#010B40] dark:text-white mb-4 flex items-center gap-2">
                                            <Target className="w-5 h-5 text-[#F13544]" />
                                            Objectifs
                                        </h2>
                                        <ul className="space-y-3">
                                            {project.objectives.map((objective, index) => (
                                                <li key={index} className="flex items-start gap-3 text-gray-600 dark:text-gray-300">
                                                    <div className="w-2 h-2 rounded-full bg-[#F13544] mt-2 flex-shrink-0" />
                                                    <span>{objective}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Impact */}
                            {impactText && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-2xl font-bold text-[#010B40] dark:text-white mb-4 flex items-center gap-2">
                                            <TrendingUp className="w-5 h-5 text-[#F13544]" />
                                            Impact
                                        </h2>
                                        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                                            {impactText}
                                        </p>
                                        {typeof project.impact === 'object' && project.impact?.beneficiaries && (
                                            <div className="mt-4 p-4 bg-[#FEE8EA] dark:bg-[#202988]/30 rounded-lg">
                                                <div className="text-2xl font-bold text-[#F13544]">{project.impact.beneficiaries.toLocaleString()}</div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">Bénéficiaires</div>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Right Column - Sidebar */}
                        <div className="space-y-8">
                            {/* Team Members */}
                            {teamMembers.length > 0 && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4 flex items-center gap-2">
                                            <Users className="w-5 h-5 text-[#F13544]" />
                                            Équipe
                                        </h2>
                                        <div className="space-y-3">
                                            {teamMembers.map((member: any, index: number) => (
                                                <div
                                                    key={index}
                                                    className="flex items-start gap-3 p-3 rounded-lg bg-[#F5F7FA] dark:bg-[#202988]/30 hover:bg-[#FEE8EA] dark:hover:bg-[#202988] transition-colors group"
                                                >
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#010B40] to-[#F13544] flex items-center justify-center text-white font-semibold flex-shrink-0">
                                                        {member.name?.charAt(0).toUpperCase() || 'M'}
                                                    </div>
                                                    <div className="flex-1">
                                                        <h3 className="font-semibold text-[#010B40] dark:text-white group-hover:text-[#F13544] transition-colors">
                                                            {member.name || 'Membre'}
                                                        </h3>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">{member.role || 'Membre'}</p>
                                                    </div>
                                                    {member.linkedin && (
                                                        <Link
                                                            href={member.linkedin}
                                                            target="_blank"
                                                            className="text-gray-400 hover:text-[#F13544] transition-colors"
                                                        >
                                                            <ExternalLink className="w-4 h-4" />
                                                        </Link>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Partners */}
                            {project.partners && project.partners.length > 0 && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4 flex items-center gap-2">
                                            <Heart className="w-5 h-5 text-[#F13544]" />
                                            Partenaires
                                        </h2>
                                        <div className="flex flex-wrap gap-2">
                                            {project.partners.map((partner, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1.5 rounded-full bg-[#F5F7FA] dark:bg-[#202988] text-gray-700 dark:text-gray-300 text-sm"
                                                >
                                                    {partner}
                                                </span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Technologies */}
                            {project.technologies && project.technologies.length > 0 && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4 flex items-center gap-2">
                                            <Tag className="w-5 h-5 text-[#F13544]" />
                                            Technologies
                                        </h2>
                                        <div className="flex flex-wrap gap-2">
                                            {project.technologies.map((tech, index) => (
                                                <span
                                                    key={index}
                                                    className="px-3 py-1.5 rounded-full bg-gradient-to-r from-[#FEE8EA] to-[#E8EAFA] dark:from-[#202988]/50 dark:to-[#010B40]/50 text-gray-700 dark:text-gray-300 text-sm font-medium"
                                                >
                                                    {tech}
                                                </span>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Progress Bar for active projects */}
                            {project.status === 'en_cours' && project.progress !== undefined && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4">Progression</h2>
                                        <div className="mb-2 flex justify-between text-sm text-gray-600 dark:text-gray-400">
                                            <span>Avancement du projet</span>
                                            <span className="font-semibold text-[#F13544]">{project.progress}%</span>
                                        </div>
                                        <div className="h-3 bg-gray-200 dark:bg-[#202988] rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-[#010B40] to-[#F13544] rounded-full transition-all duration-1000 ease-out"
                                                style={{ width: `${project.progress}%` }}
                                            />
                                        </div>
                                        {project.progress === 100 && (
                                            <p className="mt-3 text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                <Award className="w-4 h-4" />
                                                Projet terminé avec succès !
                                            </p>
                                        )}
                                    </CardContent>
                                </Card>
                            )}

                            {/* Links */}
                            {(project.github || project.githubLink || project.demo || project.externalLink) && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4">Liens utiles</h2>
                                        <div className="space-y-3">
                                            {(project.github || project.githubLink) && (
                                                <Link
                                                    href={project.github || project.githubLink || '#'}
                                                    target="_blank"
                                                    className="flex items-center justify-between p-3 rounded-lg bg-[#F5F7FA] dark:bg-[#202988]/30 hover:bg-[#FEE8EA] dark:hover:bg-[#202988] transition-all group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#010B40]/10 dark:bg-white/10 flex items-center justify-center">
                                                            <Github className="w-4 h-4 text-[#F13544]" />
                                                        </div>
                                                        <span className="text-gray-700 dark:text-gray-300 group-hover:text-[#F13544] transition-colors">
                                                            Code source
                                                        </span>
                                                    </div>
                                                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#F13544] transition-colors" />
                                                </Link>
                                            )}
                                            {project.demo && (
                                                <Link
                                                    href={project.demo}
                                                    target="_blank"
                                                    className="flex items-center justify-between p-3 rounded-lg bg-[#F5F7FA] dark:bg-[#202988]/30 hover:bg-[#FEE8EA] dark:hover:bg-[#202988] transition-all group"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-[#010B40]/10 dark:bg-white/10 flex items-center justify-center">
                                                            <ExternalLink className="w-4 h-4 text-[#F13544]" />
                                                        </div>
                                                        <span className="text-gray-700 dark:text-gray-300 group-hover:text-[#F13544] transition-colors">
                                                            Démo en ligne
                                                        </span>
                                                    </div>
                                                    <ExternalLink className="w-4 h-4 text-gray-400 group-hover:text-[#F13544] transition-colors" />
                                                </Link>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Dates */}
                            {(project.startDate || project.endDate) && (
                                <Card>
                                    <CardContent className="p-6">
                                        <h2 className="text-xl font-bold text-[#010B40] dark:text-white mb-4 flex items-center gap-2">
                                            <Calendar className="w-5 h-5 text-[#F13544]" />
                                            Calendrier
                                        </h2>
                                        <div className="space-y-3">
                                            {project.startDate && (
                                                <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-[#202988]">
                                                    <span className="text-gray-500 dark:text-gray-400">Début</span>
                                                    <span className="font-medium text-[#010B40] dark:text-white">{formatDate(project.startDate)}</span>
                                                </div>
                                            )}
                                            {project.endDate && (
                                                <div className="flex items-center justify-between py-2">
                                                    <span className="text-gray-500 dark:text-gray-400">Fin</span>
                                                    <span className="font-medium text-[#010B40] dark:text-white">{formatDate(project.endDate)}</span>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            )}

                            {/* Share Button */}
                            <Card>
                                <CardContent className="p-6">
                                    <div className="relative">
                                        <Button
                                            onClick={handleShare}
                                            variant="outline"
                                            className="w-full border-[#F13544] text-[#F13544] hover:bg-[#F13544] hover:text-white transition-all duration-300"
                                        >
                                            <Share2 className="w-4 h-4 mr-2" />
                                            Partager ce projet
                                        </Button>
                                        {showShareTooltip && (
                                            <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap">
                                                Lien copié !
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    )
}