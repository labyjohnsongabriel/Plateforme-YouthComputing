// src/app/(public)/a-propos/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Card, CardContent } from '@/components/ui/card'
import { 
    Target, Eye, Heart, Users, Calendar, Award, Sparkles, 
    Globe, Lightbulb, Shield, ChevronRight, Linkedin, 
    Twitter, Mail, Phone, MapPin, Building2, Clock,
    ArrowRight, CheckCircle, Zap, Rocket, Star, Crown,
    Loader2, AlertCircle, RefreshCw, BookOpen, Code, Hand
} from 'lucide-react'
import Link from 'next/link'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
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

// ─── STATS ────────────────────────────────────────────────────────────────────
const STATS = [
    { value: '19+', label: 'Membres Actifs', icon: Users, description: 'Équipe dévouée' },
    { value: '50+', label: 'Formations', icon: Award, description: 'Programmes certifiants' },
    { value: '1000+', label: 'Bénéficiaires', icon: Target, description: 'Impact direct' },
    { value: '30+', label: 'Événements', icon: Calendar, description: 'Rencontres et ateliers' },
]

// ─── TIMELINE ─────────────────────────────────────────────────────────────────
const TIMELINE = [
    { 
        year: '2021', 
        event: 'Création de Youth Computing', 
        icon: Calendar, 
        desc: 'Fondation par 3 étudiants passionnés',
        achievements: ['Premier projet pilote', '5 membres fondateurs']
    },
    { 
        year: '2022', 
        event: 'Première formation certifiante', 
        icon: Award, 
        desc: 'Lancement des programmes de formation',
        achievements: ['50+ apprenants formés', 'Partenaire avec 3 organisations']
    },
    { 
        year: '2023', 
        event: 'Lancement de la communauté Y2C', 
        icon: Users, 
        desc: 'Expansion et engagement communautaire',
        achievements: ['200+ membres actifs', '10 événements organisés']
    },
    { 
        year: '2024', 
        event: '1000+ bénéficiaires formés', 
        icon: Target, 
        desc: 'Impact tangible et reconnaissance nationale',
        achievements: ['Reconnaissance du Ministère', 'Expansion régionale']
    },
    { 
        year: '2025', 
        event: 'Objectif 2025 - Impact National', 
        icon: Rocket, 
        desc: 'Extension sur tout le territoire malgache',
        achievements: ['5 nouvelles régions', 'Partenariats internationaux']
    },
    { 
        year: '2026', 
        event: 'Vision 2026 - Excellence Digitale', 
        icon: Star, 
        desc: 'Leadership dans l\'inclusion numérique à Madagascar',
        achievements: ['10 000+ bénéficiaires', 'Centre d\'excellence digital']
    },
]

// ─── VALUES ──────────────────────────────────────────────────────────────────
const VALUES = [
    {
        title: 'Inclusion',
        desc: 'Rendre le numérique accessible à tous, sans discrimination',
        icon: Globe,
        color: COLORS.navy,
        bg: 'bg-[#010B40]/10'
    },
    {
        title: 'Innovation',
        desc: 'Adopter les technologies de pointe pour former au marché',
        icon: Lightbulb,
        color: COLORS.crimson,
        bg: 'bg-[#F13544]/10'
    },
    {
        title: 'Solidarité',
        desc: 'Bâtir une communauté d\'entraide et de partage',
        icon: Heart,
        color: COLORS.navy,
        bg: 'bg-[#010B40]/10'
    },
    {
        title: 'Excellence',
        desc: 'Former aux standards internationaux pour l\'employabilité',
        icon: Award,
        color: COLORS.crimson,
        bg: 'bg-[#F13544]/10'
    },
    {
        title: 'Intégrité',
        desc: 'Agir avec transparence et éthique dans toutes nos actions',
        icon: Shield,
        color: COLORS.emerald,
        bg: 'bg-emerald-50'
    },
    {
        title: 'Durabilité',
        desc: 'Construire un impact durable et pérenne pour les communautés',
        icon: Zap,
        color: COLORS.gold,
        bg: 'bg-amber-50'
    },
]

