// src/app/(public)/formations/inscription/[sessionId]/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowLeft, Calendar, MapPin, Users, CheckCircle, AlertCircle,
    Loader2, Mail, Phone, User, MessageSquare, Clock, Award,
    CreditCard, Shield, Sparkles, Star, Heart, BookOpen,
    GraduationCap, Target, Globe, ChevronRight, Info, HelpCircle,
    Gift, BadgePercent, Tag
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { sessionsService } from '@/services/sessions.service'
import type { FormationSession } from '@/types/formation.types'
import api from '@/services/http/api'

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface FormErrors {
    userName?: string
    userEmail?: string
    userPhone?: string
    motivation?: string
}

// ─── CONSTANTES ──────────────────────────────────────────────────────────────
const LEVEL_LABELS: Record<string, string> = {
    debutant: 'Débutant',
    intermediaire: 'Intermédiaire',
    avance: 'Avancé',
    expert: 'Expert'
}

const LEVEL_COLORS: Record<string, string> = {
    debutant: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    intermediaire: 'bg-blue-50 text-blue-700 border-blue-200',
    avance: 'bg-amber-50 text-amber-700 border-amber-200',
    expert: 'bg-red-50 text-red-700 border-red-200'
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getLocationText = (location: any): string => {
    if (!location) return 'Lieu non spécifié'
    if (typeof location === 'string') return location
    if (location.city) return `${location.city}${location.address ? ` - ${location.address}` : ''}`
    if (location.type === 'en_ligne') return '📍 En ligne (Lien de connexion fourni après inscription)'
    if (location.type === 'physique') return '🏢 Présentiel'
    if (location.type === 'hybride') return '💻 Hybride (Présentiel & en ligne)'
    if (location.address) return location.address
    return 'Lieu non spécifié'
}

const formatDate = (dateString: string) => {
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

const formatDateShort = (dateString: string) => {
    if (!dateString) return 'Date non définie'
    try {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        })
    } catch {
        return 'Date invalide'
    }
}

const formatPrice = (price: number | undefined): string => {
    if (!price || price === 0) return 'Gratuit'
    return `${price.toLocaleString('fr-MG')} Ar`
}

const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const isValidPhone = (phone: string) => phone.length >= 8 && /^[+\d\s-]+$/.test(phone)

// ─── ANIMATIONS ──────────────────────────────────────────────────────────────
const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1] }
}

