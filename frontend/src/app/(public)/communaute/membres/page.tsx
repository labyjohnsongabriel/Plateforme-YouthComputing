// src/app/(public)/communaute/page.tsx
'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Users,
  MessageCircle,
  Calendar,
  Award,  
  Heart,
  MapPin,
  Briefcase,
  Code,
  Search,
  Sparkles,
  TrendingUp,
  UserPlus,
  Clock,
  Github,
  Linkedin,
  Twitter,
  ChevronRight,
  Video,
  Star,
  Loader2,
  AlertCircle,
  Mail,
  X,
  Filter,
  LayoutGrid,
  List,
  ChevronDown,
  Eye,
  ThumbsUp,
  Share2,
  BookOpen,
  Zap,
  Shield,
  Globe,
  Target,
  Coffee,
  Smartphone,
  Laptop,
  Database,
  Cloud
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import api from '@/services/http/api'
import { useToast } from '@/hooks/use-toast'

// Types améliorés
interface Member {
  _id: string
  firstName: string
  lastName: string
  email: string
  role: string
  title?: string
  bio?: string
  avatar?: string
  location?: string
  skills?: string[]
  socialLinks?: {
    linkedin?: string
    github?: string
    twitter?: string
    website?: string
  }
  isActive: boolean
  isFounder?: boolean
  isMentor?: boolean
  joinedAt: string
  contributions?: number
  projectsCount?: number
  badges?: string[]
}

interface Event {
  _id: string
  title: string
  description: string
  type: string
  category: string
  location: string
  startDate: string
  endDate: string
  maxParticipants?: number
  currentParticipants?: number
  isFree: boolean
  isPublished: boolean
  isFeatured: boolean
  image?: string
  speaker?: string
  tags?: string[]
}

interface Discussion {
  _id: string
  title: string
  author: {
    _id: string
    firstName: string
    lastName: string
    avatar?: string
  }
  category: string
  replies: number
  views: number
  likes: number
  lastActivity: string
  createdAt: string
  isPinned?: boolean
  isSolved?: boolean
}

// Données mockées améliorées
const mockDiscussions: Discussion[] = [
  {
    _id: '1',
    title: 'Comment débuter en développement web ?',
    author: { _id: '1', firstName: 'Jean', lastName: 'Rakoto' },
    replies: 12,
    views: 89,
    likes: 34,
    lastActivity: '2h ago',
    category: 'Développement',
    createdAt: new Date().toISOString(),
    isPinned: true
  },
  {
    _id: '2',
    title: 'Les meilleures ressources pour apprendre Python',
    author: { _id: '2', firstName: 'Marie', lastName: 'Randria' },
    replies: 8,
    views: 67,
    likes: 23,
    lastActivity: '1d ago',
    category: 'Programmation',
    createdAt: new Date().toISOString()
  },
  {
    _id: '3',
    title: 'Opportunités de stage dans le numérique à Madagascar',
    author: { _id: '3', firstName: 'Pierre', lastName: 'Andriamihaja' },
    replies: 15,
    views: 124,
    likes: 56,
    lastActivity: '3h ago',
    category: 'Carrière',
    createdAt: new Date().toISOString()
  },
  {
    _id: '4',
    title: 'Retour d\'expérience : Ma reconversion réussie dans la tech',
    author: { _id: '4', firstName: 'Sophie', lastName: 'Razafy' },
    replies: 23,
    views: 256,
    likes: 89,
    lastActivity: '5h ago',
    category: 'Témoignage',
    createdAt: new Date().toISOString(),
    isSolved: true
  },
  {
    _id: '5',
    title: 'Les frameworks JavaScript à apprendre en 2025',
    author: { _id: '5', firstName: 'Hery', lastName: 'Ravelo' },
    replies: 34,
    views: 342,
    likes: 127,
    lastActivity: '1h ago',
    category: 'Développement',
    createdAt: new Date().toISOString()
  }
]

