// src/app/(public)/partenariat/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    Users, Hand, Building2, Globe, Heart, Target,
    ArrowRight, CheckCircle, Shield, Award, Star, Sparkles,
    Mail, Phone, MapPin, Calendar, Clock, MessageCircle,
    ChevronRight, Crown, Gem, Rocket, Zap, TrendingUp,
    Coffee, BookOpen, GraduationCap, Lightbulb, PartyPopper,
    BadgePercent, Gift, PiggyBank, Briefcase, Smartphone,
    Laptop, Cloud, Code, Database, Globe as GlobeIcon,
    Linkedin, Twitter, Facebook, Instagram, Youtube,
    Send, FileText, User, Building, X, Loader2, AlertCircle,
    DollarSign
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { partnerService } from '@/services/partner.service'
import type { Partner } from '@/types/partner.types'
import api from '@/services/http/api'

// ─── CONSTANTES ──────────────────────────────────────────────────────────────

const PARTNER_TYPES = [
    {
        id: 'financier',
        label: 'Partenaire Financier',
        icon: PiggyBank,
        description: 'Soutien financier pour nos programmes',
        color: '#10B981'
    },
    {
        id: 'technique',
        label: 'Partenaire Technique',
        icon: Code,
        description: 'Expertise technologique et support',
        color: '#3B82F6'
    },
    {
        id: 'institutionnel',
        label: 'Partenaire Institutionnel',
        icon: Building,
        description: 'Partenariat avec les institutions',
        color: '#8B5CF6'
    },
    {
        id: 'mediatique',
        label: 'Partenaire Média',
        icon: GlobeIcon,
        description: 'Couverture et communication',
        color: '#EC4899'
    },
    {
        id: 'formation',
        label: 'Partenaire Formation',
        icon: GraduationCap,
        description: 'Programmes de formation communs',
        color: '#F59E0B'
    },
    {
        id: 'recherche',
        label: 'Partenaire Recherche',
        icon: Lightbulb,
        description: 'Projets de recherche et innovation',
        color: '#06B6D4'
    }
]

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

function PartnerTypeCard({ type, index }: { type: typeof PARTNER_TYPES[0]; index: number }) {
    const Icon = type.icon
    
    return (
        <motion.div
            variants={fadeInUp}
            whileHover={{ y: -4 }}
            className="group"
        >
            <Card className="border border-gray-100 hover:border-[#F13544]/40 hover:shadow-xl transition-all duration-300 h-full">
                <CardContent className="p-6 text-center">
                    <div 
                        className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                        style={{ backgroundColor: `${type.color}15` }}
                    >
                        <Icon className="w-7 h-7" style={{ color: type.color }} />
                    </div>
                    <h3 className="font-bold text-[#010B40] mb-2">{type.label}</h3>
                    <p className="text-sm text-gray-500">{type.description}</p>
                </CardContent>
            </Card>
        </motion.div>
    )
}