const fadeInScale = {
    initial: { opacity: 0, scale: 0.95 },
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

const slideInRight = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.5 }
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function InscriptionSessionPage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const sessionId = params.sessionId as string

    const [session, setSession] = useState<FormationSession | null>(null)
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        userName: '',
        userEmail: '',
        userPhone: '',
        motivation: ''
    })
    const [errors, setErrors] = useState<FormErrors>({})
    const [touched, setTouched] = useState<Record<string, boolean>>({})
    const [acceptTerms, setAcceptTerms] = useState(false)

    // ─── CHARGEMENT ──────────────────────────────────────────────────────────
    useEffect(() => {
        const loadSession = async () => {
            try {
                const data = await sessionsService.getSessionById(sessionId)
                setSession(data)
            } catch (error) {
                console.error('Error loading session:', error)
                toast({
                    title: 'Erreur',
                    description: 'Impossible de charger les détails de la session',
                    variant: 'destructive'
                })
            } finally {
                setLoading(false)
            }
        }
        loadSession()
    }, [sessionId, toast])

    // ─── VALIDATION ──────────────────────────────────────────────────────────
    const validateField = (name: string, value: string): string => {
        switch (name) {
            case 'userName':
                if (!value.trim()) return 'Le nom complet est requis'
                if (value.trim().length < 2) return 'Le nom doit contenir au moins 2 caractères'
                return ''
            case 'userEmail':
                if (!value.trim()) return "L'adresse email est requise"
                if (!isValidEmail(value)) return 'Veuillez entrer une adresse email valide'
                return ''
            case 'userPhone':
                if (!value.trim()) return 'Le numéro de téléphone est requis'
                if (!isValidPhone(value)) return 'Veuillez entrer un numéro de téléphone valide'
                return ''
            case 'motivation':
                if (value.length > 500) return 'La motivation ne peut pas dépasser 500 caractères'
                return ''
            default:
                return ''
        }
    }

    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }))
        const error = validateField(field, formData[field as keyof typeof formData])
        setErrors(prev => ({ ...prev, [field]: error }))
    }

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        if (touched[field]) {
            const error = validateField(field, value)
            setErrors(prev => ({ ...prev, [field]: error }))
        }
    }

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {}
        let isValid = true

        Object.keys(formData).forEach(key => {
            const error = validateField(key, formData[key as keyof typeof formData])
            if (error) {
                newErrors[key as keyof FormErrors] = error
                isValid = false
            }
        })

        setErrors(newErrors)
        return isValid && acceptTerms
    }

    // ─── SOUMISSION ──────────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const allTouched = Object.keys(formData).reduce((acc, key) => ({ ...acc, [key]: true }), {})
        setTouched(allTouched)

        if (!validateForm()) {
            toast({
                title: 'Formulaire incomplet',
                description: 'Veuillez corriger les erreurs avant de soumettre',
                variant: 'destructive'
            })
            return
        }

        if (!acceptTerms) {
            toast({
                title: 'Conditions non acceptées',
                description: 'Veuillez accepter les conditions d\'inscription',
                variant: 'destructive'
            })
            return
        }

        if (!session) return

        setSubmitting(true)
        try {
            await api.post('/registrations', {
                session: session._id,
                formation: typeof session.formation === 'string' ? session.formation : session.formation?._id,
                userName: formData.userName,
                userEmail: formData.userEmail,
                userPhone: formData.userPhone,
                motivation: formData.motivation
            })

            toast({
                title: 'Inscription réussie ! 🎉',
                description: 'Votre inscription a été enregistrée avec succès',
                variant: 'default'
            })

            router.push(`/formations/confirmation/${sessionId}`)
        } catch (error: any) {
            console.error('Error submitting registration:', error)
            toast({
                title: 'Erreur lors de l\'inscription',
                description: error.response?.data?.message || 'Une erreur est survenue. Veuillez réessayer.',
                variant: 'destructive'
            })
        } finally {
            setSubmitting(false)
        }
    }

    // ─── CALCULS ─────────────────────────────────────────────────────────────
    const currentStudents = session?.currentStudents || 0
    const maxStudents = session?.maxStudents || 0
    const availableSpots = maxStudents - currentStudents
    const isFull = availableSpots <= 0
    const isAlmostFull = availableSpots > 0 && availableSpots <= 5
    const fillPercent = maxStudents > 0 ? (currentStudents / maxStudents) * 100 : 0

    const getFormationTitle = (): string => {
        if (!session) return ''
        if (typeof session.formation === 'string') return ''
        return session.formation?.title || 'Formation'
    }

    const getFormationCategory = (): string => {
        if (!session) return ''
        if (typeof session.formation === 'string') return ''
        return session.formation?.category || 'Formation'
    }

    const getFormationLevel = (): string => {
        if (!session) return ''
        if (typeof session.formation === 'string') return ''
        return session.formation?.level || 'Débutant'
    }

    const getFormationPrice = (): number => {
        if (!session) return 0
        if (typeof session.formation === 'string') return 0
        return session.formation?.price?.amount || session.formation?.price || 0
    }

    const getLevelLabel = (level: string): string => {
        return LEVEL_LABELS[level?.toLowerCase()] || level || 'Débutant'
    }

    const getLevelColor = (level: string): string => {
        return LEVEL_COLORS[level?.toLowerCase()] || LEVEL_COLORS.debutant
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
                    <p className="text-gray-600 dark:text-gray-400 font-medium">Chargement de la session...</p>
                    <p className="text-sm text-gray-400 mt-2">Préparez votre inscription</p>
                </div>
            </main>
        )
    }

    if (!session) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#010B40] dark:to-[#010B40]/90 py-12">
                <div className="container mx-auto max-w-2xl px-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5 }}
                    >
                        <Card className="overflow-hidden border-0 shadow-2xl">
                            <div className="bg-gradient-to-r from-red-500 to-red-600 p-8 text-white text-center">
                                <AlertCircle className="w-20 h-20 mx-auto mb-4 animate-pulse" />
                                <h1 className="text-2xl md:text-3xl font-bold mb-2">Session non trouvée</h1>
                                <p className="opacity-90">La session que vous recherchez n'existe pas</p>
                            </div>
                            <CardContent className="p-8 text-center">
                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                    Cette session a peut-être été annulée ou déplacée.
                                </p>
                                <Link href="/formations">
                                    <Button className="bg-[#F13544] hover:bg-[#F13544]/80">
                                        <BookOpen className="w-4 h-4 mr-2" />
                                        Voir toutes les formations
                                    </Button>
                                </Link>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
        )
    }

    const formationTitle = getFormationTitle()
    const formationCategory = getFormationCategory()
    const formationLevel = getFormationLevel()
    const formationPrice = getFormationPrice()
    const isFree = formationPrice === 0
    const levelColor = getLevelColor(formationLevel)
    const levelLabel = getLevelLabel(formationLevel)

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-[#010B40] dark:via-[#010B40]/95 dark:to-[#010B40]/90 py-8 md:py-12">
            <div className="container mx-auto max-w-7xl px-4">
                {/* ─── NAVIGATION ──────────────────────────────────────────── */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="mb-6"
                >
                    <Link
                        href={formationTitle ? `/formations/${formationTitle.toLowerCase().replace(/\s+/g, '-')}` : '/formations'}
                        className="inline-flex items-center gap-2 text-gray-500 hover:text-[#F13544] transition-all duration-300 group"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        <span>Retour à la formation</span>
                    </Link>
                </motion.div>

                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="grid gap-8 lg:grid-cols-3"
                >
                    {/* ─── FORMULAIRE D'INSCRIPTION ───────────────────────── */}
                    <div className="lg:col-span-2">
                        <motion.div variants={fadeInUp}>
                            <Card className="border-0 shadow-2xl overflow-hidden">
                                <div className="bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white">
                                    <h1 className="text-2xl md:text-3xl font-bold mb-2">
                                        Inscription à la formation
                                    </h1>
                                    <p className="opacity-90">
                                        {formationTitle} - Session du {formatDateShort(session.startDate)}
                                    </p>
                                </div>

                                <CardContent className="p-6 md:p-8">
                                    {/* Alertes de disponibilité */}
                                    <AnimatePresence>
                                        {isFull && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="mb-6 p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                                                    <div>
                                                        <h3 className="font-semibold text-amber-800 dark:text-amber-300">Session complète</h3>
                                                        <p className="text-sm text-amber-700 dark:text-amber-400">
                                                            Cette session a atteint sa capacité maximale. Vous pouvez vous inscrire sur liste d'attente.
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}

                                        {isAlmostFull && !isFull && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                exit={{ opacity: 0, y: -10 }}
                                                className="mb-6 p-4 bg-orange-50 dark:bg-orange-950/30 rounded-xl border border-orange-200 dark:border-orange-800"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                                                    <div>
                                                        <h3 className="font-semibold text-orange-800 dark:text-orange-300">
                                                            Plus que {availableSpots} place{availableSpots > 1 ? 's' : ''} !
                                                        </h3>
                                                        <p className="text-sm text-orange-700 dark:text-orange-400">
                                                            Dépêchez-vous de vous inscrire avant que la session ne soit complète.
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Nom complet */}
                                        <div>
                                            <Label htmlFor="userName" className="text-gray-700 dark:text-gray-300">
                                                Nom complet <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-2">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    id="userName"
                                                    value={formData.userName}
                                                    onChange={(e) => handleChange('userName', e.target.value)}
                                                    onBlur={() => handleBlur('userName')}
                                                    className={`pl-10 h-12 rounded-xl transition-all duration-200 focus:ring-2 focus:ring-[#F13544]/20 ${errors.userName && touched.userName ? 'border-red-500' : ''}`}
                                                    disabled={submitting}
                                                    placeholder="Jean Dupont"
                                                />
                                            </div>
                                            {errors.userName && touched.userName && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="text-red-500 text-sm mt-1"
                                                >
                                                    {errors.userName}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Email */}
                                        <div>
                                            <Label htmlFor="userEmail" className="text-gray-700 dark:text-gray-300">
                                                Adresse email <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-2">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    id="userEmail"
                                                    type="email"
                                                    value={formData.userEmail}
                                                    onChange={(e) => handleChange('userEmail', e.target.value)}
                                                    onBlur={() => handleBlur('userEmail')}
                                                    className={`pl-10 h-12 rounded-xl transition-all duration-200 focus:ring-2 focus:ring-[#F13544]/20 ${errors.userEmail && touched.userEmail ? 'border-red-500' : ''}`}
                                                    disabled={submitting}
                                                    placeholder="jean.dupont@email.com"
                                                />
                                            </div>
                                            {errors.userEmail && touched.userEmail && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="text-red-500 text-sm mt-1"
                                                >
                                                    {errors.userEmail}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Téléphone */}
                                        <div>
                                            <Label htmlFor="userPhone" className="text-gray-700 dark:text-gray-300">
                                                Numéro de téléphone <span className="text-red-500">*</span>
                                            </Label>
                                            <div className="relative mt-2">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                <Input
                                                    id="userPhone"
                                                    value={formData.userPhone}
                                                    onChange={(e) => handleChange('userPhone', e.target.value)}
                                                    onBlur={() => handleBlur('userPhone')}
                                                    className={`pl-10 h-12 rounded-xl transition-all duration-200 focus:ring-2 focus:ring-[#F13544]/20 ${errors.userPhone && touched.userPhone ? 'border-red-500' : ''}`}
                                                    disabled={submitting}
                                                    placeholder="+261 34 12 345 67"
                                                />
                                            </div>
                                            {errors.userPhone && touched.userPhone && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="text-red-500 text-sm mt-1"
                                                >
                                                    {errors.userPhone}
                                                </motion.p>
                                            )}
                                        </div>

                                        {/* Motivation */}
                                        <div>
                                            <Label htmlFor="motivation" className="text-gray-700 dark:text-gray-300">
                                                Motivation <span className="text-gray-400">(optionnel)</span>
                                            </Label>
                                            <div className="relative mt-2">
                                                <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                                                <Textarea
                                                    id="motivation"
                                                    value={formData.motivation}
                                                    onChange={(e) => handleChange('motivation', e.target.value)}
                                                    onBlur={() => handleBlur('motivation')}
                                                    className={`pl-10 min-h-[120px] rounded-xl transition-all duration-200 focus:ring-2 focus:ring-[#F13544]/20 ${errors.motivation && touched.motivation ? 'border-red-500' : ''}`}
                                                    disabled={submitting}
                                                    placeholder="Pourquoi souhaitez-vous suivre cette formation ? Quels sont vos objectifs ?"
                                                />
                                            </div>
                                            {errors.motivation && touched.motivation && (
                                                <motion.p
                                                    initial={{ opacity: 0, y: -5 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="text-red-500 text-sm mt-1"
                                                >
                                                    {errors.motivation}
                                                </motion.p>
                                            )}
                                            <p className="text-xs text-gray-400 mt-1">
                                                {formData.motivation.length}/500 caractères
                                            </p>
                                        </div>

                                        {/* Conditions générales */}
                                        <div className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-[#202988]/20 rounded-xl">
                                            <input
                                                type="checkbox"
                                                id="acceptTerms"
                                                checked={acceptTerms}
                                                onChange={(e) => setAcceptTerms(e.target.checked)}
                                                className="mt-0.5 w-4 h-4 rounded border-gray-300 text-[#F13544] focus:ring-[#F13544]"
                                            />
                                            <Label htmlFor="acceptTerms" className="text-sm text-gray-600 dark:text-gray-300 cursor-pointer">
                                                J'accepte les{' '}
                                                <Link href="/conditions" className="text-[#F13544] hover:underline">
                                                    conditions générales d'inscription
                                                </Link>{' '}
                                                et confirme l'exactitude des informations fournies.
                                            </Label>
                                        </div>

                                        {/* Bouton de soumission */}
                                        <Button
                                            type="submit"
                                            className="w-full bg-gradient-to-r from-[#F13544] to-[#F13544]/80 text-white hover:shadow-xl transition-all duration-300 h-12 text-base font-semibold"
                                            disabled={submitting}
                                        >
                                            {submitting ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                    Inscription en cours...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4 mr-2" />
                                                    {isFull ? "S'inscrire sur liste d'attente" : "Confirmer mon inscription"}
                                                    <ChevronRight className="w-4 h-4 ml-2" />
                                                </>
                                            )}
                                        </Button>

                                        <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                                            <Shield className="w-3 h-3" />
                                            <span>Vos informations sont sécurisées et confidentielles</span>
                                        </div>
                                    </form>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>

                    {/* ─── SIDEBAR - DÉTAILS ─────────────────────────────── */}
                    <div className="lg:col-span-1">
                        <motion.div variants={slideInRight} className="space-y-6">
                            {/* Informations principales */}
                            <Card className="sticky top-24 border-0 shadow-2xl overflow-hidden">
                                <div className="bg-gradient-to-r from-[#010B40] to-[#F13544] p-4">
                                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                        <Info className="w-4 h-4" />
                                        Détails de la session
                                    </h3>
                                </div>

                                <CardContent className="p-6 space-y-5">
                                    {/* Formation info */}
                                    <div className="space-y-2 pb-4 border-b border-gray-100 dark:border-[#202988]">
                                        <div className="flex items-center gap-2">
                                            <BookOpen className="w-4 h-4 text-[#F13544]" />
                                            <span className="text-sm text-gray-500">Formation</span>
                                        </div>
                                        <p className="font-semibold text-[#010B40] dark:text-white">{formationTitle}</p>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            <Badge variant="secondary" className="text-xs">
                                                {formationCategory}
                                            </Badge>
                                            <Badge className={`text-xs ${levelColor}`}>
                                                {levelLabel}
                                            </Badge>
                                            {isFree ? (
                                                <Badge className="text-xs bg-emerald-50 text-emerald-700 border-emerald-200">
                                                    <Gift className="w-3 h-3 mr-1" />
                                                    Gratuit
                                                </Badge>
                                            ) : (
                                                <Badge className="text-xs bg-[#F13544]/10 text-[#F13544] border-[#F13544]/20">
                                                    <Tag className="w-3 h-3 mr-1" />
                                                    {formatPrice(formationPrice)}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dates */}
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                            <Calendar className="w-4 h-4 text-[#F13544]" />
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Dates</div>
                                            <div className="font-medium text-[#010B40] dark:text-white mt-1">
                                                Du {formatDate(session.startDate)}
                                                <br />
                                                Au {formatDate(session.endDate)}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Lieu */}
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                            <MapPin className="w-4 h-4 text-[#F13544]" />
                                        </div>
                                        <div>
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Lieu</div>
                                            <div className="font-medium text-[#010B40] dark:text-white mt-1">
                                                {getLocationText(session.location)}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Places disponibles */}
                                    <div className="flex items-start gap-3">
                                        <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                            <Users className="w-4 h-4 text-[#F13544]" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="text-xs text-gray-500 uppercase tracking-wide">Places disponibles</div>
                                            <div className="font-semibold text-[#010B40] dark:text-white mt-1">
                                                {availableSpots} / {maxStudents}
                                            </div>
                                            <Progress
                                                value={fillPercent}
                                                className="h-2 mt-2"
                                            />
                                            {fillPercent >= 90 && !isFull && (
                                                <p className="text-xs text-orange-600 mt-2 flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3" />
                                                    Plus que {availableSpots} place{availableSpots > 1 ? 's' : ''} !
                                                </p>
                                            )}
                                            {isFull && (
                                                <p className="text-xs text-red-600 mt-2 flex items-center gap-1">
                                                    <AlertCircle className="w-3 h-3" />
                                                    Session complète - Liste d'attente disponible
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Durée */}
                                    {session.duration && (
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                                <Clock className="w-4 h-4 text-[#F13544]" />
                                            </div>
                                            <div>
                                                <div className="text-xs text-gray-500 uppercase tracking-wide">Durée</div>
                                                <div className="font-medium text-[#010B40] dark:text-white mt-1">
                                                    {session.duration}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Ce que vous allez apprendre */}
                            <Card className="border-0 shadow-lg overflow-hidden">
                                <div className="p-5">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="p-1.5 rounded-lg bg-[#FEE8EA]">
                                            <Star className="w-4 h-4 text-[#F13544]" />
                                        </div>
                                        <h3 className="font-semibold text-[#010B40] dark:text-white">Ce que vous allez apprendre</h3>
                                    </div>
                                    <ul className="space-y-2">
                                        {[
                                            'Maîtriser les concepts fondamentaux',
                                            'Développer des compétences pratiques',
                                            'Travailler sur des projets concrets',
                                            'Obtenir une certification reconnue'
                                        ].map((item, index) => (
                                            <li key={index} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                <CheckCircle className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </Card>

                            {/* Contact support */}
                            <Card className="border-0 shadow-lg overflow-hidden bg-gradient-to-r from-[#FEE8EA] to-[#E8EAFA] dark:from-[#202988]/50 dark:to-[#202988]/30">
                                <CardContent className="p-5 text-center">
                                    <HelpCircle className="w-8 h-8 text-[#F13544] mx-auto mb-3" />
                                    <h3 className="font-semibold text-[#010B40] dark:text-white mb-1">Besoin d'aide ?</h3>
                                    <p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
                                        Une question sur votre inscription ?
                                    </p>
                                    <Link href="/contact">
                                        <Button variant="outline" size="sm" className="text-[#F13544] border-[#F13544]">
                                            Contacter le support
                                        </Button>
                                    </Link>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </motion.div>
            </div>
        </main>
    )
}