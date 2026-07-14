// src/app/(public)/formations/page.tsx
'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
    Search, Clock, Users, Star, ChevronRight, Laptop, Shield,
    Database, Code, Cloud, Smartphone, Calendar, MapPin,
    AlertCircle, BookOpen, Zap, Award, TrendingUp, X, Loader2,
    SlidersHorizontal, Tag, CreditCard, CheckCircle, BadgePercent,
    ArrowRight, Play, Globe, Monitor, Building2, Sparkles,
    GraduationCap, Target, Rocket, Briefcase, Gift, Crown, RefreshCw
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { formationsService } from '@/services/formations.service'
import type { Formation, FormationSession } from '@/types/formation.types'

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

// ─── CONFIGURATIONS ──────────────────────────────────────────────────────────

const CATEGORY_CONFIG: Record<string, { icon: React.ElementType; label: string; color: string; bg: string; border: string }> = {
    programmation: { 
        icon: Code, 
        label: 'Programmation', 
        color: '#8B5CF6', 
        bg: 'from-purple-500 to-indigo-700',
        border: 'border-purple-200'
    },
    cybersecurite: { 
        icon: Shield, 
        label: 'Cybersécurité', 
        color: '#EF4444', 
        bg: 'from-red-500 to-rose-700',
        border: 'border-red-200'
    },
    data: { 
        icon: Database, 
        label: 'Data & IA', 
        color: '#3B82F6', 
        bg: 'from-blue-500 to-indigo-700',
        border: 'border-blue-200'
    },
    cloud: { 
        icon: Cloud, 
        label: 'Cloud Computing', 
        color: '#06B6D4', 
        bg: 'from-sky-500 to-cyan-700',
        border: 'border-sky-200'
    },
    design: { 
        icon: Smartphone, 
        label: 'Design UI/UX', 
        color: '#EC4899', 
        bg: 'from-pink-500 to-rose-600',
        border: 'border-pink-200'
    },
    marketing: { 
        icon: Laptop, 
        label: 'Marketing Digital', 
        color: '#10B981', 
        bg: 'from-emerald-500 to-teal-700',
        border: 'border-emerald-200'
    },
    gestion: { 
        icon: Briefcase, 
        label: 'Gestion de Projet', 
        color: '#F59E0B', 
        bg: 'from-amber-500 to-orange-700',
        border: 'border-amber-200'
    },
}

