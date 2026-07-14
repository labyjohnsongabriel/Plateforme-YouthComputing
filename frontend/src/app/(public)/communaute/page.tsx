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
  X
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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

// ✅ IMPORTER LE COMPOSANT UserAvatar
import { UserAvatar } from '@/components/ui/UserAvatar'

// Types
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
  }
  isActive: boolean
  isFounder?: boolean
  joinedAt: string
  contributions?: number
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
}

interface Discussion {
  _id: string
  title: string
  author: {
    _id: string
    firstName: string
    lastName: string
  }
  category: string
  replies: number
  views: number
  lastActivity: string
  createdAt: string
}

// Données mockées
const mockDiscussions: Discussion[] = [
  {
    _id: '1',
    title: 'Comment débuter en développement web ?',
    author: { _id: '1', firstName: 'Jean', lastName: 'Rakoto' },
    replies: 12,
    views: 89,
    lastActivity: '2h ago',
    category: 'Développement',
    createdAt: new Date().toISOString()
  },
  {
    _id: '2',
    title: 'Les meilleures ressources pour apprendre Python',
    author: { _id: '2', firstName: 'Marie', lastName: 'Randria' },
    replies: 8,
    views: 67,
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
    lastActivity: '5h ago',
    category: 'Témoignage',
    createdAt: new Date().toISOString()
  },
  {
    _id: '5',
    title: 'Les frameworks JavaScript à apprendre en 2025',
    author: { _id: '5', firstName: 'Hery', lastName: 'Ravelo' },
    replies: 34,
    views: 342,
    lastActivity: '1h ago',
    category: 'Développement',
    createdAt: new Date().toISOString()
  }
]

const mockEvents: Event[] = [
  {
    _id: '1',
    title: 'Hackathon Inclusif Madagascar',
    description: 'Un week-end de collaboration pour créer des solutions innovantes aux défis locaux.',
    type: 'physique',
    category: 'Hackathon',
    location: 'Antananarivo',
    startDate: new Date(2025, 0, 15).toISOString(),
    endDate: new Date(2025, 0, 17).toISOString(),
    maxParticipants: 50,
    currentParticipants: 35,
    isFree: true,
    isPublished: true,
    isFeatured: true
  },
  {
    _id: '2',
    title: 'Meetup Tech : React et Next.js',
    description: 'Conférences et échanges sur les dernières tendances technologiques.',
    type: 'en_ligne',
    category: 'Meetup',
    location: 'En ligne',
    startDate: new Date(2025, 1, 20).toISOString(),
    endDate: new Date(2025, 1, 20).toISOString(),
    maxParticipants: 200,
    currentParticipants: 120,
    isFree: true,
    isPublished: true,
    isFeatured: false
  }
]

