// src/app/(public)/formations/confirmation/[reference]/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    CheckCircle, Calendar, Mail, Phone, MapPin, Download,
    Printer, Home, Loader2, AlertCircle, Award, Clock,
    Users, Share2, Twitter, Linkedin, Facebook, Copy, Check,
    Sparkles, ArrowRight, BookOpen, GraduationCap, MessageCircle,
    Heart, Star, RefreshCw, CreditCard, Gift, Tag
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import api from '@/services/http/api'
import { sessionsService } from '@/services/sessions.service'
import toast from 'react-hot-toast'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Registration {
    _id: string
    registrationNumber: string
    userName: string
    userEmail: string
    userPhone: string
    motivation?: string
    status: string
    session: {
        _id: string
        title: string
        startDate: string
        endDate: string
        location?: string | { city?: string; address?: string; type?: string }
        mode: string
        maxParticipants?: number
        currentParticipants?: number
        price?: number
        isFree?: boolean
    }
    formation: {
        _id?: string
        title: string
        description?: string
        category?: string
        duration?: string
        level?: string
        price?: number
        currency?: string
        isFree?: boolean
    }
    createdAt: string
    paymentStatus?: string
    paymentAmount?: number
}

// ─── DONNÉES MOCKÉES ─────────────────────────────────────────────────────────
const MOCK_REGISTRATION: Registration = {
    _id: 'mock123',
    registrationNumber: 'REG-2024-001',
    userName: 'Jean Dupont',
    userEmail: 'jean.dupont@email.com',
    userPhone: '+261 34 12 345 67',
    motivation: 'Je souhaite acquérir de nouvelles compétences en développement web pour améliorer mon employabilité.',
    status: 'confirme',
    session: {
        _id: 'session123',
        title: 'Développement Web Full Stack',
        startDate: new Date(2024, 5, 15).toISOString(),
        endDate: new Date(2024, 6, 15).toISOString(),
        location: { city: 'Antananarivo', address: 'Centre Digital', type: 'physique' },
        mode: 'presentiel',
        maxParticipants: 30,
        currentParticipants: 15,
        price: 150000,
        isFree: false
    },
    formation: {
        _id: 'formation123',
        title: 'Développeur Full Stack',
        category: 'Développement Web',
        level: 'Intermédiaire',
        price: 150000,
        currency: 'MGA',
        isFree: false
    },
    createdAt: new Date().toISOString(),
    paymentStatus: 'paye',
    paymentAmount: 150000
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
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const formatDate = (dateString: string) => {
    if (!dateString) return 'Date non définie'
    try {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })
    } catch {
        return 'Date invalide'
    }
}

const formatDateLong = (dateString: string) => {
    if (!dateString) return 'Date non définie'
    try {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        })
    } catch {
        return 'Date invalide'
    }
}

const formatPrice = (price: number | undefined, currency?: string): string => {
    if (!price || price === 0) return 'Gratuit'
    const curr = currency?.toUpperCase() || 'MGA'
    if (curr === 'MGA' || curr === 'AR') {
        return `${price.toLocaleString('fr-MG')} Ar`
    }
    return `${price.toLocaleString()} ${curr}`
}

const getLocationText = (location: any): string => {
    if (!location) return 'Lieu non spécifié'
    if (typeof location === 'string') return location
    if (location.city) return location.city
    if (location.type === 'en_ligne') return '📍 En ligne'
    if (location.type === 'physique') return '🏢 Présentiel'
    if (location.type === 'hybride') return '💻 Hybride'
    return 'Lieu non spécifié'
}

const getInitials = (name: string) => {
    if (!name || name === 'Invité') return '??'
    return name
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
}

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const statusConfig: Record<string, { label: string; color: string; icon: any; bg: string }> = {
    en_attente: {
        label: 'En attente de validation',
        color: 'text-amber-700',
        icon: Clock,
        bg: 'bg-amber-50 border-amber-200'
    },
    confirme: {
        label: 'Inscription confirmée',
        color: 'text-emerald-700',
        icon: CheckCircle,
        bg: 'bg-emerald-50 border-emerald-200'
    },
    confirmé: {
        label: 'Inscription confirmée',
        color: 'text-emerald-700',
        icon: CheckCircle,
        bg: 'bg-emerald-50 border-emerald-200'
    },
    annule: {
        label: 'Inscription annulée',
        color: 'text-red-700',
        icon: AlertCircle,
        bg: 'bg-red-50 border-red-200'
    }
}