// ─── DEFAULT MEMBERS (fallback) ─────────────────────────────────────────────
const DEFAULT_MEMBERS: TeamMember[] = [
    {
        _id: '1',
        firstName: 'Andry',
        lastName: 'Rakoto',
        email: 'andry.rakoto@youthcomputing.mg',
        phone: '+261 34 00 000 01',
        position: 'Président',
        department: 'Direction',
        specialty: 'Leadership stratégique & Gouvernance',
        bio: 'Plus de 10 ans d\'expérience dans la gestion d\'organisations à impact social.',
        isActive: true,
        isFounder: true,
        order: 1,
        socialLinks: { linkedin: 'https://linkedin.com/in/andry-rakoto' }
    },
    {
        _id: '2',
        firstName: 'Marie',
        lastName: 'Ranaivo',
        email: 'marie.ranaivo@youthcomputing.mg',
        phone: '+261 34 00 000 02',
        position: 'Vice-Présidente',
        department: 'Direction',
        specialty: 'Stratégie numérique & Innovation',
        bio: 'Experte en transformation digitale et politiques d\'inclusion numérique.',
        isActive: true,
        isFounder: false,
        order: 2,
        socialLinks: { linkedin: 'https://linkedin.com/in/marie-ranaivo' }
    },
    {
        _id: '3',
        firstName: 'Jean',
        lastName: 'Andria',
        email: 'jean.andria@youthcomputing.mg',
        phone: '+261 34 00 000 03',
        position: 'Secrétaire Général',
        department: 'Communication',
        specialty: 'Communication & Relations publiques',
        bio: 'Spécialiste en communication stratégique et mobilisation communautaire.',
        isActive: true,
        isFounder: false,
        order: 3,
        socialLinks: { linkedin: 'https://linkedin.com/in/jean-andria' }
    },
    {
        _id: '4',
        firstName: 'Sophie',
        lastName: 'Razafy',
        email: 'sophie.razafy@youthcomputing.mg',
        phone: '+261 34 00 000 04',
        position: 'Trésorière',
        department: 'Finance',
        specialty: 'Finance & Contrôle de gestion',
        bio: 'Experte en gestion financière et optimisation des ressources.',
        isActive: true,
        isFounder: false,
        order: 4,
        socialLinks: { linkedin: 'https://linkedin.com/in/sophie-razafy' }
    },
]

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// StatCard
const StatCard = ({ stat, index }: { stat: typeof STATS[0]; index: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        viewport={{ once: true }}
        className="group"
    >
        <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-[#010B40]/5 to-[#F13544]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <CardContent className="p-6 text-center relative">
                <div className="flex items-center justify-center w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#F13544] shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <stat.icon className="w-7 h-7 text-white" />
                </div>
                <div className="text-3xl font-bold" style={{ color: COLORS.navy }}>{stat.value}</div>
                <div className="text-sm font-semibold text-gray-700 mt-1">{stat.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{stat.description}</div>
            </CardContent>
        </Card>
    </motion.div>
)

// TimelineItem
const TimelineItem = ({ item, index }: { item: typeof TIMELINE[0]; index: number }) => {
    const isEven = index % 2 === 0
    
    return (
        <motion.div
            initial={{ opacity: 0, x: isEven ? -50 : 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            viewport={{ once: true }}
            className={`relative flex items-center ${isEven ? 'flex-row' : 'flex-row-reverse'}`}
        >
            <div className={`w-5/12 ${isEven ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                <Card className="p-6 transition-all duration-300 border border-gray-100 shadow-lg hover:shadow-xl hover:border-[#F13544]/20">
                    <div className={`flex items-center gap-3 mb-3 ${isEven ? 'justify-end' : 'justify-start'}`}>
                        <div className="p-2 rounded-lg bg-[#F13544]/10">
                            <item.icon className="w-5 h-5 text-[#F13544]" />
                        </div>
                        <span className="text-2xl font-bold" style={{ color: COLORS.navy }}>{item.year}</span>
                    </div>
                    <h4 className="text-lg font-semibold" style={{ color: COLORS.navy }}>{item.event}</h4>
                    <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {item.achievements.map((achievement, i) => (
                            <Badge key={i} variant="secondary" className="text-xs bg-gray-100 text-gray-600">
                                <CheckCircle className="w-2.5 h-2.5 mr-1 text-emerald-500" />
                                {achievement}
                            </Badge>
                        ))}
                    </div>
                </Card>
            </div>
            
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center w-12 h-12 border-4 border-white rounded-full shadow-lg z-10" style={{ background: COLORS.crimson }}>
                <item.icon className="w-5 h-5 text-white" />
            </div>
        </motion.div>
    )
}

// ValueCard
const ValueCard = ({ value, index }: { value: typeof VALUES[0]; index: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 + index * 0.08 }}
        viewport={{ once: true }}
        whileHover={{ y: -4 }}
        className="group"
    >
        <Card className="border-0 shadow-md hover:shadow-xl transition-all duration-300 h-full">
            <CardContent className="p-6 text-center">
                <div className={`w-14 h-14 mx-auto mb-4 rounded-2xl ${value.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <value.icon className="w-7 h-7" style={{ color: value.color }} />
                </div>
                <h4 className="font-bold mb-2" style={{ color: value.color }}>{value.title}</h4>
                <p className="text-sm text-gray-500 leading-relaxed">{value.desc}</p>
            </CardContent>
        </Card>
    </motion.div>
)

// ✅ MEMBER CARD CORRIGÉ AVEC UserAvatar
const MemberCard = ({ member, index }: { member: TeamMember; index: number }) => {
    const displayName = `${member.firstName || ''} ${member.lastName || ''}`.trim() || 'Membre'
    const displayRole = member.position || 'Membre'
    const isActive = member.isActive ?? true

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.08 }}
            viewport={{ once: true }}
            whileHover={{ y: -8 }}
            className="group"
        >
            <Link href={`/membres/${member._id}`}>
                <Card className="overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 h-full cursor-pointer">
                    {/* Header avec gradient et UserAvatar */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-[#010B40] to-[#F13544] h-48">
                        <div className="absolute inset-0 opacity-10">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-2xl" />
                            <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full blur-2xl" />
                        </div>
                        
                        {/* ✅ UserAvatar au lieu de Avatar */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <UserAvatar 
                                user={member}
                                size="2xl"
                                showStatus={isActive}
                                status={isActive ? 'online' : 'offline'}
                                className="border-4 border-white/30 shadow-xl transition-transform group-hover:scale-105 duration-300"
                            />
                        </div>
                        
                        {/* Badge de statut */}
                        <div className="absolute top-4 right-4 z-10">
                            <Badge className={isActive ? 'bg-emerald-500/90 text-white border-0' : 'bg-gray-500/90 text-white border-0'}>
                                <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-white animate-pulse' : 'bg-gray-300'} mr-1.5`} />
                                {isActive ? 'Actif' : 'Inactif'}
                            </Badge>
                        </div>

                        {/* Badge Fondateur */}
                        {member.isFounder && (
                            <div className="absolute top-4 left-4 z-10">
                                <Badge className="bg-amber-500/90 text-white border-0">
                                    <Crown className="w-3 h-3 mr-1" />
                                    Fondateur
                                </Badge>
                            </div>
                        )}
                    </div>
                    
                    <CardContent className="p-5">
                        {/* Nom et poste */}
                        <div className="mb-3">
                            <h3 className="text-lg font-bold text-[#010B40] group-hover:text-[#F13544] transition-colors">
                                {displayName}
                            </h3>
                            <p className="text-sm font-medium text-[#F13544]">{displayRole}</p>
                            {member.department && (
                                <p className="text-xs text-gray-400 mt-0.5">{member.department}</p>
                            )}
                        </div>

                        {/* Expertise */}
                        {member.specialty && (
                            <div className="flex items-start gap-2 mb-3 p-3 bg-gray-50 rounded-xl">
                                <Star className="w-4 h-4 text-[#F13544] flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-gray-600 line-clamp-2">{member.specialty}</p>
                            </div>
                        )}
                        
                        {/* Bio */}
                        {member.bio && (
                            <p className="text-sm text-gray-500 line-clamp-2 mb-4">{member.bio}</p>
                        )}
                        
                        {/* Contacts */}
                        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-100">
                            {member.email && (
                                <a href={`mailto:${member.email}`} className="text-gray-400 hover:text-[#F13544] transition-colors p-1.5 rounded-lg hover:bg-[#F13544]/10" onClick={(e) => e.stopPropagation()}>
                                    <Mail className="w-4 h-4" />
                                </a>
                            )}
                            {member.phone && (
                                <a href={`tel:${member.phone}`} className="text-gray-400 hover:text-[#F13544] transition-colors p-1.5 rounded-lg hover:bg-[#F13544]/10" onClick={(e) => e.stopPropagation()}>
                                    <Phone className="w-4 h-4" />
                                </a>
                            )}
                            {member.socialLinks?.linkedin && (
                                <a href={member.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#0A66C2] transition-colors p-1.5 rounded-lg hover:bg-[#0A66C2]/10" onClick={(e) => e.stopPropagation()}>
                                    <Linkedin className="w-4 h-4" />
                                </a>
                            )}
                            <span className="ml-auto text-xs text-gray-400">
                                Membre Y2C
                            </span>
                        </div>
                    </CardContent>
                </Card>
            </Link>
        </motion.div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function AboutPage() {
    const [members, setMembers] = useState<TeamMember[]>(DEFAULT_MEMBERS)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [usingFallback, setUsingFallback] = useState(false)
    const heroRef = useRef(null)
    const { scrollYProgress } = useScroll()
    const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.5])

    // ─── CHARGEMENT DES MEMBRES ─────────────────────────────────────────────
    const loadMembers = useCallback(async () => {
        setLoading(true)
        setError(null)
        setUsingFallback(false)
        
        try {
            const response = await teamMembersService.getTeamMembers({ 
                limit: 100
            })
            const data = response.data || []
            
            if (data.length > 0) {
                setMembers(data)
                setUsingFallback(false)
            } else {
                setMembers(DEFAULT_MEMBERS)
                setUsingFallback(true)
            }
        } catch (error) {
            console.error('Error loading members:', error)
            setError('Impossible de charger les membres')
            setMembers(DEFAULT_MEMBERS)
            setUsingFallback(true)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        loadMembers()
    }, [loadMembers])

    // ─── STATS DYNAMIQUES ────────────────────────────────────────────────────
    const activeMembers = members.filter(m => m.isActive)
    const founders = members.filter(m => m.isFounder)
    
    const dynamicStats = [
        { 
            value: `${activeMembers.length}+`, 
            label: 'Membres Actifs', 
            icon: Users, 
            description: 'Équipe dévouée'
        },
        { 
            value: `${founders.length}`,
            label: 'Fondateurs',
            icon: Crown,
            description: 'Membres fondateurs'
        },
        { 
            value: `${members.length}`,
            label: 'Total Membres',
            icon: Users,
            description: 'Tous les membres'
        },
        { 
            value: '30+',
            label: 'Événements',
            icon: Calendar,
            description: 'Rencontres et ateliers'
        },
    ]

    // ─── RENDER ──────────────────────────────────────────────────────────────
    return (
        <main className="min-h-screen bg-white">

            {/* ─── HERO ────────────────────────────────────────────────────── */}
            <section ref={heroRef} className="relative py-32 overflow-hidden" style={{
                background: `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`
            }}>
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 bg-white rounded-full w-96 h-96 blur-3xl" />
                    <div className="absolute bottom-0 left-0 bg-white rounded-full w-96 h-96 blur-3xl" />
                </div>
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8 }}
                    className="relative max-w-6xl px-4 mx-auto text-center text-white"
                >
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-2 mb-6 border rounded-full bg-white/10 backdrop-blur-sm border-white/20"
                    >
                        <Sparkles className="w-4 h-4" />
                        <span className="text-sm font-medium">À PROPOS · 2021 - 2026</span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="mb-6 text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl"
                    >
                        Youth Computing
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="max-w-3xl mx-auto text-xl text-white/90"
                    >
                        Depuis 2021, nous œuvrons pour l'inclusion numérique à Madagascar
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="flex flex-wrap justify-center gap-4 mt-8"
                    >
                        <Link href="/contact">
                            <Button className="bg-white text-[#010B40] hover:bg-white/90 hover:scale-105 transition-all duration-300 rounded-full px-8 py-6 text-base font-semibold shadow-xl">
                                Nous rejoindre
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                        <Link href="#team">
                            <Button variant="outline" className="text-white border-white/30 backdrop-blur-sm hover:bg-white/10 rounded-full px-8 py-6 text-base">
                                Voir notre équipe
                            </Button>
                        </Link>
                    </motion.div>

                    {loading && (
                        <div className="flex items-center justify-center mt-8">
                            <Loader2 className="w-6 h-6 animate-spin text-white/60" />
                            <span className="ml-2 text-white/60 text-sm">Chargement...</span>
                        </div>
                    )}
                </motion.div>
            </section>

            {/* ─── STATS ───────────────────────────────────────────────────── */}
            <section className="relative z-10 py-12 -mt-8">
                <div className="max-w-6xl px-4 mx-auto">
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {dynamicStats.map((stat, index) => (
                            <StatCard key={stat.label} stat={stat} index={index} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── NOTRE HISTOIRE ──────────────────────────────────────────── */}
            <section className="py-20 bg-white">
                <div className="max-w-6xl px-4 mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="max-w-3xl mx-auto text-center"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">NOTRE HISTOIRE</span>
                        </div>
                        <h2 className="mb-6 text-4xl font-bold tracking-tight" style={{ color: COLORS.navy }}>
                            Une aventure humaine
                        </h2>
                        <p className="mb-8 text-lg leading-relaxed text-gray-600">
                            Youth Computing est une association créée le 17 mai 2021 par trois étudiants motivés,
                            qui compte aujourd'hui <strong className="text-[#F13544]">{activeMembers.length}</strong> membres actifs. 
                            L'association a pour mission d'aider les populations à s'approprier la culture numérique, 
                            avec une vision axée sur la promotion de l'inclusion et l'utilisation des Nouvelles Technologies 
                            de l'Information et de la Communication (NTIC) pour les citoyens, en particulier les jeunes, 
                            les femmes et les personnes vulnérables.
                        </p>
                        {usingFallback && (
                            <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                                <p className="text-sm text-amber-700 flex items-center gap-2">
                                    <AlertCircle className="w-4 h-4" />
                                    Affichage des données de démonstration
                                </p>
                            </div>
                        )}
                    </motion.div>

                    {/* Timeline */}
                    <div className="mt-16">
                        <h3 className="mb-12 text-2xl font-bold text-center" style={{ color: COLORS.navy }}>
                            Notre Parcours <span className="text-[#F13544]">2021 - 2026</span>
                        </h3>
                        <div className="relative">
                            <div className="absolute w-1 h-full -translate-x-1/2 left-1/2" style={{ background: COLORS.crimson }} />
                            <div className="space-y-12">
                                {TIMELINE.map((item, index) => (
                                    <TimelineItem key={item.year} item={item} index={index} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ─── MISSION, VISION, VALEURS ────────────────────────────────── */}
            <section className="py-20" style={{ background: COLORS.slate }}>
                <div className="max-w-6xl px-4 mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-12 text-center"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">NOS FONDAMENTAUX</span>
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight" style={{ color: COLORS.navy }}>
                            Mission, Vision & Valeurs
                        </h2>
                    </motion.div>

                    {/* Mission & Vision */}
                    <div className="grid gap-6 mb-8 md:grid-cols-2">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -4 }}
                            className="bg-white rounded-2xl shadow-lg overflow-hidden"
                        >
                            <div className="h-1.5" style={{ background: COLORS.navy }} />
                            <CardContent className="p-8">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 rounded-xl" style={{ background: `${COLORS.navy}15` }}>
                                        <Target className="w-6 h-6" style={{ color: COLORS.navy }} />
                                    </div>
                                    <h3 className="text-xl font-bold" style={{ color: COLORS.navy }}>Notre Mission</h3>
                                </div>
                                <p className="text-gray-600 leading-relaxed">
                                    Aider les populations à s'approprier la culture numérique pour un développement durable
                                    et inclusif à Madagascar.
                                </p>
                            </CardContent>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            whileHover={{ y: -4 }}
                            className="bg-white rounded-2xl shadow-lg overflow-hidden"
                        >
                            <div className="h-1.5" style={{ background: COLORS.crimson }} />
                            <CardContent className="p-8">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="p-3 rounded-xl" style={{ background: `${COLORS.crimson}15` }}>
                                        <Eye className="w-6 h-6" style={{ color: COLORS.crimson }} />
                                    </div>
                                    <h3 className="text-xl font-bold" style={{ color: COLORS.navy }}>Notre Vision</h3>
                                </div>
                                <p className="text-gray-600 leading-relaxed">
                                    Devenir le leader de l'inclusion numérique à Madagascar et contribuer à l'émergence
                                    d'une société numérique inclusive d'ici 2026.
                                </p>
                            </CardContent>
                        </motion.div>
                    </div>

                    {/* Valeurs */}
                    <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-3">
                        {VALUES.map((value, index) => (
                            <ValueCard key={value.title} value={value} index={index} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── ÉQUIPE ───────────────────────────────────────────────────── */}
            <section id="team" className="py-20 bg-white">
                <div className="max-w-6xl px-4 mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="mb-12 text-center"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">L'ÉQUIPE</span>
                        </div>
                        <h2 className="mb-4 text-3xl font-bold tracking-tight" style={{ color: COLORS.navy }}>
                            Notre Équipe
                        </h2>
                        <p className="text-gray-600">
                            {activeMembers.length} passionnés dédiés à l'inclusion numérique
                        </p>
                    </motion.div>

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-10 h-10 animate-spin text-[#F13544]" />
                        </div>
                    ) : error ? (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                <AlertCircle className="w-8 h-8 text-red-500" />
                            </div>
                            <p className="text-gray-500">{error}</p>
                            <Button onClick={loadMembers} className="mt-4 bg-[#F13544] text-white">
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Réessayer
                            </Button>
                        </div>
                    ) : (
                        <>
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                                {members
                                    .filter(m => m.isActive)
                                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                                    .map((member, index) => (
                                        <MemberCard key={member._id} member={member} index={index} />
                                    ))
                                }
                            </div>

                            {/* Voir tous les membres */}
                            {members.length > 4 && (
                                <div className="text-center mt-8">
                                    <Link href="/membres">
                                        <Button variant="outline" className="border-[#F13544] text-[#F13544] hover:bg-[#F13544] hover:text-white rounded-xl transition-all duration-300">
                                            Voir tous les membres
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </Link>
                                </div>
                            )}

                            {/* Rejoindre l'équipe */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="mt-12 p-8 text-center bg-gradient-to-r from-[#010B40]/5 to-[#F13544]/5 rounded-2xl border border-[#010B40]/10"
                            >
                                <h3 className="text-xl font-bold" style={{ color: COLORS.navy }}>
                                    Vous souhaitez rejoindre l'équipe ?
                                </h3>
                                <p className="text-gray-500 mt-2 mb-4">
                                    Nous sommes toujours à la recherche de talents passionnés
                                </p>
                                <Link href="/contact">
                                    <Button className="bg-[#F13544] hover:bg-[#F13544]/90 text-white rounded-full px-8 transition-all duration-300 hover:scale-105">
                                        Postuler maintenant
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </Link>
                            </motion.div>
                        </>
                    )}
                </div>
            </section>

            {/* ─── CTA FINAL ────────────────────────────────────────────────── */}
            <section className="relative py-20 overflow-hidden" style={{
                background: `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`
            }}>
                <div className="absolute inset-0 opacity-5">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl" />
                </div>
                <div className="relative max-w-4xl px-4 mx-auto text-center text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                            <Heart className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="mb-4 text-3xl font-bold">
                            Rejoignez notre communauté
                        </h2>
                        <p className="max-w-2xl mx-auto mb-8 text-white/80">
                            Ensemble, construisons un avenir numérique inclusif pour tous à Madagascar.
                            Devenez membre de Youth Computing dès aujourd'hui.
                        </p>
                        <div className="flex flex-wrap justify-center gap-4">
                            <Link href="/contact">
                                <Button className="bg-white text-[#010B40] hover:bg-white/90 hover:scale-105 transition-all duration-300 rounded-full px-8 py-6 text-base font-semibold shadow-xl">
                                    Devenir membre
                                    <ArrowRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/contact">
                                <Button variant="outline" className="text-white border-white/30 backdrop-blur-sm hover:bg-white/10 rounded-full px-8 py-6 text-base">
                                    Nous contacter
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </main>
    )
}