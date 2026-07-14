// src/app/(public)/projets/page.tsx
'use client'

import { useState, useMemo, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Search, Github, ExternalLink, Calendar, Users, Heart,
  ChevronRight, Sparkles, Rocket, Code2, Activity, X,
  Clock, TrendingUp, MapPin, Loader2, Filter, Grid3x3, List,
  Award, Eye, Star, Zap, Shield, Globe, Target, Coffee,
  Smartphone, Laptop, Database, Cloud, Layers, BarChart3,
  CheckCircle2, PlayCircle, PauseCircle, AlertCircle,
  Ticket, Video, MessageCircle, Share2, ArrowRight
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import ImageWithFallback from '@/components/common/ImageWithFallback'
import api from '@/services/http/api'
import { useToast } from '@/hooks/use-toast'
import { eventsService } from '@/services/events.service'
import type { Event } from '@/types/event.types'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Project {
  _id: string
  title: string
  category: string
  description: string
  shortDescription?: string
  technologies: string[]
  status: 'planifie' | 'en_cours' | 'termine' | 'suspendu'
  progress?: number
  teamMembers?: Array<{ name: string; role: string; photo?: string; avatar?: string }>
  teamMembersList?: Array<{ name: string; role: string; photo?: string; avatar?: string }>
  startDate?: string
  endDate?: string
  location?: string
  image?: string
  images?: Array<{ url: string; isMain: boolean }>
  slug: string
  github?: string
  githubLink?: string
  demo?: string
  impact?: string | {
    description?: string
    beneficiaries?: number
    metrics?: Array<{ label: string; value: string }>
    sdg?: string[]
  }
  impactText?: string
  isFeatured: boolean
  isPublished: boolean
  year?: number
  views?: number
  likes?: number
  tags?: string[]
}

// ─── CONFIGURATIONS ──────────────────────────────────────────────────────────
const statusConfig = {
  planifie: {
    label: 'Planifié',
    icon: Calendar,
    color: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    textColor: 'text-blue-700 dark:text-blue-300',
    borderColor: 'border-blue-200 dark:border-blue-800'
  },
  en_cours: {
    label: 'En cours',
    icon: PlayCircle,
    color: 'from-amber-500 to-amber-600',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    textColor: 'text-amber-700 dark:text-amber-300',
    borderColor: 'border-amber-200 dark:border-amber-800'
  },
  termine: {
    label: 'Terminé',
    icon: CheckCircle2,
    color: 'from-emerald-500 to-emerald-600',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    textColor: 'text-emerald-700 dark:text-emerald-300',
    borderColor: 'border-emerald-200 dark:border-emerald-800'
  },
  suspendu: {
    label: 'Suspendu',
    icon: PauseCircle,
    color: 'from-red-500 to-red-600',
    bg: 'bg-red-50 dark:bg-red-950/30',
    textColor: 'text-red-700 dark:text-red-300',
    borderColor: 'border-red-200 dark:border-red-800'
  },
}

const eventTypeConfig: Record<string, { label: string; icon: any; color: string }> = {
  conference: { label: 'Conférence', icon: Video, color: '#3B82F6' },
  atelier: { label: 'Atelier', icon: Users, color: '#10B981' },
  formation: { label: 'Formation', icon: GraduationCap, color: '#8B5CF6' },
  meetup: { label: 'Meetup', icon: MessageCircle, color: '#F59E0B' },
  hackathon: { label: 'Hackathon', icon: Code2, color: '#EF4444' },
  webinaire: { label: 'Webinaire', icon: Video, color: '#06B6D4' },
  autre: { label: 'Autre', icon: Calendar, color: '#6B7280' },
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function BookOpen(props: any) { 
  return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg> 
}

function GraduationCap(props: any) {
  return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
}

const getCategoryInfo = (category: string) => {
  const lowerCat = category?.toLowerCase() || 'autre'
  const config: Record<string, { icon: any; color: string; bg: string; description: string }> = {
    'education': { icon: BookOpen, color: '#2563eb', bg: '#dbeafe', description: 'Solutions éducatives innovantes' },
    'sante': { icon: Activity, color: '#059669', bg: '#d1fae5', description: 'Technologies pour la santé' },
    'agriculture': { icon: TrendingUp, color: '#d97706', bg: '#fef3c7', description: 'Innovations agricoles' },
    'tech': { icon: Zap, color: '#7c3aed', bg: '#ede9fe', description: 'Solutions technologiques' },
    'social': { icon: Users, color: '#16a34a', bg: '#dcfce7', description: 'Impact social' },
    'environnement': { icon: Heart, color: '#0891b2', bg: '#cffafe', description: 'Durabilité environnementale' },
    'application': { icon: Smartphone, color: '#db2777', bg: '#fce7f3', description: 'Applications mobiles' },
    'formation': { icon: Award, color: '#8b5cf6', bg: '#ede9fe', description: 'Programmes de formation' },
    'evenement': { icon: Calendar, color: '#ea580c', bg: '#ffedd5', description: 'Événements et conférences' },
    'communaute': { icon: Globe, color: '#0284c7', bg: '#e0f2fe', description: 'Initiatives communautaires' },
    'infrastructure': { icon: Layers, color: '#4f46e5', bg: '#e0e7ff', description: 'Infrastructures numériques' },
    'recherche': { icon: BarChart3, color: '#0d9488', bg: '#ccfbf1', description: 'Recherche et innovation' },
  }
  return config[lowerCat] || {
    icon: Sparkles,
    color: '#6b7280',
    bg: '#f3f4f6',
    description: 'Projet innovant'
  }
}

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// EventCard
function EventCard({ event, index }: { event: Event; index: number }) {
  const typeConfig = eventTypeConfig[event.eventType || 'autre'] || eventTypeConfig.autre
  const TypeIcon = typeConfig.icon
  const eventDate = new Date(event.date)
  const isPast = eventDate < new Date()
  const isToday = eventDate.toDateString() === new Date().toDateString()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="group"
    >
      <Link href={`/evenements/${event.slug}`}>
        <Card className="overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 h-full">
          <div className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${typeConfig.color}15` }}>
                  <TypeIcon className="w-4 h-4" style={{ color: typeConfig.color }} />
                </div>
                <Badge className="text-xs" style={{ backgroundColor: `${typeConfig.color}15`, color: typeConfig.color, border: 'none' }}>
                  {typeConfig.label}
                </Badge>
              </div>
              {event.isFeatured && (
                <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">
                  <Star className="w-3 h-3 mr-1 fill-yellow-500" />
                  À la une
                </Badge>
              )}
            </div>

            <h3 className="font-bold text-[#010B40] dark:text-white group-hover:text-[#F13544] transition-colors line-clamp-1">
              {event.title}
            </h3>

            <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-2 mb-4">
              {event.shortDescription || event.description?.substring(0, 80) || 'Description à venir...'}
            </p>

            <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 flex-shrink-0" />
                <span>
                  {new Date(event.date).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                  {event.startTime && ` à ${event.startTime}`}
                </span>
              </div>
              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>{event.location.city || event.location.address || 'Lieu à définir'}</span>
                </div>
              )}
              {event.maxParticipants && (
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 flex-shrink-0" />
                  <span>{event.currentParticipants || 0}/{event.maxParticipants} participants</span>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
              <span className={`text-xs font-medium ${isPast ? 'text-gray-400' : isToday ? 'text-[#F13544]' : 'text-emerald-600'}`}>
                {isPast ? 'Passé' : isToday ? "Aujourd'hui" : 'À venir'}
              </span>
              <Button variant="ghost" size="sm" className="text-[#F13544]">
                Voir détails
                <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  )
}

// EventSkeleton
function EventSkeleton() {
  return (
    <Card className="overflow-hidden border border-gray-100 animate-pulse">
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gray-200" />
            <div className="w-20 h-6 bg-gray-200 rounded-full" />
          </div>
          <div className="w-16 h-6 bg-gray-200 rounded-full" />
        </div>
        <div className="w-3/4 h-6 bg-gray-200 rounded mb-2" />
        <div className="w-full h-4 bg-gray-200 rounded mb-1" />
        <div className="w-2/3 h-4 bg-gray-200 rounded mb-4" />
        <div className="space-y-2">
          <div className="w-1/2 h-4 bg-gray-200 rounded" />
          <div className="w-1/3 h-4 bg-gray-200 rounded" />
        </div>
        <div className="mt-4 pt-3 border-t border-gray-200 flex justify-between">
          <div className="w-16 h-4 bg-gray-200 rounded" />
          <div className="w-20 h-8 bg-gray-200 rounded" />
        </div>
      </div>
    </Card>
  )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function ProjetsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [eventsLoading, setEventsLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState('Tous')
  const [selectedStatus, setSelectedStatus] = useState<string>('Tous')
  const [searchTerm, setSearchTerm] = useState('')
  const [isSearchFocused, setIsSearchFocused] = useState(false)
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'progress'>('recent')
  const { toast } = useToast()

  // Charger les projets
  useEffect(() => {
    const loadProjects = async () => {
      setLoading(true)
      try {
        const response = await api.get('/projects', {
          params: {
            isPublished: true,
            limit: 100
          }
        })

        let projectsData = []
        if (response.data?.data) {
          projectsData = response.data.data
        } else if (Array.isArray(response.data)) {
          projectsData = response.data
        } else if (response.data?.projects) {
          projectsData = response.data.projects
        } else {
          projectsData = []
        }

        setProjects(projectsData.length > 0 ? projectsData : fallbackProjects)
      } catch (error) {
        console.error('Error loading projects:', error)
        setProjects(fallbackProjects)
        toast({
          title: 'Information',
          description: 'Affichage des projets de démonstration',
          variant: 'default'
        })
      } finally {
        setLoading(false)
      }
    }
    loadProjects()
  }, [toast])

  // Charger les événements
  useEffect(() => {
    const loadEvents = async () => {
      setEventsLoading(true)
      try {
        const response = await eventsService.getUpcomingEvents(6)
        setEvents(response || [])
      } catch (error) {
        console.error('Error loading events:', error)
        // Données de fallback pour les événements
        setEvents([])
      } finally {
        setEventsLoading(false)
      }
    }
    loadEvents()
  }, [])

  // ─── DONNÉES DE FALLBACK PROJETS ────────────────────────────────────────
  const fallbackProjects: Project[] = [
    {
      _id: '1',
      title: 'Plateforme E-Learning Innovante',
      category: 'education',
      description: 'Une plateforme de formation en ligne complète pour les jeunes à Madagascar, offrant des cours interactifs et des certifications reconnues.',
      shortDescription: 'Plateforme de formation en ligne pour les jeunes malgaches.',
      technologies: ['React', 'Node.js', 'MongoDB', 'TailwindCSS'],
      status: 'en_cours',
      progress: 65,
      teamMembers: [{ name: 'Team Youth Computing', role: 'Lead Developer' }],
      startDate: '2024-01-15',
      location: 'Antananarivo',
      slug: 'e-learning-platform',
      github: 'https://github.com',
      impact: { beneficiaries: 500, description: '+500 étudiants formés' },
      isFeatured: true,
      isPublished: true,
      tags: ['Éducation', 'Digital', 'Formation'],
      views: 1250,
      likes: 89
    },
    {
      _id: '2',
      title: 'Santé Connect',
      category: 'sante',
      description: 'Application de télémédecine innovante connectant les patients des zones rurales aux professionnels de santé.',
      shortDescription: 'Télémédecine pour les zones rurales.',
      technologies: ['Flutter', 'Firebase', 'TensorFlow', 'WebRTC'],
      status: 'termine',
      progress: 100,
      teamMembers: [{ name: 'Health Tech Team', role: 'Project Lead' }],
      startDate: '2023-09-01',
      endDate: '2024-02-28',
      location: 'National',
      slug: 'sante-connect',
      github: 'https://github.com',
      demo: 'https://demo.com',
      impact: { beneficiaries: 2000, description: '+2000 consultations à distance' },
      isFeatured: false,
      isPublished: true,
      tags: ['Santé', 'Mobile', 'IA'],
      views: 3420,
      likes: 234
    },
    {
      _id: '3',
      title: 'AgriTech Madagascar',
      category: 'agriculture',
      description: 'Solution IoT pour l\'agriculture de précision, aidant les agriculteurs à optimiser leurs rendements.',
      shortDescription: 'IoT pour l\'agriculture de précision.',
      technologies: ['IoT', 'Python', 'React Native', 'TensorFlow'],
      status: 'en_cours',
      progress: 45,
      teamMembers: [{ name: 'AgriTech Team', role: 'Technical Lead' }],
      startDate: '2024-03-01',
      location: 'Régions rurales',
      slug: 'agritech-madagascar',
      impact: { beneficiaries: 1000, description: '+1000 agriculteurs aidés' },
      isFeatured: true,
      isPublished: true,
      tags: ['Agriculture', 'IoT', 'Durabilité'],
      views: 890,
      likes: 67
    }
  ]

  // ─── FILTRES ET TRI ──────────────────────────────────────────────────────
  const categories = useMemo(() => {
    const categoryMap = new Map<string, number>()
    projects.forEach(project => {
      if (project.category) {
        categoryMap.set(project.category, (categoryMap.get(project.category) || 0) + 1)
      }
    })
    const all = { name: 'Tous', icon: Grid3x3, count: projects.length, color: '#F13544' }
    const cats = Array.from(categoryMap.entries()).map(([name, count]) => ({
      name,
      icon: getCategoryInfo(name).icon,
      count,
      color: getCategoryInfo(name).color
    }))
    return [all, ...cats]
  }, [projects])

  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects.filter(project => {
      const matchesCategory = selectedCategory === 'Tous' || project.category === selectedCategory
      const matchesStatus = selectedStatus === 'Tous' || project.status === selectedStatus
      const matchesSearch = searchTerm === '' ||
        project.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.shortDescription?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        project.technologies?.some(tech => tech.toLowerCase().includes(searchTerm.toLowerCase())) ||
        project.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))

      return matchesCategory && matchesStatus && matchesSearch && project.isPublished === true
    })

    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => (b.views || 0) - (a.views || 0))
        break
      case 'progress':
        filtered.sort((a, b) => (b.progress || 0) - (a.progress || 0))
        break
      default:
        filtered.sort((a, b) => new Date(b.startDate || 0).getTime() - new Date(a.startDate || 0).getTime())
    }

    return filtered
  }, [projects, selectedCategory, selectedStatus, searchTerm, sortBy])

  // ─── STATISTIQUES ──────────────────────────────────────────────────────
  const featuredProjects = projects.filter(p => p.isFeatured && p.isPublished)
  const activeProjects = projects.filter(p => p.status === 'en_cours' && p.isPublished)
  const completedProjects = projects.filter(p => p.status === 'termine' && p.isPublished)

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('Tous')
    setSelectedStatus('Tous')
    setSortBy('recent')
    toast({
      title: 'Filtres réinitialisés',
      description: 'Tous les projets sont maintenant affichés',
      variant: 'default'
    })
  }

  const stats = {
    total: projects.length,
    active: activeProjects.length,
    completed: completedProjects.length,
    teamMembers: projects.reduce((acc, p) => {
      let count = 0
      if (p.teamMembers) count += p.teamMembers.length
      if (p.teamMembersList) count += p.teamMembersList.length
      return acc + count
    }, 0),
    beneficiaries: projects.reduce((acc, p) => {
      if (p.impact && typeof p.impact === 'object' && p.impact.beneficiaries) {
        return acc + p.impact.beneficiaries
      }
      return acc
    }, 0)
  }

  // ─── RENDER ──────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#010B40] dark:to-[#010B40]/90 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-[#F13544]/20 rounded-full blur-3xl animate-pulse" />
            <Loader2 className="relative w-16 h-16 animate-spin text-[#F13544] mx-auto mb-4" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 font-medium">Chargement des projets innovants...</p>
          <p className="text-sm text-gray-400 mt-2">Découvrez nos initiatives</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-[#010B40] dark:via-[#010B40]/95 dark:to-[#010B40]/90">
      {/* ─── HERO ────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#010B40] via-[#010B40] to-[#F13544]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#F13544]/30 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#010B40]/50 via-transparent to-transparent" />

          <div className="absolute inset-0 overflow-hidden">
            {[...Array(30)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white/20 rounded-full"
                initial={{
                  x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1000),
                  y: Math.random() * 600,
                  opacity: 0
                }}
                animate={{
                  y: [null, -100, -200],
                  opacity: [0, 0.5, 0]
                }}
                transition={{
                  duration: Math.random() * 4 + 3,
                  repeat: Infinity,
                  delay: Math.random() * 5
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 px-4 pt-24 pb-16 lg:pt-32 lg:pb-24">
          <div className="container mx-auto max-w-7xl">
            <motion.div
              variants={fadeInUp}
              initial="initial"
              animate="animate"
              className="max-w-4xl mx-auto text-center text-white"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="inline-flex items-center gap-2 px-4 py-2 mb-6 border rounded-full bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 transition-all duration-300 cursor-pointer"
              >
                <Rocket className="w-4 h-4 text-[#F13544]" />
                <span className="text-sm font-ubuntu">Innovation & Impact Social</span>
                <Sparkles className="w-3 h-3 text-yellow-300" />
              </motion.div>

              <motion.h1
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold font-ubuntu mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <span className="bg-gradient-to-r from-white via-white to-[#F13544]/80 bg-clip-text text-transparent">
                  Nos Projets Innovants
                </span>
              </motion.h1>

              <motion.p
                className="max-w-2xl mx-auto text-lg text-gray-200 md:text-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Des initiatives concrètes pour un impact durable à Madagascar
              </motion.p>

              <motion.div
                className="flex flex-wrap justify-center gap-6 mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-xl font-bold">{stats.beneficiaries.toLocaleString()}+</div>
                    <div className="text-xs text-white/60">Bénéficiaires</div>
                  </div>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-xl font-bold">{stats.total}</div>
                    <div className="text-xs text-white/60">Projets réalisés</div>
                  </div>
                </div>
                <div className="w-px h-10 bg-white/20" />
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-xl font-bold">{stats.teamMembers}+</div>
                    <div className="text-xs text-white/60">Talents impliqués</div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-12 text-gray-50 dark:text-[#010B40] fill-current" preserveAspectRatio="none" viewBox="0 0 1440 74">
            <path d="M0,64L80,58.7C160,53,320,43,480,42.7C640,43,800,53,960,58.7C1120,64,1280,64,1360,64L1440,64L1440,74L1360,74C1280,74,1120,74,960,74C800,74,640,74,480,74C320,74,160,74,80,74L0,74Z" />
          </svg>
        </div>
      </section>

      {/* ─── STATS CARDS ────────────────────────────────────────────────────── */}
      <section className="relative z-20 px-4 -mt-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4 md:grid-cols-4"
          >
            {[
              { label: 'Projets', value: stats.total, icon: Rocket, color: 'text-[#F13544]', change: '+12%' },
              { label: 'En cours', value: stats.active, icon: PlayCircle, color: 'text-amber-500', change: '+3' },
              { label: 'Terminés', value: stats.completed, icon: CheckCircle2, color: 'text-emerald-500', change: '+8' },
              { label: 'Membres', value: stats.teamMembers, icon: Users, color: 'text-blue-500', change: '+15%' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                whileHover={{ y: -5, scale: 1.02 }}
                className="group"
              >
                <div className="bg-white dark:bg-[#010B40]/80 backdrop-blur-sm rounded-2xl p-5 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-[#202988]">
                  <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${stat.color.replace('text', 'bg')}/10 mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <div className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">{stat.label}</div>
                  <div className="text-xs text-green-500 font-medium">{stat.change}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── PROJET À LA UNE ────────────────────────────────────────────────── */}
      {featuredProjects.length > 0 && !searchTerm && selectedCategory === 'Tous' && (
        <section className="px-4 py-12">
          <div className="container mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white flex items-center gap-3">
                <div className="p-2 rounded-xl bg-[#FEE8EA]">
                  <Sparkles className="w-5 h-5 text-[#F13544]" />
                </div>
                Projet à la une
              </h2>
              <p className="text-gray-500 mt-2">Découvrez notre projet phare qui fait la différence</p>
            </motion.div>

            <FeaturedProjectCard project={featuredProjects[0]} />
          </div>
        </section>
      )}

      {/* ─── ÉVÉNEMENTS ────────────────────────────────────────────────────── */}
      {events.length > 0 && !searchTerm && (
        <section className="px-4 py-12 bg-gray-50/50 dark:bg-[#010B40]/30">
          <div className="container mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-8"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-[#FEE8EA] dark:bg-[#202988]">
                    <Calendar className="w-5 h-5 text-[#F13544]" />
                  </div>
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white">
                      Événements à venir
                    </h2>
                    <p className="text-gray-500 mt-1">Participez à nos prochains événements</p>
                  </div>
                </div>
                <Link href="/evenements">
                  <Button variant="ghost" className="text-[#F13544]">
                    Voir tous
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </motion.div>

            {eventsLoading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <EventSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {events.slice(0, 3).map((event, index) => (
                  <EventCard key={event._id} event={event} index={index} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* ─── FILTRES ────────────────────────────────────────────────────────── */}
      <section className="sticky top-0 z-20 bg-white/95 dark:bg-[#010B40]/95 backdrop-blur-md border-b border-gray-100 dark:border-[#202988] shadow-sm">
        <div className="px-4 py-4">
          <div className="container mx-auto max-w-7xl">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex-1 overflow-x-auto scrollbar-hide">
                <div className="flex gap-2 min-w-max pb-2">
                  {categories.map(cat => {
                    const isActive = selectedCategory === cat.name
                    const Icon = cat.icon
                    return (
                      <motion.button
                        key={cat.name}
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap ${isActive
                            ? 'text-white shadow-md'
                            : 'bg-gray-100 dark:bg-[#010B40] text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#202988]'
                          }`}
                        style={isActive ? { backgroundColor: cat.color || '#F13544' } : {}}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Icon className="w-4 h-4" />
                        {cat.name}
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-gray-200 dark:bg-[#202988] text-gray-500'
                          }`}>
                          {cat.count}
                        </span>
                      </motion.button>
                    )
                  })}
                </div>
              </div>

              <div className="flex gap-2">
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-[#202988] bg-white dark:bg-[#010B40] text-sm focus:outline-none focus:ring-2 focus:ring-[#F13544]"
                >
                  <option value="Tous">Tous les statuts</option>
                  <option value="planifie">Planifiés</option>
                  <option value="en_cours">En cours</option>
                  <option value="termine">Terminés</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3 py-2 rounded-xl border border-gray-200 dark:border-[#202988] bg-white dark:bg-[#010B40] text-sm focus:outline-none focus:ring-2 focus:ring-[#F13544]"
                >
                  <option value="recent">📅 Les plus récents</option>
                  <option value="popular">🔥 Les plus populaires</option>
                  <option value="progress">📊 Progression</option>
                </select>

                <div className="flex gap-1 p-1 bg-gray-100 dark:bg-[#010B40] rounded-xl">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-[#202988] shadow-sm text-[#F13544]' : 'text-gray-400'
                      }`}
                  >
                    <Grid3x3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-[#202988] shadow-sm text-[#F13544]' : 'text-gray-400'
                      }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>

                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden p-2 rounded-xl bg-gray-100 dark:bg-[#010B40]"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </div>

            <AnimatePresence>
              {(showFilters || searchTerm) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-gray-100 dark:border-[#202988]"
                >
                  <div className="relative">
                    <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${isSearchFocused ? 'text-[#F13544]' : 'text-gray-400'}`} />
                    <input
                      type="text"
                      placeholder="Rechercher par titre, technologie, tag..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setIsSearchFocused(false)}
                      className="w-full py-3 pl-10 pr-10 rounded-xl border border-gray-200 dark:border-[#202988] bg-white dark:bg-[#010B40] text-gray-800 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#F13544] focus:border-transparent transition-all"
                    />
                    {searchTerm && (
                      <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                        <X className="w-4 h-4 text-gray-400 hover:text-[#F13544] transition-colors" />
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {(selectedCategory !== 'Tous' || selectedStatus !== 'Tous' || searchTerm) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 flex flex-wrap gap-2 items-center"
              >
                <span className="text-xs text-gray-500">Filtres actifs :</span>
                {selectedCategory !== 'Tous' && (
                  <Badge variant="secondary" className="gap-1">
                    {selectedCategory}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategory('Tous')} />
                  </Badge>
                )}
                {selectedStatus !== 'Tous' && (
                  <Badge variant="secondary" className="gap-1">
                    {statusConfig[selectedStatus as keyof typeof statusConfig]?.label || selectedStatus}
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedStatus('Tous')} />
                  </Badge>
                )}
                {searchTerm && (
                  <Badge variant="secondary" className="gap-1">
                    "{searchTerm}"
                    <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchTerm('')} />
                  </Badge>
                )}
                <button
                  onClick={resetFilters}
                  className="text-xs text-[#F13544] hover:underline ml-2"
                >
                  Tout effacer
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* ─── PROJETS ────────────────────────────────────────────────────────── */}
      <section className="px-4 py-12 pb-20">
        <div className="container mx-auto max-w-7xl">
          <AnimatePresence mode="wait">
            {filteredAndSortedProjects.length === 0 ? (
              <motion.div
                key="empty"
                variants={fadeInScale}
                initial="initial"
                animate="animate"
                exit="initial"
                className="py-32 text-center bg-white dark:bg-[#010B40]/30 rounded-3xl"
              >
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gray-100 dark:bg-[#202988] flex items-center justify-center">
                  <Search className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-[#010B40] dark:text-white mb-2">
                  Aucun projet trouvé
                </h3>
                <p className="text-gray-500 mb-6">
                  Aucun projet ne correspond à vos critères de recherche
                </p>
                <Button onClick={resetFilters} className="bg-[#F13544] hover:bg-[#F13544]/80">
                  <X className="w-4 h-4 mr-2" />
                  Réinitialiser les filtres
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="content"
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className={`grid gap-6 ${viewMode === 'grid'
                    ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3'
                    : 'grid-cols-1'
                  }`}
              >
                {filteredAndSortedProjects.map((project, index) => (
                  viewMode === 'grid' ? (
                    <ProjectCard key={project._id} project={project} index={index} />
                  ) : (
                    <ProjectListItem key={project._id} project={project} index={index} />
                  )
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* ─── CTA ────────────────────────────────────────────────────────────── */}
      <section className="relative px-4 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#010B40] via-[#010B40]/95 to-[#F13544]/90">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#F13544]/30 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#010B40]/50 via-transparent to-transparent" />
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl" />
          </div>
        </div>

        <div className="container relative z-10 max-w-4xl mx-auto text-center text-white">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center justify-center w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-sm shadow-lg">
              <Rocket className="w-12 h-12" />
            </div>

            <h2 className="mb-4 text-3xl md:text-4xl lg:text-5xl font-bold font-ubuntu">
              Vous avez une idée de projet ?
            </h2>

            <p className="max-w-2xl mx-auto mb-8 text-lg text-white/80">
              Proposez votre projet innovant et rejoignez notre écosystème pour le concrétiser.
              Ensemble, créons un impact durable à Madagascar.
            </p>

            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/contact">
                  <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-xl px-8 py-6 text-lg">
                    <Sparkles className="w-5 h-5 mr-2" />
                    Proposer un projet
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/partenariat">
                  <Button variant="outline" className="text-white border-2 border-white hover:bg-white/10 px-8 py-6 text-lg">
                    <Users className="w-5 h-5 mr-2" />
                    Devenir partenaire
                  </Button>
                </Link>
              </motion.div>
            </div>

            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-white/60">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Accompagnement personnalisé</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                <span>Expertise technique</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>Réseau de partenaires</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  )
}

// ─── COMPOSANTS PROJETS ──────────────────────────────────────────────────────

function FeaturedProjectCard({ project }: { project: Project }) {
  const catInfo = getCategoryInfo(project.category)
  const StatusIcon = statusConfig[project.status]?.icon || PlayCircle
  const impactText = typeof project.impact === 'string'
    ? project.impact
    : project.impact?.description || (project.impact?.beneficiaries ? `+${project.impact.beneficiaries} bénéficiaires` : null)

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      whileHover={{ y: -5 }}
    >
      <Link href={`/projets/${project.slug}`}>
        <Card className="overflow-hidden shadow-2xl hover:shadow-3xl transition-all duration-500 group border-0">
          <div className="grid lg:grid-cols-2">
            <div className="relative h-80 lg:h-full bg-gradient-to-br from-[#E8EAFA] to-[#FEE8EA] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-10 group-hover:opacity-75 transition-opacity duration-500" />

              <div className="absolute inset-0">
                <ImageWithFallback
                  src={project.image || (project.images?.find(img => img.isMain)?.url) || DEFAULT_IMAGE}
                  alt={project.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>

              <div className="relative z-20 flex flex-col items-center justify-center h-full p-8 text-center">
                <div className="w-28 h-28 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 border border-white/20 shadow-2xl group-hover:scale-110 transition-transform duration-300">
                  <catInfo.icon className="w-12 h-12 text-white" />
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-[#F13544] text-white border-0 px-3 py-1">
                    Projet phare
                  </Badge>
                  {project.status && (
                    <Badge className={`${statusConfig[project.status]?.bg} ${statusConfig[project.status]?.textColor} border-0`}>
                      <StatusIcon className="w-3 h-3 mr-1" />
                      {statusConfig[project.status]?.label}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="absolute bottom-4 left-4 z-20 flex gap-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
                  <Eye className="w-3 h-3" />
                  {(project.views || 0).toLocaleString()}
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
                  <Heart className="w-3 h-3" />
                  {project.likes || 0}
                </div>
              </div>
            </div>

            <div className="p-8 lg:p-10">
              <div className="flex items-center gap-2 mb-4">
                <Badge style={{ backgroundColor: catInfo.bg, color: catInfo.color }} className="border-0">
                  <catInfo.icon className="w-3 h-3 mr-1" />
                  {project.category}
                </Badge>
              </div>

              <h2 className="text-2xl lg:text-3xl font-bold text-[#010B40] dark:text-white mb-4 group-hover:text-[#F13544] transition-colors">
                {project.title}
              </h2>

              <p className="mb-6 text-gray-600 dark:text-gray-300 leading-relaxed">
                {project.shortDescription || project.description}
              </p>

              {project.status === 'en_cours' && project.progress !== undefined && (
                <div className="mb-6">
                  <div className="flex justify-between mb-2 text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Progression du projet</span>
                    <span className="font-semibold text-[#F13544]">{project.progress}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 dark:bg-[#202988] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-[#010B40] to-[#F13544] rounded-full"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${project.progress}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                    />
                  </div>
                </div>
              )}

              {project.technologies && project.technologies.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.technologies.slice(0, 4).map((tech, i) => (
                    <span key={i} className="px-2.5 py-1 text-xs rounded-full bg-gray-100 dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                      {tech}
                    </span>
                  ))}
                  {project.technologies.length > 4 && (
                    <span className="px-2.5 py-1 text-xs rounded-full bg-gray-100 dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                      +{project.technologies.length - 4}
                    </span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-3 gap-4 mb-6 p-4 rounded-xl bg-gray-50 dark:bg-[#010B40]/50">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#F13544]">
                    {getTeamMembersCount(project)}
                  </div>
                  <div className="text-xs text-gray-500">Membres</div>
                </div>
                {project.startDate && (
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[#F13544]">
                      {formatDateShort(project.startDate)}
                    </div>
                    <div className="text-xs text-gray-500">Début</div>
                  </div>
                )}
                {impactText && (
                  <div className="text-center">
                    <div className="text-lg font-bold text-[#F13544] truncate">
                      {getShortImpact(impactText)}
                    </div>
                    <div className="text-xs text-gray-500">Impact</div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-3">
                <Button className="bg-[#F13544] text-white hover:bg-[#F13544]/80 shadow-lg">
                  Découvrir le projet
                  <ChevronRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
                {(project.demo || project.github || project.githubLink) && (
                  <Link href={project.demo || project.github || project.githubLink || '#'} target="_blank"
                    className="p-2.5 rounded-xl border border-gray-200 dark:border-[#202988] hover:border-[#F13544] hover:bg-[#F13544]/5 transition-all">
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  )
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const catInfo = getCategoryInfo(project.category)
  const StatusIcon = statusConfig[project.status]?.icon || PlayCircle
  const impactShort = getImpactShortValue(project)

  return (
    <motion.div
      variants={fadeInUp}
      custom={index}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full overflow-hidden transition-all duration-300 shadow-lg hover:shadow-2xl group border-0">
        <div className="relative h-56 overflow-hidden">
          <div
            className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
            style={{ background: `linear-gradient(135deg, ${catInfo.bg} 0%, ${catInfo.bg} 100%)` }}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <catInfo.icon className="w-16 h-16 opacity-30" style={{ color: catInfo.color }} />
            </div>
          </div>

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10" />

          <div className="absolute z-20 top-4 left-4 flex gap-2">
            <Badge style={{ backgroundColor: catInfo.bg, color: catInfo.color }} className="border-0 backdrop-blur-sm">
              <catInfo.icon className="w-3 h-3 mr-1" />
              {project.category}
            </Badge>
          </div>

          <div className="absolute z-20 top-4 right-4">
            <Badge className={`${statusConfig[project.status]?.bg} ${statusConfig[project.status]?.textColor} border-0 backdrop-blur-sm`}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusConfig[project.status]?.label}
            </Badge>
          </div>

          <div className="absolute bottom-4 left-4 z-20 flex gap-2">
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs">
              <Eye className="w-3 h-3" />
              {(project.views || 0).toLocaleString()}
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs">
              <Heart className="w-3 h-3" />
              {project.likes || 0}
            </div>
          </div>

          {project.image && (
            <div className="absolute inset-0 z-0">
              <ImageWithFallback
                src={project.image}
                alt={project.title}
                fill
                className="object-cover opacity-60 group-hover:opacity-100 transition-opacity duration-500"
              />
            </div>
          )}
        </div>

        <CardContent className="p-6">
          <h3 className="text-xl font-bold text-[#010B40] dark:text-white mb-2 group-hover:text-[#F13544] transition-colors line-clamp-1">
            {project.title}
          </h3>

          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
            {project.shortDescription || project.description}
          </p>

          {project.technologies && project.technologies.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4">
              {project.technologies.slice(0, 3).map((tech, i) => (
                <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                  {tech}
                </span>
              ))}
              {project.technologies.length > 3 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-gray-100 dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                  +{project.technologies.length - 3}
                </span>
              )}
            </div>
          )}

          {project.status === 'en_cours' && project.progress !== undefined && (
            <div className="mb-4">
              <div className="flex justify-between mb-1 text-xs">
                <span className="text-gray-500">Progression</span>
                <span className="text-[#F13544] font-semibold">{project.progress}%</span>
              </div>
              <div className="h-1.5 bg-gray-200 dark:bg-[#202988] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#010B40] to-[#F13544] rounded-full transition-all duration-500"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mb-5 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              <span>{getTeamMembersCount(project)}</span>
            </div>
            {project.startDate && (
              <div className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDateShort(project.startDate)}</span>
              </div>
            )}
            {impactShort && (
              <div className="flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span className="text-xs">{impactShort}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Link href={`/projets/${project.slug}`} className="flex-1">
              <Button variant="outline" className="w-full border-[#F13544] text-[#F13544] hover:bg-[#F13544] hover:text-white transition-all duration-300">
                En savoir plus
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            {(project.demo || project.github || project.githubLink) && (
              <Link href={project.demo || project.github || project.githubLink || '#'} target="_blank"
                className="p-2 rounded-lg border border-gray-200 dark:border-[#202988] hover:border-[#F13544] hover:bg-[#F13544]/5 transition-all">
                <ExternalLink className="w-4 h-4" />
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

function ProjectListItem({ project, index }: { project: Project; index: number }) {
  const catInfo = getCategoryInfo(project.category)
  const StatusIcon = statusConfig[project.status]?.icon || PlayCircle

  return (
    <motion.div variants={fadeInUp} whileHover={{ x: 5 }}>
      <Link href={`/projets/${project.slug}`}>
        <Card className="overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl">
          <div className="p-5">
            <div className="flex flex-col md:flex-row gap-5">
              <div className="md:w-48 h-32 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-[#E8EAFA] to-[#FEE8EA] flex items-center justify-center">
                <catInfo.icon className="w-8 h-8 opacity-50" style={{ color: catInfo.color }} />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge style={{ backgroundColor: catInfo.bg, color: catInfo.color }} className="border-0">
                    <catInfo.icon className="w-3 h-3 mr-1" />
                    {project.category}
                  </Badge>
                  <Badge className={`${statusConfig[project.status]?.bg} ${statusConfig[project.status]?.textColor} border-0`}>
                    <StatusIcon className="w-3 h-3 mr-1" />
                    {statusConfig[project.status]?.label}
                  </Badge>
                </div>

                <h3 className="text-lg font-bold text-[#010B40] dark:text-white mb-2 group-hover:text-[#F13544] transition-colors">
                  {project.title}
                </h3>

                <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-3">
                  {project.shortDescription || project.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                  <div className="flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    <span>{getTeamMembersCount(project)} membres</span>
                  </div>
                  {project.startDate && (
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDateShort(project.startDate)}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span>{(project.views || 0).toLocaleString()} vues</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center">
                <Button variant="ghost" className="text-[#F13544]">
                  Voir
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    </motion.div>
  )
}

// ─── FONCTIONS UTILITAIRES ──────────────────────────────────────────────────

function getTeamMembersCount(project: Project): number {
  let count = 0
  if (project.teamMembers && Array.isArray(project.teamMembers)) {
    count += project.teamMembers.length
  }
  if (project.teamMembersList && Array.isArray(project.teamMembersList)) {
    count += project.teamMembersList.length
  }
  return count || 1
}

function getImpactShortValue(project: Project): string | null {
  if (!project.impact) return null

  if (typeof project.impact === 'string') {
    const match = project.impact.match(/\+?\d+(?:\.\d+)?[kK]?/)
    if (match) return match[0]
    return project.impact.split(' ').slice(0, 2).join(' ')
  }

  if (project.impact.beneficiaries) {
    return `+${project.impact.beneficiaries}`
  }

  if (project.impact.metrics && project.impact.metrics.length > 0) {
    return project.impact.metrics[0].value
  }

  if (project.impact.description) {
    const match = project.impact.description.match(/\+?\d+(?:\.\d+)?[kK]?/)
    if (match) return match[0]
    return project.impact.description.substring(0, 15)
  }

  return null
}

function getShortImpact(text: string): string {
  const match = text.match(/\+?\d+(?:\.\d+)?[kK]?/)
  if (match) return match[0]
  return text.length > 15 ? text.substring(0, 15) + '...' : text
}

function formatDateShort(dateString?: string): string {
  if (!dateString) return 'N/A'
  try {
    return new Date(dateString).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
  } catch {
    return 'N/A'
  }
}

// ─── CONSTANTES ──────────────────────────────────────────────────────────────

const DEFAULT_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23010B40;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23F13544;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='400' height='300' fill='url(%23grad)'/%3E%3Ccircle cx='200' cy='150' r='60' fill='white' opacity='0.1'/%3E%3Ctext x='200' y='280' text-anchor='middle' font-family='Arial' font-size='16' fill='white' opacity='0.6'%3EProjet Youth Computing%3C/text%3E%3C/svg%3E"

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1] }
}

const fadeInScale = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  transition: { duration: 0.5 }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
}