const paymentStatusConfig: Record<string, { label: string; color: string; icon: any }> = {
    en_attente: { label: 'En attente de paiement', color: 'text-amber-600', icon: Clock },
    paye: { label: 'Paiement confirmé', color: 'text-emerald-600', icon: CheckCircle },
    rembourse: { label: 'Remboursé', color: 'text-blue-600', icon: RefreshCw }
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function ConfirmationPage() {
    const params = useParams()
    const router = useRouter()
    const reference = params.reference as string

    const [registration, setRegistration] = useState<Registration | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [copied, setCopied] = useState(false)
    const [retryCount, setRetryCount] = useState(0)
    const [useMockData, setUseMockData] = useState(false)

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    useEffect(() => {
        const loadRegistration = async () => {
            setLoading(true)
            setError(null)

            if (useMockData) {
                setTimeout(() => {
                    setRegistration(MOCK_REGISTRATION)
                    setLoading(false)
                    toast.success('Affichage des données de démonstration')
                }, 500)
                return
            }

            try {
                const response = await api.get(`/registrations/${reference}`)
                setRegistration(response.data.data)
                toast.success('Inscription trouvée avec succès')
            } catch (error: any) {
                console.error('Error loading registration:', error)

                if (error.response?.status === 404 || error.response?.status === 500) {
                    try {
                        const session = await sessionsService.getSessionById(reference)
                        if (session) {
                            const mockFromSession: Registration = {
                                _id: session._id,
                                registrationNumber: `TEMP-${session._id.slice(-8)}`,
                                userName: 'Invité',
                                userEmail: 'non-renseigné',
                                userPhone: 'non-renseigné',
                                status: 'en_attente',
                                session: {
                                    _id: session._id,
                                    title: session.title || '',
                                    startDate: session.startDate,
                                    endDate: session.endDate,
                                    location: session.location,
                                    mode: session.mode || 'presentiel',
                                    maxParticipants: session.maxStudents,
                                    currentParticipants: session.currentStudents,
                                    price: session.price,
                                    isFree: session.isFree
                                },
                                formation: {
                                    _id: typeof session.formation !== 'string' ? session.formation?._id : undefined,
                                    title: typeof session.formation === 'string' ? session.formation : session.formation?.title || 'Formation',
                                    category: typeof session.formation !== 'string' ? session.formation?.category : undefined,
                                    level: typeof session.formation !== 'string' ? session.formation?.level : undefined,
                                    price: typeof session.formation !== 'string' ? session.formation?.price : undefined
                                },
                                createdAt: new Date().toISOString()
                            }
                            setRegistration(mockFromSession)
                            toast.success('Affichage des détails de la session (inscription temporaire)')
                        } else {
                            setError('Inscription non trouvée')
                        }
                    } catch (sessionError) {
                        setError('Impossible de charger les détails de l\'inscription')
                    }
                } else {
                    setError('Une erreur est survenue lors du chargement')
                }
            } finally {
                setLoading(false)
            }
        }

        if (reference) {
            loadRegistration()
        }
    }, [reference, retryCount, useMockData])

    // ─── HANDLERS ────────────────────────────────────────────────────────────
    const handlePrint = () => window.print()
    const handleRetry = () => setRetryCount(prev => prev + 1)
    const handleUseMockData = () => {
        setUseMockData(true)
        setRetryCount(prev => prev + 1)
    }

    const handleShare = async (platform: string) => {
        const url = window.location.href
        const text = `Je viens de m'inscrire à la formation "${registration?.formation?.title}" avec Youth Computing ! 🎓`

        switch (platform) {
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank')
                break
            case 'linkedin':
                window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank')
                break
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
                break
            case 'copy':
                await navigator.clipboard.writeText(url)
                setCopied(true)
                toast.success('Lien copié dans le presse-papier !')
                setTimeout(() => setCopied(false), 2000)
                break
        }
    }

    // ─── RENDER ──────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#010B40] dark:to-[#010B40]/90 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="absolute inset-0 bg-[#F13544]/20 rounded-full blur-3xl animate-pulse" />
                        <Loader2 className="relative w-16 h-16 animate-spin text-[#F13544] mx-auto mb-4" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 font-medium">Vérification de votre inscription...</p>
                    <p className="text-sm text-gray-400 mt-2">Patientez quelques instants</p>
                </div>
            </div>
        )
    }

    if (error || !registration) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#010B40] dark:to-[#010B40]/90 py-12">
                <div className="container mx-auto max-w-2xl px-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card className="overflow-hidden border-0 shadow-2xl">
                            <div className="bg-gradient-to-r from-red-500 to-red-600 p-8 text-white text-center">
                                <AlertCircle className="w-20 h-20 mx-auto mb-4 animate-pulse" />
                                <h1 className="text-2xl md:text-3xl font-bold mb-2">Inscription non trouvée</h1>
                                <p className="opacity-90">Nous n'avons pas pu localiser votre inscription</p>
                            </div>
                            <CardContent className="p-8 text-center">
                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                    {error || "Vérifiez que votre numéro de référence est correct ou contactez notre support."}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
                                    <Button onClick={handleRetry} className="bg-[#F13544] hover:bg-[#F13544]/80 gap-2">
                                        <RefreshCw className="w-4 h-4" />
                                        Réessayer
                                    </Button>
                                    <Button onClick={handleUseMockData} variant="outline" className="border-[#F13544] text-[#F13544] gap-2">
                                        <Sparkles className="w-4 h-4" />
                                        Voir un aperçu
                                    </Button>
                                    <Link href="/formations">
                                        <Button variant="outline" className="border-[#F13544] text-[#F13544] gap-2">
                                            <BookOpen className="w-4 h-4" />
                                            Voir les formations
                                        </Button>
                                    </Link>
                                    <Link href="/contact">
                                        <Button variant="outline" className="border-[#F13544] text-[#F13544] gap-2">
                                            <MessageCircle className="w-4 h-4" />
                                            Contacter le support
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </div>
        )
    }

    const statusInfo = statusConfig[registration.status] || statusConfig.en_attente
    const StatusIcon = statusInfo.icon
    const isConfirmed = registration.status === 'confirme' || registration.status === 'confirmé'
    const currentStudents = registration.session.currentParticipants || 0
    const maxStudents = registration.session.maxParticipants || 0
    const fillPercent = maxStudents > 0 ? (currentStudents / maxStudents) * 100 : 0
    const isFree = registration.formation?.isFree || registration.session?.isFree || false
    const price = registration.paymentAmount || registration.formation?.price || registration.session?.price || 0
    const paymentStatusInfo = paymentStatusConfig[registration.paymentStatus || ''] || null

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-[#010B40] dark:via-[#010B40]/95 dark:to-[#010B40]/90 py-12">
            <div className="container mx-auto max-w-4xl px-4">
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                >
                    {/* ─── HERO ────────────────────────────────────────────── */}
                    <motion.div variants={fadeInScale} className="mb-8 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 rounded-full bg-[#FEE8EA] dark:bg-[#202988] text-[#F13544] text-sm font-medium">
                            <Sparkles className="w-4 h-4" />
                            Confirmation d'inscription
                        </div>
                        <h1 className="text-3 md:text-4xl lg:text-5xl font-bold text-[#010B40] dark:text-white mb-3">
                            Félicitations !
                        </h1>
                        <p className="text-gray-600 dark:text-gray-300">
                            {isConfirmed
                                ? "Vous êtes officiellement inscrit à la formation"
                                : "Votre inscription a été enregistrée"}
                        </p>
                    </motion.div>

                    {/* ─── CARD PRINCIPAL ──────────────────────────────────── */}
                    <motion.div variants={fadeInUp}>
                        <Card className="overflow-hidden border-0 shadow-2xl">
                            {/* Header */}
                            <div className={`relative overflow-hidden ${
                                isConfirmed
                                    ? 'bg-gradient-to-r from-[#010B40] via-[#010B40] to-[#F13544]'
                                    : 'bg-gradient-to-r from-amber-500 to-amber-600'
                            } p-8 text-white text-center`}>
                                <div className="absolute inset-0 opacity-10">
                                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse" />
                                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-white rounded-full blur-3xl animate-pulse delay-1000" />
                                </div>

                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
                                    className="relative z-10"
                                >
                                    <StatusIcon className="w-20 h-20 mx-auto mb-4 text-white" />
                                    <h2 className="text-2xl md:text-3xl font-bold mb-2">
                                        {statusInfo.label}
                                    </h2>
                                    <p className="opacity-90 max-w-md mx-auto">
                                        {isConfirmed
                                            ? 'Votre inscription a été validée avec succès'
                                            : 'Votre inscription est en cours de traitement par notre équipe'}
                                    </p>
                                </motion.div>
                            </div>

                            <CardContent className="p-6 md:p-8">
                                {/* ─── NUMÉRO D'INSCRIPTION ───────────────── */}
                                <motion.div variants={fadeInUp} className="text-center mb-8">
                                    <div className="inline-block p-4 bg-[#FEE8EA] dark:bg-[#202988] rounded-2xl">
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Numéro d'inscription</p>
                                        <div className="flex items-center gap-3">
                                            <p className="text-2xl font-mono font-bold text-[#F13544]">
                                                {registration.registrationNumber}
                                            </p>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => {
                                                    navigator.clipboard.writeText(registration.registrationNumber)
                                                    toast.success('Numéro copié !')
                                                }}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Copy className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* ─── STATUT ──────────────────────────────── */}
                                <motion.div variants={fadeInUp} className="mb-8">
                                    <div className={`p-4 rounded-xl text-center ${statusInfo.bg}`}>
                                        <div className="flex items-center justify-center gap-3">
                                            <StatusIcon className="w-5 h-5" />
                                            <span className={statusInfo.color}>
                                                {statusInfo.label}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* ─── PAIEMENT ────────────────────────────── */}
                                {paymentStatusInfo && (
                                    <motion.div variants={fadeInUp} className="mb-8">
                                        <div className="p-4 rounded-xl text-center bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800">
                                            <div className="flex items-center justify-center gap-3">
                                                {paymentStatusInfo.icon && <paymentStatusInfo.icon className="w-5 h-5" />}
                                                <span className={paymentStatusInfo.color}>
                                                    {paymentStatusInfo.label}
                                                </span>
                                                {!isFree && price > 0 && (
                                                    <Badge className="ml-2 bg-[#F13544]/10 text-[#F13544] border-[#F13544]/20">
                                                        <Tag className="w-3 h-3 mr-1" />
                                                        {formatPrice(price, registration.formation?.currency)}
                                                    </Badge>
                                                )}
                                                {isFree && (
                                                    <Badge className="ml-2 bg-emerald-50 text-emerald-700 border-emerald-200">
                                                        <Gift className="w-3 h-3 mr-1" />
                                                        Gratuit
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ─── PROGRESSION DES PLACES ────────────── */}
                                {maxStudents > 0 && (
                                    <motion.div variants={fadeInUp} className="mb-8">
                                        <div className="flex justify-between mb-2 text-sm">
                                            <span className="text-gray-600 dark:text-gray-400">Places disponibles</span>
                                            <span className="font-semibold text-[#F13544]">
                                                {currentStudents}/{maxStudents}
                                            </span>
                                        </div>
                                        <Progress
                                            value={fillPercent}
                                            className="h-2"
                                        />
                                    </motion.div>
                                )}

                                {/* ─── INFORMATIONS ────────────────────────── */}
                                <div className="grid gap-8 md:grid-cols-2 mb-8">
                                    {/* Informations personnelles */}
                                    <motion.div variants={fadeInUp}>
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                                <Users className="w-4 h-4 text-[#F13544]" />
                                            </div>
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">
                                                Informations personnelles
                                            </h3>
                                        </div>
                                        <div className="space-y-3 ml-2">
                                            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Avatar className="h-10 w-10 bg-gradient-to-r from-[#010B40] to-[#F13544]">
                                                    <AvatarFallback className="text-white">
                                                        {getInitials(registration.userName)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {registration.userName}
                                                    </p>
                                                    <p className="text-xs text-gray-500">Participant</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        {registration.userEmail}
                                                    </p>
                                                    <p className="text-xs text-gray-400">Adresse email</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        {registration.userPhone}
                                                    </p>
                                                    <p className="text-xs text-gray-400">Téléphone</p>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* Détails de la formation */}
                                    <motion.div variants={fadeInUp}>
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                                <GraduationCap className="w-4 h-4 text-[#F13544]" />
                                            </div>
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">
                                                Détails de la formation
                                            </h3>
                                        </div>
                                        <div className="space-y-3 ml-2">
                                            <div className="p-2">
                                                <p className="text-sm font-medium text-[#010B40] dark:text-white">
                                                    {registration.formation?.title}
                                                </p>
                                                {registration.formation?.category && (
                                                    <Badge variant="secondary" className="mt-1">
                                                        {registration.formation.category}
                                                    </Badge>
                                                )}
                                            </div>
                                            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Calendar className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        Du {formatDateLong(registration.session.startDate)} au {formatDate(registration.session.endDate)}
                                                    </p>
                                                    <p className="text-xs text-gray-400">Dates de la session</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        {getLocationText(registration.session.location)}
                                                    </p>
                                                    <p className="text-xs text-gray-400">Lieu de formation</p>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                </div>

                                {/* ─── MOTIVATION ──────────────────────────── */}
                                {registration.motivation && registration.motivation !== 'non-renseigné' && (
                                    <motion.div
                                        variants={fadeInUp}
                                        className="mb-8 p-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-[#202988]/20 dark:to-[#202988]/10 rounded-xl"
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <Heart className="w-4 h-4 text-[#F13544]" />
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">
                                                Votre motivation
                                            </h3>
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 italic leading-relaxed">
                                            "{registration.motivation}"
                                        </p>
                                    </motion.div>
                                )}

                                {/* ─── ACTIONS ──────────────────────────────── */}
                                <motion.div variants={fadeInUp} className="flex flex-wrap gap-3 justify-center pt-6 border-t border-gray-100 dark:border-[#202988]">
                                    <Button variant="outline" onClick={handlePrint} className="gap-2">
                                        <Printer className="w-4 h-4" />
                                        Imprimer
                                    </Button>
                                    <Link href="/formations">
                                        <Button variant="outline" className="gap-2">
                                            <BookOpen className="w-4 h-4" />
                                            Voir les formations
                                        </Button>
                                    </Link>
                                    <Link href="/dashboard">
                                        <Button className="bg-[#F13544] hover:bg-[#F13544]/80 gap-2">
                                            <Home className="w-4 h-4" />
                                            Mon espace
                                            <ArrowRight className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                </motion.div>

                                {/* ─── PARTAGE ────────────────────────────── */}
                                <motion.div variants={fadeInUp} className="mt-8 pt-6 border-t border-gray-100 dark:border-[#202988]">
                                    <div className="text-center">
                                        <p className="text-sm text-gray-500 mb-3">Partager cette réussite</p>
                                        <div className="flex gap-2 justify-center">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleShare('twitter')}
                                                className="hover:bg-black/5"
                                            >
                                                <Twitter className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleShare('linkedin')}
                                                className="hover:bg-black/5"
                                            >
                                                <Linkedin className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleShare('facebook')}
                                                className="hover:bg-black/5"
                                            >
                                                <Facebook className="w-4 h-4" />
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() => handleShare('copy')}
                                                className="hover:bg-black/5"
                                            >
                                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* ─── FOOTER ──────────────────────────────── */}
                                <motion.div variants={fadeInUp} className="mt-6 text-center text-xs text-gray-400">
                                    <p>Un email de confirmation vous sera envoyé sous 24h</p>
                                    <p className="mt-1">
                                        Pour toute question, contactez-nous à{' '}
                                        <a href="mailto:contact@youthcomputing.com" className="text-[#F13544] hover:underline">
                                            contact@youthcomputing.com
                                        </a>
                                    </p>
                                </motion.div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    )
}