const LEVEL_LABELS: Record<string, { label: string; color: string; bg: string }> = {
    debutant: { label: 'Débutant', color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
    intermediaire: { label: 'Intermédiaire', color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
    avance: { label: 'Avancé', color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
    expert: { label: 'Expert', color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const getCategoryConfig = (category: string) => {
    const key = category?.toLowerCase() || ''
    return CATEGORY_CONFIG[key] ?? {
        icon: Code,
        label: category || 'Formation',
        color: '#6B7280',
        bg: 'from-gray-500 to-gray-700',
        border: 'border-gray-200'
    }
}

const getLevelConfig = (level: string) => {
    return LEVEL_LABELS[level?.toLowerCase()] ?? {
        label: level || 'Débutant',
        color: 'text-gray-600',
        bg: 'bg-gray-50 border-gray-200'
    }
}

const formatDate = (dateString: string) => {
    if (!dateString) return 'Date non définie'
    try {
        return new Date(dateString).toLocaleDateString('fr-FR', { 
            day: 'numeric', 
            month: 'long', 
            year: 'numeric' 
        })
    } catch {
        return dateString
    }
}

// ✅ Fonction de formatage de prix avec devise
const formatPrice = (price: number | undefined, currency?: string): string => {
    if (!price || price === 0) return 'Gratuit'
    
    const curr = currency?.toUpperCase() || 'MGA'
    
    switch(curr) {
        case 'MGA':
        case 'AR':
            return `${price.toLocaleString('fr-MG')} Ar`
        case 'EUR':
            return `${price.toLocaleString('fr-FR')} €`
        case 'USD':
            return `$${price.toLocaleString('en-US')}`
        default:
            return `${price.toLocaleString()} ${curr}`
    }
}

// ✅ Fonction pour obtenir le prix d'une formation - CORRIGÉE
const getFormationPrice = (formation: Formation): { price: number; currency: string; discount?: number; isFree: boolean } => {
    // Vérifier si price est un objet ou une valeur directe
    let price = 0
    let currency = 'MGA'
    let discount: number | undefined = undefined
    let isFree = false
    
    if (formation.price && typeof formation.price === 'object') {
        // Structure: { amount, currency, isFree, discountedPrice }
        price = formation.price.amount || 0
        currency = formation.price.currency || 'MGA'
        isFree = formation.price.isFree || price === 0
        discount = formation.price.discountedPrice
    } else if (typeof formation.price === 'number') {
        // Structure directe: number
        price = formation.price
        currency = formation.currency || 'MGA'
        isFree = price === 0
        discount = formation.discountedPrice
    } else {
        // Fallback
        price = formation.cost || 0
        currency = formation.currency || 'MGA'
        isFree = price === 0
    }
    
    return { price, currency, discount, isFree }
}

// ✅ Fonction pour obtenir le prix d'une session
const getSessionPrice = (session: FormationSession, defaultPrice: number, defaultCurrency: string): { price: number; currency: string; discount?: number; isFree: boolean } => {
    let price = defaultPrice
    let currency = defaultCurrency
    let discount: number | undefined = undefined
    let isFree = defaultPrice === 0
    
    if (session.price && typeof session.price === 'object') {
        price = session.price.amount || defaultPrice
        currency = session.price.currency || defaultCurrency
        isFree = session.price.isFree || price === 0
        discount = session.price.discountedPrice
    } else if (typeof session.price === 'number') {
        price = session.price
        currency = session.currency || defaultCurrency
        isFree = price === 0
    }
    
    return { price, currency, discount, isFree }
}

// ─── SESSION STATUS ──────────────────────────────────────────────────────────

const getSessionStatus = (session: FormationSession) => {
    const now = new Date()
    const startDate = new Date(session.startDate)
    const endDate = new Date(session.endDate)
    const currentStudents = session.currentStudents || session.currentParticipants || 0
    const maxStudents = session.maxStudents || session.maxParticipants || 0
    
    if (session.status === 'annulee') {
        return { label: 'Annulée', color: 'bg-red-500', text: 'text-red-600', dot: 'bg-red-400' }
    }
    if (session.status === 'terminee') {
        return { label: 'Terminée', color: 'bg-gray-500', text: 'text-gray-500', dot: 'bg-gray-400' }
    }
    if (currentStudents >= maxStudents) {
        return { label: 'Complète', color: 'bg-amber-500', text: 'text-amber-600', dot: 'bg-amber-400' }
    }
    if (now < startDate) {
        return { label: 'À venir', color: 'bg-emerald-500', text: 'text-emerald-600', dot: 'bg-emerald-400' }
    }
    if (now >= startDate && now <= endDate) {
        return { label: 'En cours', color: 'bg-blue-500', text: 'text-blue-600', dot: 'bg-blue-400' }
    }
    return { label: 'Planifiée', color: 'bg-purple-500', text: 'text-purple-600', dot: 'bg-purple-400' }
}

// ─── STATS ────────────────────────────────────────────────────────────────────

const STATS = [
    { icon: BookOpen, value: '20+', label: 'Formations disponibles', description: 'Programmes variés et actualisés' },
    { icon: Users, value: '1 200+', label: 'Apprenants formés', description: 'Une communauté grandissante' },
    { icon: Award, value: '95%', label: 'Taux de satisfaction', description: 'Recommandé par nos apprenants' },
    { icon: TrendingUp, value: '85%', label: "Taux d'insertion", description: '6 mois après la formation' },
]

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// ✅ Composant Prix - Version corrigée avec formation en paramètre
const PriceDisplay = ({ formation, size = 'lg' }: { 
    formation: Formation;
    size?: 'sm' | 'md' | 'lg' 
}) => {
    const { price, currency, discount, isFree } = getFormationPrice(formation)
    const hasDiscount = discount && discount < price && discount > 0 && !isFree
    const displayPrice = hasDiscount ? discount : price
    const priceClass = size === 'lg' ? 'text-3xl' : size === 'md' ? 'text-2xl' : 'text-lg'
    const currencyClass = size === 'lg' ? 'text-lg' : size === 'md' ? 'text-base' : 'text-sm'
    
    if (isFree || price === 0) {
        return (
            <div className="flex items-center gap-2">
                <span className={`font-bold text-emerald-600 ${priceClass}`}>Gratuit</span>
                <Gift className="w-5 h-5 text-emerald-500" />
            </div>
        )
    }
    
    return (
        <div className="space-y-0.5">
            <div className="flex items-baseline gap-2">
                <span className={`font-bold ${priceClass}`} style={{ color: COLORS.crimson }}>
                    {formatPrice(displayPrice, currency)}
                </span>
                {hasDiscount && (
                    <span className={`text-gray-400 line-through ${currencyClass}`}>
                        {formatPrice(price, currency)}
                    </span>
                )}
            </div>
            {hasDiscount && (
                <div className="flex items-center gap-1">
                    <BadgePercent className="w-3 h-3 text-[#F13544]" />
                    <span className="text-xs font-semibold text-[#F13544]">
                        -{Math.round((1 - (displayPrice || 0) / price) * 100)}% de réduction
                    </span>
                </div>
            )}
        </div>
    )
}

// ✅ SessionPriceDisplay - Pour les sessions
const SessionPriceDisplay = ({ session, defaultPrice, defaultCurrency, size = 'md' }: { 
    session: FormationSession;
    defaultPrice: number;
    defaultCurrency: string;
    size?: 'sm' | 'md' | 'lg' 
}) => {
    const { price, currency, discount, isFree } = getSessionPrice(session, defaultPrice, defaultCurrency)
    const hasDiscount = discount && discount < price && discount > 0 && !isFree
    const displayPrice = hasDiscount ? discount : price
    const priceClass = size === 'lg' ? 'text-3xl' : size === 'md' ? 'text-2xl' : 'text-lg'
    const currencyClass = size === 'lg' ? 'text-lg' : size === 'md' ? 'text-base' : 'text-sm'
    
    if (isFree || price === 0) {
        return (
            <div className="flex items-center gap-2">
                <span className={`font-bold text-emerald-600 ${priceClass}`}>Gratuit</span>
                <Gift className="w-4 h-4 text-emerald-500" />
            </div>
        )
    }
    
    return (
        <div className="space-y-0.5">
            <div className="flex items-baseline gap-2">
                <span className={`font-bold ${priceClass}`} style={{ color: COLORS.crimson }}>
                    {formatPrice(displayPrice, currency)}
                </span>
                {hasDiscount && (
                    <span className={`text-gray-400 line-through ${currencyClass}`}>
                        {formatPrice(price, currency)}
                    </span>
                )}
            </div>
            {hasDiscount && (
                <div className="flex items-center gap-1">
                    <BadgePercent className="w-3 h-3 text-[#F13544]" />
                    <span className="text-xs font-semibold text-[#F13544]">
                        -{Math.round((1 - (displayPrice || 0) / price) * 100)}% de réduction
                    </span>
                </div>
            )}
        </div>
    )
}

// ✅ FormationCard - Version corrigée
function FormationCard({ formation, index, onRegister }: { 
    formation: Formation; 
    index: number; 
    onRegister: (formation: Formation) => void 
}) {
    const config = getCategoryConfig(formation.category)
    const Icon = config.icon
    const levelConfig = getLevelConfig(formation.level)
    const { price, isFree, discount } = getFormationPrice(formation)
    const hasDiscount = discount && discount < price && discount > 0 && !isFree
    
    // Stats des sessions
    const totalSessions = formation.sessions?.length || 0
    const availableSessions = formation.sessions?.filter(
        s => s.status !== 'annulee' && s.status !== 'terminee' && 
             (s.currentStudents || s.currentParticipants || 0) < (s.maxStudents || s.maxParticipants || 0)
    ).length || 0

    return (
        <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.35), ease: [0.215, 0.61, 0.355, 1] }}
            className="h-full"
        >
            <Card className="h-full overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 group bg-white flex flex-col">
                {/* Header avec gradient */}
                <div className={`relative h-52 overflow-hidden bg-gradient-to-br ${config.bg} flex-shrink-0`}>
                    <div className="absolute inset-0 opacity-10">
                        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white translate-x-1/3 -translate-y-1/3" />
                        <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white -translate-x-1/3 translate-y-1/3" />
                    </div>

                    {/* Badges */}
                    <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
                        <span className="px-3 py-1 text-xs font-semibold text-white rounded-full bg-white/20 backdrop-blur-sm border border-white/30">
                            {config.label}
                        </span>
                        {formation.isFeatured && (
                            <span className="px-3 py-1 text-xs font-semibold text-white rounded-full bg-amber-500/80 backdrop-blur-sm border border-amber-400/50 flex items-center gap-1">
                                <Star className="w-3 h-3 fill-white" />
                                À la une
                            </span>
                        )}
                    </div>

                    {/* Niveau */}
                    <div className="absolute top-4 right-4 z-10">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${levelConfig.bg} ${levelConfig.color}`}>
                            {levelConfig.label}
                        </span>
                    </div>

                    {/* Badge PROMO */}
                    {hasDiscount && (
                        <div className="absolute top-16 left-4 z-10">
                            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F13544] text-white rounded-full shadow-lg animate-pulse">
                                <BadgePercent className="w-4 h-4" />
                                <span className="text-xs font-bold">PROMO</span>
                            </div>
                        </div>
                    )}

                    {/* Icône centrale */}
                    <div className="flex items-center justify-center w-full h-full">
                        <div className="relative">
                            <div className="absolute inset-0 bg-white/10 rounded-full blur-xl scale-150" />
                            <div className="relative w-20 h-20 rounded-full bg-white/15 backdrop-blur-sm border border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                <Icon className="w-9 h-9 text-white" />
                            </div>
                        </div>
                    </div>

                    {/* Durée */}
                    {formation.duration && (
                        <div className="absolute bottom-4 left-4 z-10">
                            <span className="px-3 py-1 text-xs font-medium text-white/80 rounded-full bg-black/20 backdrop-blur-sm flex items-center gap-1.5">
                                <Clock className="w-3 h-3" />
                                {formation.duration}
                            </span>
                        </div>
                    )}

                    {/* Sessions disponibles */}
                    {totalSessions > 0 && (
                        <div className="absolute bottom-4 right-4 z-10">
                            <span className="px-3 py-1 text-xs font-medium text-white/80 rounded-full bg-black/20 backdrop-blur-sm flex items-center gap-1.5">
                                <Calendar className="w-3 h-3" />
                                {availableSessions} session{availableSessions !== 1 ? 's' : ''} dispo
                            </span>
                        </div>
                    )}
                </div>

                <CardContent className="p-5 flex flex-col flex-1">
                    {/* Méta-infos */}
                    <div className="flex items-center justify-between mb-3 text-sm text-gray-500">
                        <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4" />
                            <span>{formation.stats?.students ?? 0} apprenants</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                            <span className="font-semibold text-gray-700">
                                {formation.stats?.rating ?? '4.8'}
                            </span>
                        </div>
                        {formation.mode && (
                            <div className="flex items-center gap-1">
                                {formation.mode === 'en_ligne' && <Monitor className="w-3.5 h-3.5 text-blue-500" />}
                                {formation.mode === 'presentiel' && <Building2 className="w-3.5 h-3.5 text-amber-500" />}
                                {formation.mode === 'hybride' && <Globe className="w-3.5 h-3.5 text-purple-500" />}
                            </div>
                        )}
                    </div>

                    {/* Titre */}
                    <h3 className="text-base font-bold text-[#010B40] mb-2 group-hover:text-[#F13544] transition-colors duration-300 line-clamp-2 leading-snug">
                        {formation.title}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4 leading-relaxed flex-1">
                        {formation.shortDescription || formation.description?.substring(0, 120) || 'Description à venir...'}
                    </p>

                    {/* ✅ PRIX - Section corrigée */}
                    <div className="mb-4 p-4 rounded-xl bg-gradient-to-r from-[#010B40]/5 to-[#F13544]/5 border border-[#010B40]/10">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-400 mb-0.5 flex items-center gap-1">
                                    <Tag className="w-3 h-3" />
                                    Tarif formation
                                </p>
                                <PriceDisplay formation={formation} size="lg" />
                            </div>
                            <div className={`flex items-center justify-center w-12 h-12 rounded-full ${isFree ? 'bg-emerald-100' : 'bg-[#F13544]/10'}`}>
                                {isFree ? (
                                    <Gift className="w-6 h-6 text-emerald-600" />
                                ) : hasDiscount ? (
                                    <BadgePercent className="w-6 h-6 text-[#F13544]" />
                                ) : (
                                    <CreditCard className="w-6 h-6 text-[#F13544]" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Boutons d'action */}
                    <div className="flex gap-2 mt-auto">
                        <Link href={`/formations/${formation.slug}`} className="flex-1">
                            <Button
                                variant="outline"
                                className="w-full border-[#010B40]/20 text-[#010B40] hover:border-[#F13544] hover:text-[#F13544] transition-all duration-300 text-sm rounded-xl"
                            >
                                <BookOpen className="w-3.5 h-3.5 mr-1.5" />
                                Détails
                            </Button>
                        </Link>
                        <Button
                            onClick={() => onRegister(formation)}
                            className="bg-[#F13544] hover:bg-[#F13544]/90 active:scale-95 text-white shadow-md hover:shadow-[#F13544]/40 hover:shadow-lg transition-all duration-300 text-sm px-5 rounded-xl font-semibold"
                        >
                            S'inscrire
                            <ArrowRight className="w-3.5 h-3.5 ml-1.5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </motion.div>
    )
}

// ✅ SessionCard - Version corrigée
function SessionCard({ session, defaultPrice, defaultCurrency }: { 
    session: FormationSession; 
    defaultPrice: number; 
    defaultCurrency: string; 
}) {
    const status = getSessionStatus(session)
    const currentStudents = session.currentStudents || session.currentParticipants || 0
    const maxStudents = session.maxStudents || session.maxParticipants || 0
    const isAvailable = session.status !== 'annulee' && session.status !== 'terminee' && currentStudents < maxStudents
    const availableSpots = maxStudents - currentStudents
    const fillPercent = maxStudents > 0 ? Math.round((currentStudents / maxStudents) * 100) : 0
    const LocationIcon = getLocationIcon(session.location)
    const { isFree, hasDiscount } = getSessionPrice(session, defaultPrice, defaultCurrency)

    return (
        <Card className="border border-gray-100 hover:border-[#F13544]/40 hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden">
            <CardContent className="p-0">
                <div className="h-1 bg-gradient-to-r from-[#010B40] to-[#F13544]" />
                
                <div className="px-5 pt-4 pb-3 bg-gray-50/50 border-b border-gray-100">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${status.color} text-white`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${status.dot} animate-pulse`} />
                            {status.label}
                        </span>
                        {!isAvailable && session.status !== 'annulee' && session.status !== 'terminee' && (
                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-400 text-amber-600 bg-amber-50">
                                Liste d'attente
                            </span>
                        )}
                        {availableSpots <= 3 && availableSpots > 0 && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-200">
                                <AlertCircle className="w-3 h-3" />
                                Dernières places !
                            </span>
                        )}
                        {hasDiscount && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#F13544] text-white">
                                <BadgePercent className="w-3 h-3" />
                                Promo
                            </span>
                        )}
                    </div>
                </div>

                <div className="p-5">
                    <h4 className="font-bold text-[#010B40] mb-3 text-base">
                        {session.title || `Session du ${formatDate(session.startDate)}`}
                    </h4>

                    <div className="grid grid-cols-1 gap-2 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#F13544]/10 flex-shrink-0">
                                <Calendar className="w-3.5 h-3.5 text-[#F13544]" />
                            </div>
                            <span>
                                Du <strong className="text-gray-800">{formatDate(session.startDate)}</strong>
                                {' '}au <strong className="text-gray-800">{formatDate(session.endDate)}</strong>
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#F13544]/10 flex-shrink-0">
                                <LocationIcon className="w-3.5 h-3.5 text-[#F13544]" />
                            </div>
                            <span>{getLocationText(session.location)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-[#F13544]/10 flex-shrink-0">
                                <Users className="w-3.5 h-3.5 text-[#F13544]" />
                            </div>
                            <span>
                                <strong className={availableSpots === 0 ? 'text-red-600' : 'text-emerald-600'}>
                                    {availableSpots}
                                </strong> place{availableSpots !== 1 ? 's' : ''} disponible{availableSpots !== 1 ? 's' : ''} sur {maxStudents}
                            </span>
                        </div>
                    </div>

                    <div className="mb-4">
                        <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-gray-400">Taux de remplissage</span>
                            <span className={`font-bold ${
                                fillPercent >= 90 ? 'text-red-600' : 
                                fillPercent >= 70 ? 'text-amber-600' : 
                                'text-emerald-600'
                            }`}>
                                {fillPercent}%
                            </span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-700 ${
                                    fillPercent >= 90 ? 'bg-red-500' : 
                                    fillPercent >= 70 ? 'bg-amber-500' : 
                                    'bg-emerald-500'
                                }`}
                                style={{ width: `${fillPercent}%` }}
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-gray-100">
                        <div>
                            <p className="text-xs text-gray-400 mb-0.5">Tarif session</p>
                            <SessionPriceDisplay 
                                session={session} 
                                defaultPrice={defaultPrice} 
                                defaultCurrency={defaultCurrency} 
                                size="md" 
                            />
                        </div>

                        <Link href={`/formations/inscription/${session._id}`}>
                            <Button
                                disabled={!isAvailable}
                                className={`
                                    relative overflow-hidden font-semibold rounded-xl px-5 py-2.5 shadow-md transition-all duration-300
                                    ${isAvailable
                                        ? 'bg-[#F13544] hover:bg-[#F13544]/90 active:scale-95 text-white hover:shadow-[#F13544]/40 hover:shadow-lg group'
                                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                    }
                                `}
                            >
                                {isAvailable ? (
                                    <>
                                        <span className="relative z-10 flex items-center gap-2">
                                            S'inscrire
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                    </>
                                ) : (
                                    'Session complète'
                                )}
                            </Button>
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

const getLocationText = (location: any): string => {
    if (!location) return 'Lieu non spécifié'
    if (typeof location === 'string') return location
    if (location.city) return location.city
    if (location.address) return location.address
    if (location.type === 'en_ligne') return 'En ligne'
    if (location.type === 'physique') return 'Présentiel'
    if (location.type === 'hybride') return 'Hybride'
    return 'Lieu non spécifié'
}

const getLocationIcon = (location: any) => {
    if (!location) return MapPin
    if (typeof location === 'string' && location.toLowerCase().includes('ligne')) return Monitor
    if (location.type === 'en_ligne' || location.isOnline) return Monitor
    if (location.type === 'hybride') return Globe
    return Building2
}

// ─── ANIMATIONS ──────────────────────────────────────────────────────────────

const fadeUp = { 
    initial: { opacity: 0, y: 24 }, 
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1] }
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function FormationsPage() {
    const [formations, setFormations] = useState<Formation[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [selectedLevel, setSelectedLevel] = useState('all')
    const [showMobileFilters, setShowMobileFilters] = useState(false)

    const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null)
    const [sessions, setSessions] = useState<FormationSession[]>([])
    const [loadingSessions, setLoadingSessions] = useState(false)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    useEffect(() => {
        const load = async () => {
            try {
                const response = await formationsService.getFormations({ 
                    limit: 50,
                    isPublished: true 
                })
                setFormations(response.data ?? [])
            } catch (error) {
                console.error('Error loading formations:', error)
                setFormations([])
            } finally {
                setIsLoading(false)
            }
        }
        load()
    }, [])

    const categories = useMemo(
        () => ['all', ...Array.from(new Set(formations.map(f => f.category).filter(Boolean)))],
        [formations]
    )

    const levels = useMemo(
        () => ['all', ...Array.from(new Set(formations.map(f => f.level).filter(Boolean)))],
        [formations]
    )

    const filteredFormations = useMemo(
        () => formations.filter(f => {
            if (!f.isPublished) return false
            if (selectedCategory !== 'all' && f.category !== selectedCategory) return false
            if (selectedLevel !== 'all' && f.level !== selectedLevel) return false
            if (searchTerm) {
                const q = searchTerm.toLowerCase()
                return f.title?.toLowerCase().includes(q) || 
                       f.description?.toLowerCase().includes(q) || 
                       f.category?.toLowerCase().includes(q) ||
                       f.shortDescription?.toLowerCase().includes(q)
            }
            return true
        }),
        [formations, selectedCategory, selectedLevel, searchTerm]
    )

    const activeFiltersCount = [selectedCategory !== 'all', selectedLevel !== 'all', searchTerm !== ''].filter(Boolean).length

    const resetFilters = useCallback(() => {
        setSearchTerm('')
        setSelectedCategory('all')
        setSelectedLevel('all')
    }, [])

    const handleOpenRegister = useCallback(async (formation: Formation) => {
        setSelectedFormation(formation)
        setIsDialogOpen(true)
        setLoadingSessions(true)
        setSessions([])
        try {
            const sessionsData = await formationsService.getSessions(formation._id)
            setSessions(Array.isArray(sessionsData) ? sessionsData : [])
        } catch (error) {
            console.error('Error loading sessions:', error)
            setSessions([])
        } finally {
            setLoadingSessions(false)
        }
    }, [])

    const handleCloseDialog = useCallback(() => {
        setIsDialogOpen(false)
        setTimeout(() => { 
            setSelectedFormation(null)
            setSessions([])
        }, 300)
    }, [])

    return (
        <main className="min-h-screen bg-gradient-to-b from-white to-[#F5F7FA]">

            {/* ── HERO ── */}
            <section className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-[#010B40] via-[#010B40]/95 to-[#F13544]/80">
                    <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(241,53,68,0.2)_0px,transparent_60%),radial-gradient(at_80%_80%,rgba(1,11,64,0.4)_0px,transparent_50%)]" />
                    <div className="absolute top-10 right-20 w-96 h-96 bg-[#F13544]/10 rounded-full blur-[100px] animate-pulse" />
                    <div className="absolute bottom-0 left-10 w-64 h-64 bg-white/5 rounded-full blur-[80px]" />
                </div>
                <div className="relative z-10 px-4 pt-28 pb-24">
                    <div className="container mx-auto max-w-7xl">
                        <motion.div
                            variants={fadeUp}
                            initial="initial"
                            animate="animate"
                            className="max-w-3xl mx-auto text-center text-white"
                        >
                            <motion.div
                                initial={{ scale: 0.85, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ delay: 0.15, duration: 0.5 }}
                                className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full bg-white/10 backdrop-blur-sm border border-white/20"
                            >
                                <Sparkles className="w-4 h-4 text-[#F13544]" />
                                <span className="text-sm font-medium">Programmes certifiants · Madagascar</span>
                            </motion.div>
                            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                                Maîtrisez les{' '}
                                <span className="bg-gradient-to-r from-white to-[#F13544]/80 bg-clip-text text-transparent">
                                    technologies
                                </span>{' '}
                                de demain
                            </h1>
                            <p className="text-lg md:text-xl text-white/75 mb-10 max-w-2xl mx-auto leading-relaxed">
                                Des formations intensives et certifiantes dispensées par des experts, 
                                conçues pour booster votre carrière dans le numérique.
                            </p>
                            <div className="relative max-w-xl mx-auto">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                                <input
                                    type="text"
                                    placeholder="Rechercher une formation, une technologie…"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                    className="w-full py-4 pl-12 pr-12 rounded-2xl bg-white text-gray-800 placeholder-gray-400 shadow-2xl focus:outline-none focus:ring-2 focus:ring-[#F13544]/40 transition-all"
                                />
                                {searchTerm && (
                                    <button 
                                        onClick={() => setSearchTerm('')} 
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ── STATS ── */}
            <section className="relative z-20 px-4 -mt-10">
                <div className="container mx-auto max-w-7xl">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4, duration: 0.6 }}
                        className="grid grid-cols-2 md:grid-cols-4 gap-4"
                    >
                        {STATS.map(({ icon: Icon, value, label, description }) => (
                            <div key={label} className="bg-white rounded-2xl p-5 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 group">
                                <div className="w-10 h-10 rounded-xl bg-[#FEE8EA] flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                                    <Icon className="w-5 h-5 text-[#F13544]" />
                                </div>
                                <div className="text-2xl font-bold text-[#010B40]">{value}</div>
                                <div className="text-sm font-semibold text-gray-700 mt-1">{label}</div>
                                <div className="text-xs text-gray-400 mt-0.5">{description}</div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ── FILTRES ── */}
            <section className="px-4 py-10">
                <div className="container mx-auto max-w-7xl">
                    <motion.div 
                        initial={{ opacity: 0, y: 16 }} 
                        whileInView={{ opacity: 1, y: 0 }} 
                        viewport={{ once: true }} 
                        transition={{ duration: 0.5 }}
                    >
                        <div className="md:hidden flex items-center justify-between mb-4">
                            <p className="text-sm text-gray-500">
                                {filteredFormations.length} formation{filteredFormations.length !== 1 ? 's' : ''}
                            </p>
                            <button
                                onClick={() => setShowMobileFilters(v => !v)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium"
                            >
                                <SlidersHorizontal className="w-4 h-4" />
                                Filtres
                                {activeFiltersCount > 0 && (
                                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#F13544] text-white text-xs">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </button>
                        </div>
                        <div className={`md:flex items-start gap-8 ${showMobileFilters ? 'flex flex-col' : 'hidden md:flex'}`}>
                            <div className="flex-1">
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Catégorie</p>
                                <div className="flex flex-wrap gap-2">
                                    {categories.map(cat => {
                                        const isActive = selectedCategory === cat
                                        const config = cat !== 'all' ? getCategoryConfig(cat) : null
                                        return (
                                            <button
                                                key={cat}
                                                onClick={() => setSelectedCategory(cat)}
                                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                                                    isActive 
                                                        ? 'bg-[#F13544] text-white shadow-md shadow-[#F13544]/20' 
                                                        : 'bg-white text-gray-600 border border-gray-200 hover:border-[#F13544]/40 hover:text-[#F13544]'
                                                }`}
                                            >
                                                {config && <config.icon className="w-3.5 h-3.5" />}
                                                {cat === 'all' ? 'Toutes' : config?.label ?? cat}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className="md:w-56">
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Niveau</p>
                                <select
                                    value={selectedLevel}
                                    onChange={e => setSelectedLevel(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-[#F13544]/40"
                                >
                                    {levels.map(level => {
                                        const config = level !== 'all' ? getLevelConfig(level) : null
                                        return (
                                            <option key={level} value={level}>
                                                {level === 'all' ? 'Tous niveaux' : config?.label ?? level}
                                            </option>
                                        )
                                    })}
                                </select>
                            </div>
                            {activeFiltersCount > 0 && (
                                <div className="self-end pb-0.5">
                                    <button 
                                        onClick={resetFilters} 
                                        className="flex items-center gap-1.5 text-sm text-[#F13544] hover:text-[#F13544]/70 font-medium"
                                    >
                                        <X className="w-4 h-4" />
                                        Réinitialiser
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* ── GRILLE FORMATIONS ── */}
            <section className="px-4 pb-24">
                <div className="container mx-auto max-w-7xl">
                    {!isLoading && (
                        <motion.p 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            className="text-sm text-gray-400 mb-6"
                        >
                            {filteredFormations.length} formation{filteredFormations.length !== 1 ? 's' : ''} trouvée{filteredFormations.length !== 1 ? 's' : ''}
                            {activeFiltersCount > 0 && (
                                <button onClick={resetFilters} className="ml-2 text-[#F13544] hover:underline">· Effacer</button>
                            )}
                        </motion.p>
                    )}

                    <AnimatePresence mode="wait">
                        {isLoading ? (
                            <motion.div 
                                key="loading" 
                                initial={{ opacity: 0 }} 
                                animate={{ opacity: 1 }} 
                                exit={{ opacity: 0 }} 
                                className="flex flex-col items-center justify-center py-32 gap-4"
                            >
                                <Loader2 className="w-10 h-10 animate-spin text-[#F13544]" />
                                <p className="text-gray-500 text-sm">Chargement des formations…</p>
                            </motion.div>
                        ) : filteredFormations.length === 0 ? (
                            <motion.div 
                                key="empty" 
                                initial={{ opacity: 0, scale: 0.95 }} 
                                animate={{ opacity: 1, scale: 1 }} 
                                exit={{ opacity: 0 }} 
                                className="text-center py-24"
                            >
                                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[#FEE8EA] flex items-center justify-center">
                                    <Search className="w-10 h-10 text-[#F13544]" />
                                </div>
                                <h3 className="text-xl font-bold text-[#010B40] mb-2">Aucune formation trouvée</h3>
                                <p className="text-gray-500 mb-6">Essayez de modifier vos critères de recherche</p>
                                <Button 
                                    onClick={resetFilters} 
                                    variant="outline" 
                                    className="border-[#F13544] text-[#F13544] hover:bg-[#F13544] hover:text-white rounded-xl"
                                >
                                    Réinitialiser les filtres
                                </Button>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="grid" 
                                initial={{ opacity: 0 }} 
                                animate={{ opacity: 1 }} 
                                exit={{ opacity: 0 }} 
                                className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                            >
                                {filteredFormations.map((formation, index) => (
                                    <FormationCard 
                                        key={formation._id} 
                                        formation={formation} 
                                        index={index} 
                                        onRegister={handleOpenRegister} 
                                    />
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </section>

            {/* ── DIALOG SESSIONS ── */}
            <Dialog open={isDialogOpen} onOpenChange={open => !open && handleCloseDialog()}>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl p-0 flex flex-col">
                    <div className="flex-shrink-0 bg-gradient-to-r from-[#010B40] to-[#010B40]/90 px-6 py-5">
                        <div className="flex items-start justify-between">
                            <div className="flex-1 pr-4">
                                <p className="text-xs text-white/50 uppercase tracking-wider mb-1">Choisir une session</p>
                                <DialogTitle className="text-xl font-bold text-white leading-snug">
                                    {selectedFormation?.title}
                                </DialogTitle>
                                <DialogDescription className="text-white/60 text-sm mt-1">
                                    Sélectionnez une session disponible pour vous inscrire
                                </DialogDescription>
                            </div>
                            {selectedFormation && (
                                <div className="flex-shrink-0 text-right">
                                    <p className="text-xs text-white/50 mb-0.5">À partir de</p>
                                    <p className="text-xl font-bold text-[#F13544]">
                                        {formatPrice(
                                            selectedFormation.price?.amount || selectedFormation.price || 0,
                                            selectedFormation.price?.currency || selectedFormation.currency || 'MGA'
                                        )}
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-6 py-5">
                        {loadingSessions ? (
                            <div className="flex flex-col items-center justify-center py-16 gap-4">
                                <Loader2 className="w-8 h-8 animate-spin text-[#F13544]" />
                                <p className="text-sm text-gray-500">Chargement des sessions…</p>
                            </div>
                        ) : sessions.length === 0 ? (
                            <div className="text-center py-14">
                                <div className="w-20 h-20 mx-auto mb-5 rounded-full bg-gray-100 flex items-center justify-center">
                                    <AlertCircle className="w-9 h-9 text-gray-400" />
                                </div>
                                <h4 className="text-lg font-semibold text-[#010B40] mb-2">
                                    Aucune session disponible
                                </h4>
                                <p className="text-sm text-gray-500 max-w-xs mx-auto mb-6">
                                    Revenez plus tard ou contactez-nous pour être informé des prochaines sessions.
                                </p>
                                <Link href="/contact">
                                    <Button className="bg-[#F13544] hover:bg-[#F13544]/80 text-white rounded-xl">
                                        Nous contacter
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {sessions.map(session => (
                                    <SessionCard
                                        key={session._id}
                                        session={session}
                                        defaultPrice={selectedFormation?.price?.amount || selectedFormation?.price || 0}
                                        defaultCurrency={selectedFormation?.price?.currency || selectedFormation?.currency || 'MGA'}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex-shrink-0 px-6 py-4 border-t border-gray-100 bg-gray-50">
                        <div className="flex items-center justify-between text-xs text-gray-400">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                Inscription sécurisée · Paiement en ligne
                            </span>
                            <span>
                                {sessions.filter(s => s.status !== 'annulee' && s.status !== 'terminee').length} session(s) disponible(s)
                            </span>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── CTA FINAL ── */}
            <section className="relative px-4 py-24 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-[#010B40] via-[#010B40]/95 to-[#F13544]/85">
                    <div className="absolute inset-0 bg-[radial-gradient(at_60%_50%,rgba(241,53,68,0.15)_0px,transparent_60%)]" />
                    <div className="absolute top-0 right-0 w-80 h-80 bg-[#F13544]/10 rounded-full blur-[100px]" />
                </div>
                <div className="container relative z-10 max-w-3xl mx-auto text-center text-white">
                    <motion.div 
                        initial={{ opacity: 0, y: 24 }} 
                        whileInView={{ opacity: 1, y: 0 }} 
                        viewport={{ once: true }} 
                        transition={{ duration: 0.6 }}
                    >
                        <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                            <Target className="w-8 h-8 text-white" />
                        </div>
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">
                            Vous ne savez pas par où commencer ?
                        </h2>
                        <p className="text-white/75 text-lg mb-8 max-w-xl mx-auto">
                            Nos conseillers pédagogiques vous guident vers la formation qui correspond à vos objectifs.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/contact">
                                <Button className="bg-white text-[#010B40] hover:bg-white/90 hover:scale-105 transition-all duration-300 px-8 py-3 rounded-xl font-semibold shadow-xl">
                                    Conseil personnalisé gratuit
                                    <ChevronRight className="w-4 h-4 ml-2" />
                                </Button>
                            </Link>
                            <Link href="/projets">
                                <Button variant="outline" className="text-white border-white/40 hover:bg-white/10 hover:border-white px-8 py-3 rounded-xl">
                                    Voir nos projets
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>
        </main>
    )
}