const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1] }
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
  const { toast } = useToast()

  // Extraire les compétences et localisations uniques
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
      toast({
        title: 'Attention',
        description: 'Impossible de charger les membres.',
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
      setEvents(eventsData)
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
      setDiscussions(discussionsData)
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
        member.bio?.toLowerCase().includes(term)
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

    return filtered
  }, [members, searchTerm, selectedSkill, selectedLocation])

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedSkill('all')
    setSelectedLocation('all')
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

  const stats = {
    members: members.length,
    events: events.length,
    discussions: discussions.length,
    skills: allSkills.length
  }

  if (loading && members.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-b from-white to-[#F5F7FA] dark:from-[#010B40] dark:to-[#010B40]/90 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-[#F13544] mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Chargement de la communauté...</p>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-[#F5F7FA] dark:from-[#010B40] dark:to-[#010B40]/90">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#010B40] via-[#010B40]/95 to-[#F13544]/90">
          <div className="absolute inset-0 bg-[radial-gradient(at_40%_20%,rgba(241,53,68,0.15)_0px,transparent_50%),radial-gradient(at_80%_0%,rgba(1,11,64,0.3)_0px,transparent_50%)]" />
          <div className="absolute top-20 right-10 w-72 h-72 bg-[#F13544]/20 rounded-full blur-[80px] animate-pulse" />
          <div className="absolute bottom-20 left-10 w-72 h-72 bg-[#010B40]/20 rounded-full blur-[80px] animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 px-4 pt-24 pb-20">
          <div className="container mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto text-center text-white"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 mb-6 border rounded-full bg-white/10 backdrop-blur-sm border-white/20"
              >
                <Users className="w-4 h-4 text-[#F13544]" />
                <span className="text-sm font-ubuntu">Vibrante & Inclusive</span>
              </motion.div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold font-ubuntu mb-6 bg-gradient-to-r from-white via-white to-[#F13544]/80 bg-clip-text text-transparent">
                Notre Communauté
              </h1>
              <p className="max-w-2xl mx-auto text-lg text-gray-200 md:text-xl">
                Rejoignez plus de {Math.max(stats.members, 500)} passionnés du numérique et participez à l'aventure Youth Computing
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-20 px-4 -mt-10">
        <div className="container mx-auto max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 gap-4 md:grid-cols-4"
          >
            <div className="bg-white dark:bg-[#010B40] rounded-2xl p-4 text-center shadow-soft group hover:shadow-hover transition-all duration-300">
              <div className="text-2xl font-bold text-[#F13544]">{Math.max(stats.members, 500)}+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Membres actifs</div>
              <div className="text-xs text-[#F13544] mt-2">+12% ce mois</div>
            </div>
            <div className="bg-white dark:bg-[#010B40] rounded-2xl p-4 text-center shadow-soft group hover:shadow-hover transition-all duration-300">
              <div className="text-2xl font-bold text-[#F13544]">{stats.events}+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Événements organisés</div>
              <div className="text-xs text-[#F13544] mt-2">+8 nouveaux</div>
            </div>
            <div className="bg-white dark:bg-[#010B40] rounded-2xl p-4 text-center shadow-soft group hover:shadow-hover transition-all duration-300">
              <div className="text-2xl font-bold text-[#F13544]">20+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Partenaires</div>
              <div className="text-xs text-[#F13544] mt-2">+3 cette année</div>
            </div>
            <div className="bg-white dark:bg-[#010B40] rounded-2xl p-4 text-center shadow-soft group hover:shadow-hover transition-all duration-300">
              <div className="text-2xl font-bold text-[#F13544]">15+</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Projets collaboratifs</div>
              <div className="text-xs text-[#F13544] mt-2">En croissance</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Search and Filters */}
      <section className="px-4 py-8">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-col gap-4">
            <div className="relative w-full max-w-md mx-auto">
              <Search className="absolute w-4 h-4 text-gray-400 -translate-y-1/2 left-3 top-1/2" />
              <Input
                type="text"
                placeholder="Rechercher un membre..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-10 rounded-full"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute -translate-y-1/2 right-3 top-1/2"
                >
                  <X className="w-4 h-4 text-gray-400 hover:text-[#F13544]" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              {allSkills.length > 0 && (
                <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                  <SelectTrigger className="w-[200px] rounded-full">
                    <SelectValue placeholder="Compétence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les compétences</SelectItem>
                    {allSkills.map((skill) => (
                      <SelectItem key={skill} value={skill}>
                        {skill}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {allLocations.length > 0 && (
                <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                  <SelectTrigger className="w-[200px] rounded-full">
                    <SelectValue placeholder="Localisation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Toutes les localisations</SelectItem>
                    {allLocations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {(searchTerm || selectedSkill !== 'all' || selectedLocation !== 'all') && (
                <Button variant="ghost" onClick={resetFilters} className="text-[#F13544]">
                  <X className="w-4 h-4 mr-2" />
                  Réinitialiser
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs Navigation */}
      <section className="px-4 py-4">
        <div className="container mx-auto max-w-7xl">
          <div className="flex flex-wrap justify-center gap-3 mb-8">
            {[
              { id: 'members', label: 'Membres', icon: Users, count: filteredMembers.length },
              { id: 'events', label: 'Événements', icon: Calendar, count: events.length },
              { id: 'discussions', label: 'Discussions', icon: MessageCircle, count: discussions.length },
            ].map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold 
                    transition-all duration-300
                    ${isActive
                      ? 'bg-[#F13544] text-white shadow-glow scale-105'
                      : 'bg-white dark:bg-[#010B40] text-gray-600 dark:text-gray-300 hover:bg-[#FEE8EA] dark:hover:bg-[#202988] hover:text-[#F13544]'
                    }
                  `}
                >
                  <Icon className={`w-4 h-4 transition-transform group-hover:scale-110 ${isActive ? 'text-white' : ''}`} />
                  <span>{tab.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-[#202988] text-gray-500'}`}>
                    {tab.count}
                  </span>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            {/* Members Tab */}
            {activeTab === 'members' && (
              <motion.div
                key="members"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {filteredMembers.length === 0 ? (
                  <div className="py-12 text-center">
                    <AlertCircle className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-gray-500">Aucun membre trouvé</p>
                    <Button variant="link" onClick={resetFilters} className="text-[#F13544] mt-2">
                      Réinitialiser les filtres
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {filteredMembers.map((member, index) => (
                      <motion.div
                        key={member._id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ y: -5 }}
                      >
                        <Card className="h-full overflow-hidden transition-all duration-300 shadow-soft hover:shadow-hover group">
                          <div className="relative h-24 bg-gradient-to-r from-[#010B40] to-[#F13544]">
                            {member.isFounder && (
                              <div className="absolute z-10 top-3 right-3">
                                <Badge className="text-yellow-400 bg-yellow-500/20 border-yellow-500/30 backdrop-blur-sm">
                                  <Award className="w-3 h-3 mr-1" />
                                  Fondateur
                                </Badge>
                              </div>
                            )}
                            <div className="absolute -bottom-12 left-6">
                              {/* ✅ UTILISER UserAvatar */}
                              <UserAvatar 
                                user={member}
                                size="xl"
                                showStatus={member.isActive}
                                status={member.isActive ? 'online' : 'offline'}
                                className="border-4 border-white dark:border-[#010B40] shadow-lg"
                              />
                            </div>
                          </div>
                          <CardContent className="px-6 pt-16 pb-6">
                            <div className="flex justify-end mb-2">
                              <div className="flex gap-1">
                                {member.socialLinks?.github && (
                                  <Link href={member.socialLinks.github} target="_blank" className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                    <Github className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                                  </Link>
                                )}
                                {member.socialLinks?.linkedin && (
                                  <Link href={member.socialLinks.linkedin} target="_blank" className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                    <Linkedin className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                                  </Link>
                                )}
                                {member.socialLinks?.twitter && (
                                  <Link href={member.socialLinks.twitter} target="_blank" className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                    <Twitter className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                                  </Link>
                                )}
                                <Link href={`mailto:${member.email}`} className="p-1 rounded-full hover:bg-[#FEE8EA] transition-colors">
                                  <Mail className="w-3.5 h-3.5 text-gray-400 hover:text-[#F13544]" />
                                </Link>
                              </div>
                            </div>
                            <h3 className="text-xl font-bold text-[#010B40] dark:text-white mb-1">
                              {formatMemberName(member)}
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
                                  <span key={i} className="px-2 py-0.5 text-xs rounded-full bg-[#F5F7FA] dark:bg-[#202988] text-gray-600 dark:text-gray-300">
                                    {skill}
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
                                <Button size="sm" variant="ghost" className="text-[#F13544]">
                                  Voir profil
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Events Tab - inchangé */}
            {activeTab === 'events' && (
              <motion.div
                key="events"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* ... contenu des événements inchangé ... */}
              </motion.div>
            )}

            {/* Discussions Tab - inchangé */}
            {activeTab === 'discussions' && (
              <motion.div
                key="discussions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                {/* ... contenu des discussions inchangé ... */}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Join Section */}
      <section className="relative px-4 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#010B40] via-[#010B40]/95 to-[#F13544]/90">
          <div className="absolute inset-0 bg-[radial-gradient(at_40%_20%,rgba(241,53,68,0.15)_0px,transparent_50%),radial-gradient(at_80%_0%,rgba(1,11,64,0.3)_0px,transparent_50%)]" />
        </div>

        <div className="container relative z-10 max-w-4xl mx-auto text-center text-white">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-white/10 backdrop-blur-sm">
              <UserPlus className="w-10 h-10" />
            </div>
            <h2 className="mb-4 text-3xl font-bold md:text-4xl font-ubuntu">
              Rejoignez notre communauté dès maintenant
            </h2>
            <p className="max-w-2xl mx-auto mb-8 text-lg text-white/80">
              Ensemble, créons un réseau fort de passionnés du numérique à Madagascar
            </p>
            <div className="flex flex-col justify-center gap-4 sm:flex-row">
              <Link href="/auth/register">
                <Button className="bg-white text-[#010B40] hover:bg-white/90 hover:scale-105 transition-all duration-300">
                  Devenir membre
                  <UserPlus className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button variant="outline" className="text-white border-white hover:bg-white/10">
                  Contacter l'équipe
                </Button>
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/60">
              Déjà plus de {Math.max(stats.members, 500)} membres • Rejoignez-nous gratuitement
            </p>
          </motion.div>
        </div>
      </section>
    </main>
  )
}