function PartnerCard({ partner, index }: { partner: Partner; index: number }) {
    const typeInfo = PARTNER_TYPES.find(t => t.id === partner.type)
    const TypeIcon = typeInfo?.icon || Building
    
    return (
        <motion.div
            variants={fadeInUp}
            whileHover={{ y: -4 }}
            className="group"
        >
            <Card className="border border-gray-100 hover:border-[#F13544]/40 hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                        <div 
                            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                            style={{ backgroundColor: `${typeInfo?.color || '#6B7280'}15` }}
                        >
                            {partner.logo || typeInfo?.icon ? (
                                <TypeIcon className="w-8 h-8" style={{ color: typeInfo?.color || '#6B7280' }} />
                            ) : (
                                '🤝'
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-bold text-[#010B40] group-hover:text-[#F13544] transition-colors">
                                    {partner.name}
                                </h3>
                                {typeInfo && (
                                    <Badge 
                                        className="text-xs border-0"
                                        style={{ backgroundColor: `${typeInfo.color}15`, color: typeInfo.color }}
                                    >
                                        {typeInfo.label}
                                    </Badge>
                                )}
                                {partner.isFeatured && (
                                    <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200">
                                        <Star className="w-3 h-3 mr-1 fill-yellow-500" />
                                    </Badge>
                                )}
                            </div>
                            <p className="text-sm text-gray-500 line-clamp-2">{partner.description}</p>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                                {partner.website && (
                                    <a 
                                        href={partner.website} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-sm text-[#F13544] hover:underline flex items-center gap-1 transition-colors"
                                    >
                                        <GlobeIcon className="w-3 h-3" />
                                        Site web
                                    </a>
                                )}
                                {partner.email && (
                                    <a 
                                        href={`mailto:${partner.email}`}
                                        className="text-sm text-gray-500 hover:text-[#F13544] flex items-center gap-1 transition-colors"
                                    >
                                        <Mail className="w-3 h-3" />
                                        {partner.email}
                                    </a>
                                )}
                                {partner.phone && (
                                    <a 
                                        href={`tel:${partner.phone}`}
                                        className="text-sm text-gray-500 hover:text-[#F13544] flex items-center gap-1 transition-colors"
                                    >
                                        <Phone className="w-3 h-3" />
                                        {partner.phone}
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}

// ─── ANIMATIONS ──────────────────────────────────────────────────────────────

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

// ─── STATS FALLBACK ──────────────────────────────────────────────────────────

const FALLBACK_STATS = [
    { label: 'Partenaires actifs', value: '18+', icon: Hand, color: '#F13544' },
    { label: 'Projets collaboratifs', value: '45+', icon: Target, color: '#3B82F6' },
    { label: 'Bénéficiaires', value: '2500+', icon: Users, color: '#10B981' },
    { label: 'Satisfaction', value: '96%', icon: Star, color: '#F59E0B' }
]

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function PartenariatPage() {
    const { toast } = useToast()
    const [partners, setPartners] = useState<Partner[]>([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        companyName: '',
        name: '',
        email: '',
        phone: '',
        partnerType: '',
        message: '',
        acceptTerms: false
    })
    const [errors, setErrors] = useState<Record<string, string>>({})

    // ─── CHARGEMENT DES PARTENAIRES ──────────────────────────────────────
    useEffect(() => {
        const loadPartners = async () => {
            setLoading(true)
            try {
                const response = await partnerService.getActivePartners()
                setPartners(response || [])
            } catch (error) {
                console.error('Error loading partners:', error)
                // Données de fallback si l'API échoue
                setPartners([])
            } finally {
                setLoading(false)
            }
        }
        loadPartners()
    }, [])

    // ─── VALIDATION ──────────────────────────────────────────────────────────
    const validateForm = () => {
        const newErrors: Record<string, string> = {}
        
        if (!formData.companyName.trim()) newErrors.companyName = "Le nom de l'organisation est requis"
        if (!formData.name.trim()) newErrors.name = 'Le nom du contact est requis'
        if (!formData.email.trim()) newErrors.email = "L'email est requis"
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Email invalide'
        if (!formData.phone.trim()) newErrors.phone = 'Le téléphone est requis'
        if (!formData.partnerType) newErrors.partnerType = 'Le type de partenariat est requis'
        if (!formData.message.trim()) newErrors.message = 'Un message est requis'
        if (!formData.acceptTerms) newErrors.acceptTerms = 'Vous devez accepter les conditions'
        
        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    // ─── SOUMISSION ──────────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        if (!validateForm()) {
            toast({
                title: 'Erreur',
                description: 'Veuillez corriger les erreurs du formulaire',
                variant: 'destructive'
            })
            return
        }

        setSubmitting(true)
        try {
            await api.post('/partnerships', {
                companyName: formData.companyName,
                contactName: formData.name,
                email: formData.email,
                phone: formData.phone,
                partnerType: formData.partnerType,
                message: formData.message
            })
            
            toast({
                title: 'Demande envoyée ! 🎉',
                description: 'Nous vous contacterons dans les plus brefs délais.',
                variant: 'success'
            })
            
            setFormData({
                companyName: '',
                name: '',
                email: '',
                phone: '',
                partnerType: '',
                message: '',
                acceptTerms: false
            })
            setErrors({})
        } catch (error: any) {
            console.error('Error submitting partnership:', error)
            toast({
                title: 'Erreur',
                description: error.response?.data?.message || 'Une erreur est survenue. Veuillez réessayer.',
                variant: 'destructive'
            })
        } finally {
            setSubmitting(false)
        }
    }

    const handleChange = (field: string, value: string | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }))
        }
    }

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-[#010B40] dark:via-[#010B40]/95 dark:to-[#010B40]/90">
            
            {/* ─── HERO ────────────────────────────────────────────────────── */}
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
                                className="inline-flex items-center gap-2 px-4 py-2 mb-6 border rounded-full bg-white/10 backdrop-blur-sm border-white/20"
                            >
                                <Hand className="w-4 h-4 text-[#F13544]" />
                                <span className="text-sm font-medium">Partenariats</span>
                                <Sparkles className="w-3 h-3 text-yellow-300" />
                            </motion.div>

                            <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold mb-6">
                                <span className="bg-gradient-to-r from-white via-white to-[#F13544]/80 bg-clip-text text-transparent">
                                    Devenons partenaires
                                </span>
                            </h1>

                            <p className="max-w-2xl mx-auto text-lg text-gray-200 md:text-xl">
                                Ensemble, créons un impact durable à Madagascar. Rejoignez notre réseau de partenaires
                                et contribuez à l'inclusion numérique.
                            </p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="flex flex-wrap justify-center gap-4 mt-8"
                            >
                                <Link href="#partners">
                                    <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-xl">
                                        <Users className="w-4 h-4 mr-2" />
                                        Nos partenaires
                                        <ChevronRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </Link>
                                <Link href="#contact">
                                    <Button variant="outline" className="text-white border-white/30 hover:bg-white/10">
                                        <Mail className="w-4 h-4 mr-2" />
                                        Devenir partenaire
                                    </Button>
                                </Link>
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

            {/* ─── TYPES DE PARTENARIAT ──────────────────────────────────── */}
            <section className="px-4 py-20">
                <div className="container mx-auto max-w-7xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">COMMENT NOUS ACCOMPAGNER</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-[#010B40] dark:text-white mb-4">
                            Types de partenariats
                        </h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            Découvrez les différentes façons de collaborer avec Youth Computing
                        </p>
                    </motion.div>

                    <motion.div
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="animate"
                        viewport={{ once: true }}
                        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {PARTNER_TYPES.map((type, index) => (
                            <PartnerTypeCard key={type.id} type={type} index={index} />
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ─── STATISTIQUES ────────────────────────────────────────────── */}
            <section className="px-4 py-12 bg-[#F8F9FC] dark:bg-[#010B40]/50">
                <div className="container mx-auto max-w-7xl">
                    <motion.div
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="animate"
                        viewport={{ once: true }}
                        className="grid grid-cols-2 gap-4 md:grid-cols-4"
                    >
                        {FALLBACK_STATS.map((stat, index) => {
                            const Icon = stat.icon
                            return (
                                <motion.div
                                    key={index}
                                    variants={fadeInUp}
                                    whileHover={{ y: -4 }}
                                    className="bg-white dark:bg-[#010B40] rounded-2xl p-6 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-[#202988]"
                                >
                                    <div 
                                        className="w-12 h-12 mx-auto mb-4 rounded-xl flex items-center justify-center"
                                        style={{ backgroundColor: `${stat.color}15` }}
                                    >
                                        <Icon className="w-6 h-6" style={{ color: stat.color }} />
                                    </div>
                                    <div className="text-2xl md:text-3xl font-bold text-[#010B40] dark:text-white">
                                        {stat.value}
                                    </div>
                                    <div className="text-sm text-gray-500">{stat.label}</div>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                </div>
            </section>

            {/* ─── NOS PARTENAIRES ─────────────────────────────────────────── */}
            <section id="partners" className="px-4 py-20">
                <div className="container mx-auto max-w-7xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">ILS NOUS FONT CONFIANCE</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-[#010B40] dark:text-white mb-4">
                            Nos partenaires
                        </h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            Des organisations de confiance qui soutiennent notre mission
                        </p>
                    </motion.div>

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-10 h-10 animate-spin text-[#F13544]" />
                        </div>
                    ) : partners.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                                <Hand className="w-8 h-8 text-gray-300" />
                            </div>
                            <p className="text-gray-500">Aucun partenaire pour le moment</p>
                            <p className="text-sm text-gray-400 mt-1">Revenez plus tard pour découvrir nos partenaires</p>
                        </div>
                    ) : (
                        <motion.div
                            variants={staggerContainer}
                            initial="initial"
                            whileInView="animate"
                            viewport={{ once: true }}
                            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
                        >
                            {partners.map((partner, index) => (
                                <PartnerCard key={partner._id} partner={partner} index={index} />
                            ))}
                        </motion.div>
                    )}
                </div>
            </section>

            {/* ─── AVANTAGES ────────────────────────────────────────────────── */}
            <section className="px-4 py-20 bg-[#F8F9FC] dark:bg-[#010B40]/50">
                <div className="container mx-auto max-w-7xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">POURQUOI NOUS REJOINDRE</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-[#010B40] dark:text-white mb-4">
                            Avantages du partenariat
                        </h2>
                    </motion.div>

                    <motion.div
                        variants={staggerContainer}
                        initial="initial"
                        whileInView="animate"
                        viewport={{ once: true }}
                        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                    >
                        {[
                            {
                                icon: Rocket,
                                title: 'Visibilité accrue',
                                description: 'Mettez en avant votre marque auprès de notre communauté engagée.',
                                color: '#F13544'
                            },
                            {
                                icon: Users,
                                title: 'Réseau d\'influence',
                                description: 'Connectez-vous avec des acteurs clés de l\'écosystème numérique.',
                                color: '#3B82F6'
                            },
                            {
                                icon: Award,
                                title: 'Impact social',
                                description: 'Contribuez à l\'inclusion numérique et au développement durable.',
                                color: '#10B981'
                            },
                            {
                                icon: Zap,
                                title: 'Innovation',
                                description: 'Accédez aux dernières innovations et talents du secteur.',
                                color: '#F59E0B'
                            },
                            {
                                icon: Heart,
                                title: 'Reconnaissance',
                                description: 'Soyez reconnu comme un acteur engagé pour la transformation digitale.',
                                color: '#EC4899'
                            },
                            {
                                icon: TrendingUp,
                                title: 'Développement',
                                description: 'Participez à des projets de grande envergure et à fort impact.',
                                color: '#8B5CF6'
                            }
                        ].map((benefit, index) => {
                            const Icon = benefit.icon
                            return (
                                <motion.div
                                    key={index}
                                    variants={fadeInUp}
                                    whileHover={{ y: -4 }}
                                    className="bg-white dark:bg-[#010B40] rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-[#202988]"
                                >
                                    <div 
                                        className="w-12 h-12 mb-4 rounded-xl flex items-center justify-center"
                                        style={{ backgroundColor: `${benefit.color}15` }}
                                    >
                                        <Icon className="w-6 h-6" style={{ color: benefit.color }} />
                                    </div>
                                    <h3 className="font-bold text-[#010B40] dark:text-white mb-2">
                                        {benefit.title}
                                    </h3>
                                    <p className="text-sm text-gray-500">{benefit.description}</p>
                                </motion.div>
                            )
                        })}
                    </motion.div>
                </div>
            </section>

            {/* ─── FORMULAIRE DE CONTACT ────────────────────────────────── */}
            <section id="contact" className="px-4 py-20">
                <div className="container mx-auto max-w-5xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-[#F13544]/10 rounded-full border border-[#F13544]/20">
                            <span className="text-sm font-medium text-[#F13544]">DEVENIR PARTENAIRE</span>
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold text-[#010B40] dark:text-white mb-4">
                            Parlons de votre projet
                        </h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            Remplissez le formulaire ci-dessous et nous vous contacterons pour discuter
                            des opportunités de partenariat.
                        </p>
                    </motion.div>

                    <motion.div
                        variants={fadeInUp}
                        initial="initial"
                        whileInView="animate"
                        viewport={{ once: true }}
                    >
                        <Card className="border-0 shadow-2xl overflow-hidden">
                            <div className="bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white">
                                <div className="flex items-center gap-3">
                                    <Hand className="w-6 h-6" />
                                    <div>
                                        <h3 className="text-xl font-bold">Demande de partenariat</h3>
                                        <p className="opacity-80 text-sm">Remplissez tous les champs obligatoires</p>
                                    </div>
                                </div>
                            </div>

                            <CardContent className="p-6 md:p-8">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div>
                                            <Label className="text-gray-700 dark:text-gray-300">
                                                Nom de l'organisation <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-1.5">
                                                <Building className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    value={formData.companyName}
                                                    onChange={(e) => handleChange('companyName', e.target.value)}
                                                    className={`pl-10 h-12 rounded-xl ${errors.companyName ? 'border-red-500' : ''}`}
                                                    placeholder="Ex: Entreprise SAS"
                                                />
                                            </div>
                                            {errors.companyName && (
                                                <p className="text-red-500 text-sm mt-1">{errors.companyName}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label className="text-gray-700 dark:text-gray-300">
                                                Votre nom <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-1.5">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    value={formData.name}
                                                    onChange={(e) => handleChange('name', e.target.value)}
                                                    className={`pl-10 h-12 rounded-xl ${errors.name ? 'border-red-500' : ''}`}
                                                    placeholder="Jean Dupont"
                                                />
                                            </div>
                                            {errors.name && (
                                                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid gap-6 md:grid-cols-2">
                                        <div>
                                            <Label className="text-gray-700 dark:text-gray-300">
                                                Email <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-1.5">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    type="email"
                                                    value={formData.email}
                                                    onChange={(e) => handleChange('email', e.target.value)}
                                                    className={`pl-10 h-12 rounded-xl ${errors.email ? 'border-red-500' : ''}`}
                                                    placeholder="contact@entreprise.com"
                                                />
                                            </div>
                                            {errors.email && (
                                                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                                            )}
                                        </div>

                                        <div>
                                            <Label className="text-gray-700 dark:text-gray-300">
                                                Téléphone <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-1.5">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    value={formData.phone}
                                                    onChange={(e) => handleChange('phone', e.target.value)}
                                                    className={`pl-10 h-12 rounded-xl ${errors.phone ? 'border-red-500' : ''}`}
                                                    placeholder="+261 34 12 345 67"
                                                />
                                            </div>
                                            {errors.phone && (
                                                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <Label className="text-gray-700 dark:text-gray-300">
                                            Type de partenariat <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="grid grid-cols-2 gap-2 mt-1.5">
                                            {PARTNER_TYPES.map((type) => {
                                                const Icon = type.icon
                                                const isSelected = formData.partnerType === type.id
                                                return (
                                                    <button
                                                        key={type.id}
                                                        type="button"
                                                        onClick={() => handleChange('partnerType', type.id)}
                                                        className={`p-3 rounded-xl border-2 transition-all text-left ${
                                                            isSelected 
                                                                ? `border-[#F13544] bg-[#F13544]/5` 
                                                                : 'border-gray-200 hover:border-gray-300'
                                                        }`}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Icon className="w-4 h-4" style={{ color: type.color }} />
                                                            <span className="text-sm font-medium">{type.label}</span>
                                                        </div>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                        {errors.partnerType && (
                                            <p className="text-red-500 text-sm mt-1">{errors.partnerType}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Label className="text-gray-700 dark:text-gray-300">
                                            Message <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative mt-1.5">
                                            <MessageCircle className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                            <Textarea
                                                value={formData.message}
                                                onChange={(e) => handleChange('message', e.target.value)}
                                                className={`pl-10 min-h-[120px] rounded-xl ${errors.message ? 'border-red-500' : ''}`}
                                                placeholder="Décrivez votre projet de partenariat, vos objectifs et attentes..."
                                            />
                                        </div>
                                        {errors.message && (
                                            <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                                        )}
                                    </div>

                                    <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#202988]/20 rounded-xl">
                                        <input
                                            type="checkbox"
                                            id="acceptTerms"
                                            checked={formData.acceptTerms}
                                            onChange={(e) => handleChange('acceptTerms', e.target.checked)}
                                            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#F13544] focus:ring-[#F13544]"
                                        />
                                        <Label htmlFor="acceptTerms" className="text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
                                            J'accepte que mes données soient utilisées pour le traitement de ma demande de partenariat
                                            et être contacté par l'équipe de Youth Computing.
                                        </Label>
                                    </div>
                                    {errors.acceptTerms && (
                                        <p className="text-red-500 text-sm">{errors.acceptTerms}</p>
                                    )}

                                    <Button
                                        type="submit"
                                        className="w-full bg-gradient-to-r from-[#F13544] to-[#F13544]/80 hover:shadow-xl transition-all duration-300 h-12 text-base font-semibold"
                                        disabled={submitting}
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Envoi en cours...
                                            </>
                                        ) : (
                                            <>
                                                <Send className="w-4 h-4 mr-2" />
                                                Envoyer la demande
                                                <ChevronRight className="w-4 h-4 ml-2" />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </section>

            {/* ─── CTA ────────────────────────────────────────────────────── */}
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
                            <Crown className="w-12 h-12" />
                        </div>

                        <h2 className="mb-4 text-3xl md:text-4xl lg:text-5xl font-bold">
                            Prêt à devenir partenaire ?
                        </h2>

                        <p className="max-w-2xl mx-auto mb-8 text-lg text-white/80">
                            Rejoignez notre réseau de partenaires et contribuez à l'inclusion numérique à Madagascar.
                            Ensemble, construisons un avenir meilleur.
                        </p>

                        <div className="flex flex-col justify-center gap-4 sm:flex-row">
                            <Link href="#contact">
                                <Button className="bg-white text-[#010B40] hover:bg-white/90 shadow-xl px-8 py-6 text-lg">
                                    <Hand className="w-5 h-5 mr-2" />
                                    Devenir partenaire
                                    <ArrowRight className="w-5 h-5 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/contact">
                                <Button variant="outline" className="text-white border-2 border-white hover:bg-white/10 px-8 py-6 text-lg">
                                    <MessageCircle className="w-5 h-5 mr-2" />
                                    Nous contacter
                                </Button>
                            </Link>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-white/60">
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" />
                                <span>Réponse sous 48h</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" />
                                <span>Accompagnement personnalisé</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" />
                                <span>Projets sur mesure</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </main>
    )
}