const mockEvents: Event[] = [
  {
    _id: '1',
    title: 'Hackathon Inclusif Madagascar 2025',
    description: 'Un week-end de collaboration intense pour créer des solutions innovantes aux défis locaux. Prix à gagner : 5 000 000 Ar',
    type: 'physique',
    category: 'Hackathon',
    location: 'Antananarivo',
    startDate: new Date(2025, 1, 15).toISOString(),
    endDate: new Date(2025, 1, 17).toISOString(),
    maxParticipants: 100,
    currentParticipants: 67,
    isFree: true,
    isPublished: true,
    isFeatured: true,
    speaker: 'Équipe Youth Computing',
    tags: ['Innovation', 'Tech', 'Prix']
  },
  {
    _id: '2',
    title: 'Meetup Tech : React et Next.js',
    description: 'Conférences et ateliers pratiques sur les dernières tendances technologiques avec des experts internationaux.',
    type: 'en_ligne',
    category: 'Meetup',
    location: 'En ligne',
    startDate: new Date(2025, 2, 20).toISOString(),
    endDate: new Date(2025, 2, 20).toISOString(),
    maxParticipants: 500,
    currentParticipants: 342,
    isFree: true,
    isPublished: true,
    isFeatured: false,
    speaker: 'Jean Dupont - Expert React',
    tags: ['React', 'Next.js', 'Web']
  },
  {
    _id: '3',
    title: 'Workshop Data Science & IA',
    description: 'Introduction pratique à l\'intelligence artificielle et au machine learning avec Python.',
    type: 'physique',
    category: 'Workshop',
    location: 'Antsiranana',
    startDate: new Date(2025, 2, 25).toISOString(),
    endDate: new Date(2025, 2, 26).toISOString(),
    maxParticipants: 50,
    currentParticipants: 28,
    isFree: false,
    isPublished: true,
    isFeatured: false,
    speaker: 'Dr. Sarah Rakoto',
    tags: ['IA', 'Python', 'Data']
  }
]

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1] }
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function CommunautePage() {
  const [activeTab, setActiveTab] = useState('members')
  const [members, setMembers] = useState<Member[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [discussions, setDiscussions] = useState<Discussion[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSkill, setSelectedSkill] = useState<string>('all')
  const [selectedLocation, setSelectedLocation] = useState<string>('all')
  const [selectedRole, setSelectedRole] = useState<string>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)
  const { toast } = useToast()

  // Extraire les compétences, localisations et rôles uniques
  const allSkills = useMemo(() => {
    const skills = new Set<string>()
    members.forEach(member => {
      member.skills?.forEach(skill => skills.add(skill))
    })
    return Array.from(skills).sort()
  }, [members])

  const allLocations = useMemo(() => {
    const locations = new Set<string>()
    members.forEach(member => {
      if (member.location) locations.add(member.location)
    })
    return Array.from(locations).sort()
  }, [members])

  const allRoles = useMemo(() => {
    const roles = new Set<string>()
    members.forEach(member => {
      if (member.role) roles.add(member.role)
      if (member.title) roles.add(member.title)
    })
    return Array.from(roles).sort()
  }, [members])

  // Charger les membres
  const loadMembers = useCallback(async () => {
    try {
      const response = await api.get('/team', {
        params: { isActive: true, limit: 50 }
      })
      const membersData = response.data?.data || []
      setMembers(membersData)
    } catch (error) {
      console.error('Error loading members:', error)
      // Données mockées pour le développement
      setMembers([])
      toast({
        title: 'Information',
        description: 'Utilisation des données de démonstration.',
        variant: 'default'
      })
    }
  }, [toast])

  // Charger les événements
  const loadEvents = useCallback(async () => {
    try {
      const response = await api.get('/activities', {
        params: { isPublished: true, limit: 20 }
      })
      const eventsData = response.data?.data || []
      setEvents(eventsData.length > 0 ? eventsData : mockEvents)
    } catch (error) {
      console.error('Error loading events:', error)
      setEvents(mockEvents)
    }
  }, [])

  // Charger les discussions
  const loadDiscussions = useCallback(async () => {
    try {
      const response = await api.get('/forum/discussions', {
        params: { limit: 10 }
      })
      const discussionsData = response.data?.data || []
      setDiscussions(discussionsData.length > 0 ? discussionsData : mockDiscussions)
    } catch (error) {
      console.error('Error loading discussions:', error)
      setDiscussions(mockDiscussions)
    }
  }, [])

  // Charger toutes les données
  useEffect(() => {
    const loadAllData = async () => {
      setLoading(true)
      await Promise.all([
        loadMembers(),
        loadEvents(),
        loadDiscussions()
      ])
      setLoading(false)
    }
    loadAllData()
  }, [loadMembers, loadEvents, loadDiscussions])

  // Filtrer les membres
  const filteredMembers = useMemo(() => {
    let filtered = [...members]

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(member =>
        `${member.firstName} ${member.lastName}`.toLowerCase().includes(term) ||
        member.title?.toLowerCase().includes(term) ||
        member.bio?.toLowerCase().includes(term) ||
        member.skills?.some(skill => skill.toLowerCase().includes(term))
      )
    }

    if (selectedSkill !== 'all') {
      filtered = filtered.filter(member =>
        member.skills?.some(skill => skill === selectedSkill)
      )
    }

    if (selectedLocation !== 'all') {
      filtered = filtered.filter(member => member.location === selectedLocation)
    }

    if (selectedRole !== 'all') {
      filtered = filtered.filter(member => 
        member.role === selectedRole || member.title === selectedRole
      )
    }

    return filtered
  }, [members, searchTerm, selectedSkill, selectedLocation, selectedRole])

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedSkill('all')
    setSelectedLocation('all')
    setSelectedRole('all')
  }

  const featuredEvents = events.filter(e => e.isFeatured)
  const upcomingEvents = events.filter(e => !e.isFeatured)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatMemberName = (member: Member) => {
    return `${member.firstName || ''} ${member.lastName || ''}`.trim()
  }

  const getMemberInitials = (member: Member) => {
    return `${member.firstName?.charAt(0) || ''}${member.lastName?.charAt(0) || ''}`.toUpperCase()
  }

  const stats = {
    members: members.length || 523,
    events: events.length,
    discussions: discussions.length,
    skills: allSkills.length,
    mentors: members.filter(m => m.isMentor).length || 24
  }

  if (loading && members.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-[#010B40] via-[#010B40] to-[#F13544] flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="absolute inset-0 bg-[#F13544]/20 rounded-full blur-3xl animate-pulse" />
            <Loader2 className="relative w-16 h-16 animate-spin text-[#F13544] mx-auto mb-4" />
          </div>
          <p className="text-white/80 font-medium">Chargement de la communauté...</p>
          <p className="text-white/60 text-sm mt-2">Préparez-vous à découvrir notre écosystème</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-[#010B40] dark:via-[#010B40]/95 dark:to-[#010B40]/90">
      {/* Hero Section avec animation avancée */}
      <section className="relative overflow-hidden">
        {/* Background animé */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#010B40] via-[#010B40] to-[#F13544]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#F13544]/30 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#010B40]/50 via-transparent to-transparent" />
          
          {/* Particules animées */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-white/20 rounded-full"
                initial={{ 
                  x: Math.random() * window.innerWidth,
                  y: Math.random() * 600,
                  opacity: 0
                }}
                animate={{
                  y: [null, -100, -200],
                  opacity: [0, 1, 0]
                }}
                transition={{
                  duration: Math.random() * 3 + 2,
                  repeat: Infinity,
                  delay: Math.random() * 5
                }}
              />
            ))}
          </div>
        </div>

        <div className="relative z-10 px-4 pt-24 pb-20">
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
                <Users className="w-4 h-4 text-[#F13544]" />
                <span className="text-sm font-ubuntu">Communauté Vibrante & Inclusive</span>
                <Sparkles className="w-3 h-3 text-yellow-300" />
              </motion.div>

              <motion.h1 
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold font-ubuntu mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <span className="bg-gradient-to-r from-white via-white to-[#F13544]/80 bg-clip-text text-transparent">
                  Notre Communauté
                </span>
              </motion.h1>
              
              <motion.p 
                className="max-w-2xl mx-auto text-lg text-gray-200 md:text-xl"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Rejoignez plus de <span className="font-bold text-[#F13544]">{stats.members.toLocaleString()}</span> passionnés du numérique 
                et participez à l'aventure Youth Computing
              </motion.p>

              <motion.div 
                className="flex flex-wrap justify-center gap-4 mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <Button className="bg-white text-[#010B40] hover:bg-white/90 hover:scale-105 transition-all duration-300 shadow-lg">
                  <UserPlus className="w-4 h-4 mr-2" />
                  Rejoindre maintenant
                </Button>
                <Button variant="outline" className="text-white border-white hover:bg-white/10 hover:scale-105 transition-all duration-300">
                  <Video className="w-4 h-4 mr-2" />
          Découvrir en vidéo
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Vague décorative */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-12 text-gray-50 dark:text-[#010B40] fill-current" preserveAspectRatio="none" viewBox="0 0 1440 74">
            <path d="M0,64L80,58.7C160,53,320,43,480,42.7C640,43,800,53,960,58.7C1120,64,1280,64,1360,64L1440,64L1440,74L1360,74C1280,74,1120,74,960,74C800,74,640,74,480,74C320,74,160,74,80,74L0,74Z"/>
          </svg>
        </div>
      </section>

      {/* Stats Section avec animations */}
      <section className="relative z-20 px-4 -mt-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            className="grid grid-cols-2 gap-4 md:grid-cols-5"
          >
            {[
              { label: 'Membres actifs', value: stats.members.toLocaleString(), change: '+12%', icon: Users, color: 'text-[#F13544]' },
              { label: 'Événements', value: stats.events, change: '+8', icon: Calendar, color: 'text-blue-500' },
              { label: 'Discussions', value: stats.discussions, change: '+15', icon: MessageCircle, color: 'text-green-500' },
              { label: 'Mentors', value: stats.mentors, change: '+5', icon: Award, color: 'text-purple-500' },
              { label: 'Compétences', value: stats.skills, change: '+23', icon: Code, color: 'text-orange-500' }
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

      {/* Search and Filters améliorés */}
      <section className="px-4 py-12">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white dark:bg-[#010B40]/50 rounded-2xl shadow-lg p-6 backdrop-blur-sm border border-gray-100 dark:border-[#202988]"
          >
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Rechercher par nom, compétence, bio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-12 h-12 rounded-xl border-gray-200 dark:border-[#202988] focus:border-[#F13544] focus:ring-[#F13544]/20"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 hover:text-[#F13544] transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-400" />
                  </button>
                )}
              </div>
              
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="lg:hidden border-gray-200 dark:border-[#202988]"
              >
                <Filter className="w-4 h-4 mr-2" />
                Filtres
                <ChevronDown className={`w-4 h-4 ml-2 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </Button>

              <div className="hidden lg:flex gap-3">
                <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                  <SelectTrigger className="w-[180px] rounded-xl">
                    <SelectValue placeholder="Compétence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les compétences</SelectItem>
                    {allSkills.map((skill) => (
                      <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="w-[180px] rounded-xl">
                    <SelectValue placeholder="Localisation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les localisations</SelectItem>
                    {allLocations.map((location) => (
                      <SelectItem key={location} value={location}>{location}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger className="w-[180px] rounded-xl">
                    <SelectValue placeholder="Rôle" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Tous les rôles</SelectItem>
                    {allRoles.map((role) => (
                      <SelectItem key={role} value={role}>{role}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="flex gap-2">
                  <Button
                    variant={viewMode === 'grid' ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('grid')}
                    className={viewMode === 'grid' ? 'bg-[#F13544] hover:bg-[#F13544]/80' : ''}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'list' ? 'default' : 'outline'}
                    size="icon"
                    onClick={() => setViewMode('list')}
                    className={viewMode === 'list' ? 'bg-[#F13544] hover:bg-[#F13544]/80' : ''}
                  >
                    <List className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Filtres mobiles */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="lg:hidden mt-4 space-y-3"
                >
                  <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                    <SelectTrigger className="w-full rounded-xl">
                      <SelectValue placeholder="Compétence" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les compétences</SelectItem>
                      {allSkills.map((skill) => (
                        <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger className="w-full rounded-xl">
                      <SelectValue placeholder="Localisation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes les localisations</SelectItem>
                      {allLocations.map((location) => (
                        <SelectItem key={location} value={location}>{location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger className="w-full rounded-xl">
                      <SelectValue placeholder="Rôle" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les rôles</SelectItem>
                      {allRoles.map((role) => (
                        <SelectItem key={role} value={role}>{role}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </motion.div>
              )}
            </AnimatePresence>

            {(searchTerm || selectedSkill !== 'all' || selectedLocation !== 'all' || selectedRole !== 'all') && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 flex justify-end"
              >
                <Button variant="ghost" onClick={resetFilters} className="text-[#F13544] hover:bg-[#FEE8EA]">
                  <X className="w-4 h-4 mr-2" />
                  Réinitialiser tous les filtres
                </Button>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Tabs Navigation améliorée */}
      <section className="px-4 py-4">
        <div className="container mx-auto max-w-7xl">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="inline-flex h-auto p-1 bg-gray-100 dark:bg-[#010B40]/50 rounded-full mb-8">
              <TabsTrigger 
                value="members" 
                className="rounded-full px-6 py-2.5 data-[state=active]:bg-[#F13544] data-[state=active]:text-white"
              >
                <Users className="w-4 h-4 mr-2" />
                Membres
                <Badge variant="secondary" className="ml-2 bg-white/20">
                  {filteredMembers.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="events" 
                className="rounded-full px-6 py-2.5 data-[state=active]:bg-[#F13544] data-[state=active]:text-white"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Événements
                <Badge variant="secondary" className="ml-2 bg-white/20">
                  {events.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger 
                value="discussions" 
                className="rounded-full px-6 py-2.5 data-[state=active]:bg-[#F13544] data-[state=active]:text-white"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Discussions
                <Badge variant="secondary" className="ml-2 bg-white/20">
                  {discussions.length}
                </Badge>
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              {/* Members Tab avec grille responsive 4 colonnes */}
              {activeTab === 'members' && (
                <motion.div
                  key="members"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {filteredMembers.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-center py-20 bg-white dark:bg-[#010B40]/30 rounded-2xl"
                    >
                      <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                        Aucun membre trouvé
                      </h3>
                      <p className="text-gray-500 mb-4">
                        Aucun membre ne correspond à vos critères de recherche
                      </p>
                      <Button onClick={resetFilters} variant="outline" className="border-[#F13544] text-[#F13544]">
                        <X className="w-4 h-4 mr-2" />
                        Réinitialiser les filtres
                      </Button>
                    </motion.div>
                  ) : (
                    <motion.div 
                      variants={staggerContainer}
                      initial="initial"
                      animate="animate"
                      className={`grid gap-6 ${
                        viewMode === 'grid' 
                          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                          : 'grid-cols-1'
                      }`}
                    >
                      {filteredMembers.map((member, index) => (
                        viewMode === 'grid' ? (
                          <MemberCard key={member._id} member={member} index={index} />
                        ) : (
                          <MemberListItem key={member._id} member={member} index={index} />
                        )
                      ))}
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* Events Tab */}
              {activeTab === 'events' && (
                <motion.div
                  key="events"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  {events.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-[#010B40]/30 rounded-2xl">
                      <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Aucun événement à venir</p>
                    </div>
                  ) : (
                    <>
                      {/* Featured Events */}
                      {featuredEvents.length > 0 && (
                        <div>
                          <h2 className="text-2xl font-bold text-[#010B40] dark:text-white mb-6 flex items-center">
                            <Star className="w-6 h-6 text-[#F13544] mr-2" />
                            Événements à la une
                          </h2>
                          <div className="grid gap-6">
                            {featuredEvents.map((event) => (
                              <FeaturedEventCard key={event._id} event={event} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Upcoming Events */}
                      <div>
                        <h2 className="text-2xl font-bold text-[#010B40] dark:text-white mb-6 flex items-center">
                          <Calendar className="w-6 h-6 text-[#F13544] mr-2" />
                          Prochains événements
                        </h2>
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                          {upcomingEvents.map((event) => (
                            <EventCard key={event._id} event={event} />
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </motion.div>
              )}

              {/* Discussions Tab */}
              {activeTab === 'discussions' && (
                <motion.div
                  key="discussions"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="shadow-xl border-0 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-[#010B40] dark:to-[#010B40]/80">
                          <tr>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#010B40] dark:text-white">Sujet</th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#010B40] dark:text-white">Catégorie</th>
                            <th className="px-6 py-4 text-center text-sm font-semibold text-[#010B40] dark:text-white">
                              <MessageCircle className="w-4 h-4 inline mr-1" />
                              Réponses
                            </th>
                            <th className="px-6 py-4 text-center text-sm font-semibold text-[#010B40] dark:text-white">
                              <Eye className="w-4 h-4 inline mr-1" />
                              Vues
                            </th>
                            <th className="px-6 py-4 text-left text-sm font-semibold text-[#010B40] dark:text-white">
                              <Clock className="w-4 h-4 inline mr-1" />
                              Activité
                            </th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-[#202988]">
                          {discussions.map((discussion) => (
                            <DiscussionRow key={discussion._id} discussion={discussion} />
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  <div className="flex justify-center mt-8">
                    <Button className="bg-gradient-to-r from-[#F13544] to-[#F13544]/80 text-white hover:shadow-lg transition-all duration-300">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Voir toutes les discussions
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Tabs>
        </div>
      </section>

      {/* Join Section améliorée */}
      <section className="relative px-4 py-20 overflow-hidden mt-12">
        <div className="absolute inset-0 bg-gradient-to-r from-[#010B40] via-[#010B40]/95 to-[#F13544]/90">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#F13544]/30 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-[#010B40]/50 via-transparent to-transparent" />
          
          {/* Pattern décoratif */}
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
              <UserPlus className="w-12 h-12" />
            </div>
            
            <h2 className="mb-4 text-3xl md:text-4xl lg:text-5xl font-bold font-ubuntu">
              Prêt à rejoindre l'aventure ?
            </h2>
            
            <p className="max-w-2xl mx-auto mb-8 text-lg text-white/80">
              Rejoignez une communauté dynamique de plus de {stats.members.toLocaleString()} passionnés 
              et accédez à des opportunités exclusives
            </p>
            
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/auth/register">
                  <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-xl px-8 py-6 text-lg">
                    <UserPlus className="w-5 h-5 mr-2" />
                    Devenir membre gratuitement
                  </Button>
                </Link>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link href="/contact">
                  <Button variant="outline" className="text-white border-2 border-white hover:bg-white/10 px-8 py-6 text-lg">
                    <Mail className="w-5 h-5 mr-2" />
                    Contacter l'équipe
                  </Button>
                </Link>
              </motion.div>
            </div>
            
            <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-white/60">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>100% Gratuit</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4" />
                <span>Communauté internationale</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                <span>Accès à vie</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  )
}

// Composant Carte Membre
function MemberCard({ member, index }: { member: Member; index: number }) {
  const getMemberInitials = (member: Member) => {
    return `${member.firstName?.charAt(0) || ''}${member.lastName?.charAt(0) || ''}`.toUpperCase()
  }

  const getSkillIcon = (skill: string) => {
    const icons: Record<string, any> = {
      'React': Smartphone,
      'JavaScript': Code,
      'Python': Database,
      'UI/UX': LayoutGrid,
      'DevOps': Cloud,
    }
    const IconComponent = icons[skill]
    return IconComponent ? <IconComponent className="w-3 h-3" /> : <Code className="w-3 h-3" />
  }

  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full overflow-hidden transition-all duration-300 shadow-lg hover:shadow-2xl group border-0">
        <div className="relative h-32 bg-gradient-to-r from-[#010B40] to-[#F13544]">
          {member.isFounder && (
            <div className="absolute top-3 right-3 z-10">
              <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 backdrop-blur-sm">
                <Award className="w-3 h-3 mr-1" />
                Fondateur
              </Badge>
            </div>
          )}
          {member.isMentor && (
            <div className="absolute top-3 left-3 z-10">
              <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 backdrop-blur-sm">
                <Star className="w-3 h-3 mr-1" />
                Mentor
              </Badge>
            </div>
          )}
          <div className="absolute -bottom-12 left-6">
            <Avatar className="w-24 h-24 border-4 border-white dark:border-[#010B40] shadow-xl transition-transform group-hover:scale-105 duration-300">
              <AvatarImage src={member.avatar} />
              <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white text-xl font-bold">
                {getMemberInitials(member)}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>
        
        <CardContent className="px-6 pt-16 pb-6">
          <div className="flex justify-end mb-2">
            <div className="flex gap-1">
              {member.socialLinks?.github && (
                <Link href={member.socialLinks.github} target="_blank" className="p-1.5 rounded-full hover:bg-[#FEE8EA] transition-all duration-200 hover:scale-110">
                  <Github className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                </Link>
              )}
              {member.socialLinks?.linkedin && (
                <Link href={member.socialLinks.linkedin} target="_blank" className="p-1.5 rounded-full hover:bg-[#FEE8EA] transition-all duration-200 hover:scale-110">
                  <Linkedin className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                </Link>
              )}
              {member.socialLinks?.twitter && (
                <Link href={member.socialLinks.twitter} target="_blank" className="p-1.5 rounded-full hover:bg-[#FEE8EA] transition-all duration-200 hover:scale-110">
                  <Twitter className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                </Link>
              )}
              <Link href={`mailto:${member.email}`} className="p-1.5 rounded-full hover:bg-[#FEE8EA] transition-all duration-200 hover:scale-110">
                <Mail className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
              </Link>
            </div>
          </div>
          
          <h3 className="text-xl font-bold text-[#010B40] dark:text-white mb-1 group-hover:text-[#F13544] transition-colors">
            {`${member.firstName} ${member.lastName}`}
          </h3>
          
          <p className="text-sm text-[#F13544] font-medium mb-2">
            {member.title || member.role || 'Membre'}
          </p>
          
          {member.location && (
            <div className="flex items-center gap-1 mb-3 text-sm text-gray-500">
              <MapPin className="w-3.5 h-3.5" />
              <span>{member.location}</span>
            </div>
          )}
          
          {member.bio && (
            <p className="mb-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
              {member.bio}
            </p>
          )}
          
          {member.skills && member.skills.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {member.skills.slice(0, 3).map((skill, i) => (
                <span key={i} className="inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-[#F5F7FA] dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                  {getSkillIcon(skill)}
                  <span>{skill}</span>
                </span>
              ))}
              {member.skills.length > 3 && (
                <span className="px-2 py-0.5 text-xs rounded-full bg-[#F5F7FA] dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                  +{member.skills.length - 3}
                </span>
              )}
            </div>
          )}
          
          <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-[#202988]">
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Star className="w-3 h-3 text-[#F13544]" />
              <span>{member.contributions || 0} contributions</span>
            </div>
            <Link href={`/communaute/membres/${member._id}`}>
              <Button size="sm" variant="ghost" className="text-[#F13544] hover:bg-[#FEE8EA]">
                Voir profil
                <ChevronRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Composant Membre Liste
function MemberListItem({ member, index }: { member: Member; index: number }) {
  const getMemberInitials = (member: Member) => {
    return `${member.firstName?.charAt(0) || ''}${member.lastName?.charAt(0) || ''}`.toUpperCase()
  }

  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ x: 5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden transition-all duration-300 shadow-md hover:shadow-xl">
        <div className="p-4 flex items-center gap-4">
          <Avatar className="w-16 h-16">
            <AvatarImage src={member.avatar} />
            <AvatarFallback className="bg-gradient-to-br from-[#010B40] to-[#F13544] text-white">
              {getMemberInitials(member)}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-semibold text-[#010B40] dark:text-white">
                {`${member.firstName} ${member.lastName}`}
              </h3>
              {member.isFounder && <Award className="w-4 h-4 text-yellow-500" />}
              {member.isMentor && <Star className="w-4 h-4 text-purple-500" />}
            </div>
            <p className="text-sm text-[#F13544] mb-1">{member.title || member.role}</p>
            {member.location && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <MapPin className="w-3 h-3" />
                <span>{member.location}</span>
              </div>
            )}
          </div>
          
          <Link href={`/communaute/membres/${member._id}`}>
            <Button size="sm" className="bg-[#F13544] hover:bg-[#F13544]/80">
              Voir profil
            </Button>
          </Link>
        </div>
      </Card>
    </motion.div>
  )
}

// Composant Événement à la une
function FeaturedEventCard({ event }: { event: Event }) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden transition-all duration-300 shadow-xl hover:shadow-2xl">
        <div className="grid md:grid-cols-4">
          <div className="relative h-48 md:h-full bg-gradient-to-br from-[#010B40] to-[#F13544] flex items-center justify-center overflow-hidden group">
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors" />
            <div className="relative z-10 text-center">
              <div className="flex items-center justify-center w-20 h-20 mx-auto mb-3 rounded-full bg-white/10 backdrop-blur-sm">
                {event.type === 'en_ligne' ? <Video className="w-10 h-10 text-white" /> : <MapPin className="w-10 h-10 text-white" />}
              </div>
              <Badge className="bg-[#F13544] text-white border-0">
                {event.category}
              </Badge>
            </div>
          </div>
          
          <div className="p-6 md:col-span-3">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <Badge variant="outline" className="text-[#F13544] border-[#F13544]">
                {event.type === 'en_ligne' ? 'En ligne' : 'Présentiel'}
              </Badge>
              {event.isFree && (
                <Badge className="bg-green-500 text-white">
                  Gratuit
                </Badge>
              )}
              <Badge className="bg-yellow-500 text-white">
                À la une
              </Badge>
            </div>
            
            <h3 className="text-xl md:text-2xl font-bold text-[#010B40] dark:text-white mb-2 group-hover:text-[#F13544] transition-colors">
              {event.title}
            </h3>
            
            <p className="mb-4 text-gray-600 dark:text-gray-300">
              {event.description}
            </p>
            
            <div className="flex flex-wrap gap-4 mb-4 text-sm">
              <div className="flex items-center gap-2 text-gray-500">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(event.startDate)}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <MapPin className="w-4 h-4" />
                <span>{event.location}</span>
              </div>
              {event.speaker && (
                <div className="flex items-center gap-2 text-gray-500">
                  <Users className="w-4 h-4" />
                  <span>Par {event.speaker}</span>
                </div>
              )}
              {event.maxParticipants && (
                <div className="flex items-center gap-2 text-gray-500">
                  <Users className="w-4 h-4" />
                  <span>{event.currentParticipants || 0}/{event.maxParticipants} participants</span>
                </div>
              )}
            </div>
            
            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {event.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-1 text-xs rounded-full bg-gray-100 dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            
            <Button className="bg-gradient-to-r from-[#F13544] to-[#F13544]/80 text-white hover:shadow-lg transition-all duration-300">
              {event.isFree ? "S'inscrire gratuitement" : "S'inscrire"}
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}

// Composant Événement
function EventCard({ event }: { event: Event }) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full transition-all duration-300 shadow-lg hover:shadow-xl overflow-hidden">
        <div className="p-6">
          <div className="flex items-center justify-between mb-3">
            <Badge variant="secondary" className="bg-[#FEE8EA] text-[#F13544] border-0">
              {event.category}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {event.type === 'en_ligne' ? 'En ligne' : 'Présentiel'}
            </Badge>
          </div>
          
          <h3 className="text-lg font-bold text-[#010B40] dark:text-white mb-2 line-clamp-2">
            {event.title}
          </h3>
          
          <p className="mb-4 text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
            {event.description}
          </p>
          
          <div className="mb-4 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-gray-500">
              <Calendar className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs">{formatDate(event.startDate)}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <MapPin className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs truncate">{event.location}</span>
            </div>
            {event.maxParticipants && (
              <div className="flex items-center gap-2 text-gray-500">
                <Users className="w-4 h-4 flex-shrink-0" />
                <span className="text-xs">{event.currentParticipants || 0}/{event.maxParticipants}</span>
              </div>
            )}
          </div>
          
          {event.isFree && (
            <div className="mb-4 flex items-center gap-2">
              <Heart className="w-4 h-4 text-green-500" />
              <span className="text-xs text-green-600 font-medium">Événement gratuit</span>
            </div>
          )}
          
          <Button variant="outline" className="w-full border-[#F13544] text-[#F13544] hover:bg-[#F13544] hover:text-white transition-all duration-300">
            S'inscrire
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}

// Composant Discussion Row
function DiscussionRow({ discussion }: { discussion: Discussion }) {
  return (
    <motion.tr 
      whileHover={{ backgroundColor: 'rgba(241, 53, 68, 0.05)' }}
      className="cursor-pointer group transition-colors duration-200"
    >
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <MessageCircle className="w-4 h-4 text-[#F13544] group-hover:scale-110 transition-transform" />
          <div>
            <Link href={`/communaute/discussions/${discussion._id}`}>
              <span className="font-medium text-[#010B40] dark:text-white group-hover:text-[#F13544] transition-colors">
                {discussion.title}
                {discussion.isPinned && (
                  <Badge variant="secondary" className="ml-2 text-xs bg-yellow-100 text-yellow-700">
                    Épinglé
                  </Badge>
                )}
                {discussion.isSolved && (
                  <Badge variant="secondary" className="ml-2 text-xs bg-green-100 text-green-700">
                    Résolu
                  </Badge>
                )}
              </span>
              <div className="mt-1 text-xs text-gray-500">
                par {discussion.author.firstName} {discussion.author.lastName}
              </div>
            </Link>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <Badge variant="secondary" className="bg-[#FEE8EA] text-[#F13544]">
          {discussion.category}
        </Badge>
      </td>
      <td className="px-6 py-4 text-center text-gray-600 dark:text-gray-300">
        {discussion.replies}
      </td>
      <td className="px-6 py-4 text-center text-gray-600 dark:text-gray-300">
        {discussion.views}
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="w-3 h-3" />
          <span>{discussion.lastActivity}</span>
        </div>
      </td>
    </motion.tr>
  )
}