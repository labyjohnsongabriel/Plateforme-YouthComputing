'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Briefcase, MapPin, Calendar, Users, Search, X,
    Loader2, Clock, Award, TrendingUp, ChevronRight,
    Building2, Globe, Sparkles, Eye, AlertCircle,
    GraduationCap, Zap, ArrowRight,
} from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { recrutementService } from '@/services/recrutement.service'
import type { Offre } from '@/types/recrutement.types'

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const T = {
    crimson:  '#D92B3A',
    navy:     '#05103A',
    navyMid:  '#0C1E5B',
    slate:    '#F1F4FB',
    bone:     '#FAFBFE',
    ink:      '#0F1521',
    muted:    '#6B7A99',
    line:     '#E4E9F4',
}

// ─── LABEL / COLOR MAPS ───────────────────────────────────────────────────────
const TYPE_MAP: Record<string, { label: string; fg: string; bg: string }> = {
    cdi:        { label: 'CDI',        fg: '#047857', bg: '#D1FAE5' },
    cdd:        { label: 'CDD',        fg: '#1D4ED8', bg: '#DBEAFE' },
    stage:      { label: 'Stage',      fg: '#B45309', bg: '#FEF3C7' },
    alternance: { label: 'Alternance', fg: '#6D28D9', bg: '#EDE9FE' },
    freelance:  { label: 'Freelance',  fg: '#0E7490', bg: '#CFFAFE' },
    volontariat:{ label: 'Volontariat',fg: '#BE185D', bg: '#FCE7F3' },
}

const DEPT_MAP: Record<string, string> = {
    technique:     'Technique',
    pedagogie:     'Pédagogie',
    communication: 'Communication',
    administration:'Administration',
    commercial:    'Commercial',
    direction:     'Direction',
}

const NIVEAU_MAP: Record<string, string> = {
    debutant: 'Débutant',
    junior:   'Junior',
    confirmé: 'Confirmé',
    senior:   'Senior',
    expert:   'Expert',
}

const getType  = (k: string) => TYPE_MAP[k] ?? { label: k, fg: T.muted, bg: T.slate }

// ─── ANIMATIONS ───────────────────────────────────────────────────────────────
const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
})

const stagger = { animate: { transition: { staggerChildren: 0.07 } } }
const cardAnim = {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}

// ─── TYPE BADGE ───────────────────────────────────────────────────────────────
function TypeBadge({ type }: { type: string }) {
    const { label, fg, bg } = getType(type)
    return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide"
            style={{ color: fg, backgroundColor: bg }}>
            {label}
        </span>
    )
}

// ─── URGENT BADGE ─────────────────────────────────────────────────────────────
function UrgentBadge() {
    return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide animate-pulse"
            style={{ color: T.crimson, backgroundColor: '#FFF1F2' }}>
            <AlertCircle className="w-3 h-3" /> Urgent
        </span>
    )
}

// ─── SELECT NATIVE ────────────────────────────────────────────────────────────
function NativeSelect({
    value, onChange, children,
}: { value: string; onChange: (v: string) => void; children: React.ReactNode }) {
    return (
        <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className="h-10 px-3.5 pr-8 rounded-xl border text-[13px] font-medium focus:outline-none focus:ring-2 transition appearance-none bg-white"
            style={{ borderColor: T.line, color: T.ink, '--tw-ring-color': T.crimson } as React.CSSProperties}
        >
            {children}
        </select>
    )
}

// ─── OFFRE CARD ───────────────────────────────────────────────────────────────
function OffreCard({ offre, index }: { offre: Offre; index: number }) {
    const isExpired = new Date(offre.dateLimite) < new Date()
    const typeInfo  = getType(offre.type)

    return (
        <motion.div variants={cardAnim}>
            <Link href={`/recrutement/${offre.slug}`}>
                <div
                    className="group bg-white rounded-2xl border transition-all duration-300 hover:shadow-[0_8px_40px_rgba(5,16,58,0.10)] hover:-translate-y-0.5 overflow-hidden"
                    style={{
                        borderColor: offre.isUrgent ? '#fca5a5' : T.line,
                        borderLeftWidth: offre.isUrgent ? 4 : 1,
                        borderLeftColor: offre.isUrgent ? T.crimson : T.line,
                    }}
                >
                    <div className="p-6">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5">

                            {/* ── Left ── */}
                            <div className="flex-1 min-w-0">
                                {/* Badges */}
                                <div className="flex flex-wrap gap-1.5 mb-3">
                                    <TypeBadge type={offre.type} />
                                    {offre.isUrgent && <UrgentBadge />}
                                    {offre.isFeatured && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide"
                                            style={{ color: '#B45309', backgroundColor: '#FEF3C7' }}>
                                            <Award className="w-3 h-3" /> À la une
                                        </span>
                                    )}
                                    {isExpired && (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold border"
                                            style={{ color: T.muted, borderColor: T.line }}>
                                            Expirée
                                        </span>
                                    )}
                                </div>

                                {/* Title */}
                                <h3 className="text-[17px] font-bold mb-2 group-hover:text-[#D92B3A] transition-colors leading-snug"
                                    style={{ color: T.ink }}>
                                    {offre.titre}
                                </h3>

                                {/* Meta */}
                                <div className="flex flex-wrap gap-4 mb-3 text-[12px]" style={{ color: T.muted }}>
                                    <span className="flex items-center gap-1.5">
                                        <Building2 className="w-3.5 h-3.5" />
                                        {DEPT_MAP[offre.departement] || offre.departement}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {offre.localisation}
                                        {offre.remote && <span className="ml-1 opacity-70">(Télétravail)</span>}
                                    </span>
                                    <span className="flex items-center gap-1.5"
                                        style={{ color: isExpired ? T.crimson : T.muted }}>
                                        <Calendar className="w-3.5 h-3.5" />
                                        {isExpired ? 'Expirée le ' : 'Date limite : '}
                                        {new Date(offre.dateLimite).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </span>
                                </div>

                                {/* Excerpt */}
                                <p className="text-[13px] leading-relaxed line-clamp-2 mb-4" style={{ color: T.muted }}>
                                    {offre.description?.substring(0, 180)}…
                                </p>

                                {/* Skills */}
                                {offre.competences?.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5">
                                        {offre.competences.slice(0, 5).map((s, i) => (
                                            <span key={i} className="px-2.5 py-1 rounded-lg text-[11px] font-medium"
                                                style={{ backgroundColor: T.slate, color: T.muted }}>
                                                {s}
                                            </span>
                                        ))}
                                        {offre.competences.length > 5 && (
                                            <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium"
                                                style={{ backgroundColor: T.slate, color: T.muted }}>
                                                +{offre.competences.length - 5}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* ── Right ── */}
                            <div className="flex md:flex-col items-center md:items-end gap-3 md:gap-2 flex-shrink-0">
                                {/* Salary */}
                                <div className="text-right">
                                    {offre.salaire?.aNegocier ? (
                                        <p className="text-[12px] font-medium" style={{ color: T.muted }}>À négocier</p>
                                    ) : (
                                        <p className="text-[14px] font-bold" style={{ color: T.navy }}>
                                            {offre.salaire?.min?.toLocaleString()} – {offre.salaire?.max?.toLocaleString()} {offre.salaire?.devise}
                                        </p>
                                    )}
                                    <p className="text-[11px] mt-0.5" style={{ color: T.muted }}>
                                        {NIVEAU_MAP[offre.niveau] || offre.niveau}
                                    </p>
                                </div>

                                {/* CTA */}
                                <button
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-[13px] font-bold text-white transition-all group-hover:shadow-md active:scale-95"
                                    style={{
                                        backgroundColor: isExpired ? T.muted : T.crimson,
                                        boxShadow: isExpired ? 'none' : `0 4px 14px ${T.crimson}33`,
                                    }}
                                >
                                    {isExpired ? 'Voir' : 'Postuler'}
                                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    )
}

// ─── URGENT MINI CARD ─────────────────────────────────────────────────────────
function UrgentCard({ offre }: { offre: Offre }) {
    return (
        <Link href={`/recrutement/${offre.slug}`}>
            <div className="group flex flex-col gap-2 p-4 rounded-2xl border-2 bg-white transition-all hover:shadow-md hover:-translate-y-0.5"
                style={{ borderColor: '#fca5a5' }}>
                <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[13px] font-bold leading-snug group-hover:text-[#D92B3A] transition-colors line-clamp-2"
                        style={{ color: T.ink }}>
                        {offre.titre}
                    </h4>
                    <UrgentBadge />
                </div>
                <div className="flex items-center gap-1.5 text-[11px]" style={{ color: T.muted }}>
                    <MapPin className="w-3 h-3" /> {offre.localisation}
                    {offre.remote && <Globe className="w-3 h-3 ml-1.5" />}
                </div>
                <TypeBadge type={offre.type} />
            </div>
        </Link>
    )
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function RecrutementPage() {
    const [offres,       setOffres]       = useState<Offre[]>([])
    const [urgentOffres, setUrgentOffres] = useState<Offre[]>([])
    const [loading,      setLoading]      = useState(true)
    const [searchTerm,   setSearchTerm]   = useState('')
    const [selectedType, setSelectedType] = useState('all')
    const [selectedDept, setSelectedDept] = useState('all')
    const [selectedNiv,  setSelectedNiv]  = useState('all')
    const [selectedMode, setSelectedMode] = useState('all')
    const [pagination,   setPagination]   = useState({ page: 1, limit: 10, total: 0, pages: 0 })
    const { toast } = useToast()

    const loadOffres = useCallback(async () => {
        setLoading(true)
        try {
            const res = await recrutementService.getOffres({
                page: pagination.page,
                limit: pagination.limit,
                search: searchTerm || undefined,
                type:         selectedType !== 'all' ? selectedType : undefined,
                departement:  selectedDept !== 'all' ? selectedDept : undefined,
                niveau:       selectedNiv  !== 'all' ? selectedNiv  : undefined,
                remote:       selectedMode === 'all' ? undefined : selectedMode === 'true',
            })
            setOffres(res.data)
            setPagination(res.pagination)
        } catch {
            toast({ title: 'Erreur', description: 'Impossible de charger les offres', variant: 'destructive' })
        } finally {
            setLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm, selectedType, selectedDept, selectedNiv, selectedMode, toast])

    useEffect(() => {
        loadOffres()
        recrutementService.getUrgentOffres(3).then(setUrgentOffres).catch(console.error)
    }, [loadOffres])

    const resetFilters = () => {
        setSearchTerm(''); setSelectedType('all'); setSelectedDept('all')
        setSelectedNiv('all'); setSelectedMode('all')
        setPagination(p => ({ ...p, page: 1 }))
    }

    const activeCount = [searchTerm, selectedType !== 'all', selectedDept !== 'all', selectedNiv !== 'all', selectedMode !== 'all'].filter(Boolean).length

    if (loading && offres.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: T.bone }}>
                <div className="text-center space-y-3">
                    <Loader2 className="w-7 h-7 animate-spin mx-auto" style={{ color: T.crimson }} />
                    <p className="text-[13px]" style={{ color: T.muted }}>Chargement des offres…</p>
                </div>
            </div>
        )
    }

    return (
        <main className="min-h-screen" style={{ backgroundColor: T.bone }}>

            {/* ══════════════════════════════════════════════════════
                HERO
            ══════════════════════════════════════════════════════ */}
            <section className="relative overflow-hidden"
                style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 50%, #180830 100%)` }}>
                <svg className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none">
                    <defs>
                        <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                            <circle cx="1" cy="1" r="1" fill="white" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#dots)" />
                </svg>
                <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full opacity-[0.08] pointer-events-none"
                    style={{ background: T.crimson, filter: 'blur(120px)', transform: 'translate(30%,-30%)' }} />

                <div className="relative z-10 px-4 pt-28 pb-32">
                    <div className="container mx-auto max-w-3xl text-center text-white">
                        <motion.div {...fadeUp(0)}
                            className="inline-flex items-center gap-2 px-4 py-1.5 mb-7 rounded-full border border-white/15 bg-white/8 backdrop-blur-sm text-[12px] font-medium text-white/70">
                            <Briefcase className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                            Rejoignez notre équipe
                        </motion.div>

                        <motion.h1 {...fadeUp(0.1)}
                            className="font-extrabold tracking-tight mb-4"
                            style={{ fontSize: 'clamp(2.4rem, 5.5vw, 4rem)', lineHeight: 1.1 }}>
                            Offres d'<span style={{ color: T.crimson }}>emploi</span>
                        </motion.h1>

                        <motion.p {...fadeUp(0.2)}
                            className="text-[15px] leading-relaxed mb-9 max-w-md mx-auto"
                            style={{ color: 'rgba(255,255,255,0.5)' }}>
                            Découvrez nos opportunités et participez à l'aventure Youth Computing.
                        </motion.p>

                        {/* Search */}
                        <motion.div {...fadeUp(0.3)} className="relative max-w-lg mx-auto">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Rechercher une offre, un métier…"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                className="w-full pl-11 pr-10 py-3.5 rounded-2xl text-white placeholder:text-white/35 text-[14px] focus:outline-none border border-white/15 focus:border-white/30 transition"
                                style={{ backgroundColor: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)' }}
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </motion.div>

                        {/* Stats */}
                        <motion.div {...fadeUp(0.4)}
                            className="flex justify-center gap-7 mt-8 text-[13px]"
                            style={{ color: 'rgba(255,255,255,0.4)' }}>
                            <span><b className="text-white font-bold">{pagination.total}</b> offres</span>
                            <span><b className="text-white font-bold">{urgentOffres.length}</b> urgentes</span>
                            <span><b className="text-white font-bold">{Object.keys(DEPT_MAP).length}</b> départements</span>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ══════════════════════════════════════════════════════
                URGENT OFFRES (overlap hero)
            ══════════════════════════════════════════════════════ */}
            {urgentOffres.length > 0 && (
                <section className="px-4 -mt-10 relative z-10">
                    <div className="container mx-auto max-w-5xl">
                        <div className="bg-white rounded-2xl border p-5" style={{ borderColor: T.line, boxShadow: '0 4px 24px rgba(5,16,58,0.08)' }}>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-1 h-5 rounded-full" style={{ backgroundColor: T.crimson }} />
                                <h2 className="text-[14px] font-bold" style={{ color: T.navy }}>Offres urgentes</h2>
                                <span className="ml-1 px-2 py-0.5 rounded-md text-[11px] font-bold" style={{ backgroundColor: '#FFF1F2', color: T.crimson }}>
                                    {urgentOffres.length}
                                </span>
                            </div>
                            <div className="grid sm:grid-cols-3 gap-3">
                                {urgentOffres.map(o => <UrgentCard key={o._id} offre={o} />)}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* ══════════════════════════════════════════════════════
                FILTERS BAR
            ══════════════════════════════════════════════════════ */}
            <div className="sticky top-0 z-20 backdrop-blur-xl border-b mt-6"
                style={{ backgroundColor: 'rgba(250,251,254,0.92)', borderColor: T.line }}>
                <div className="container mx-auto max-w-5xl px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2 justify-center">
                        <NativeSelect value={selectedType} onChange={setSelectedType}>
                            <option value="all">Tous les types</option>
                            {Object.entries(TYPE_MAP).map(([v, { label }]) => (
                                <option key={v} value={v}>{label}</option>
                            ))}
                        </NativeSelect>

                        <NativeSelect value={selectedDept} onChange={setSelectedDept}>
                            <option value="all">Tous les départements</option>
                            {Object.entries(DEPT_MAP).map(([v, l]) => (
                                <option key={v} value={v}>{l}</option>
                            ))}
                        </NativeSelect>

                        <NativeSelect value={selectedNiv} onChange={setSelectedNiv}>
                            <option value="all">Tous niveaux</option>
                            {Object.entries(NIVEAU_MAP).map(([v, l]) => (
                                <option key={v} value={v}>{l}</option>
                            ))}
                        </NativeSelect>

                        <NativeSelect value={selectedMode} onChange={setSelectedMode}>
                            <option value="all">Présentiel & Distanciel</option>
                            <option value="true">Distanciel</option>
                            <option value="false">Présentiel</option>
                        </NativeSelect>

                        {activeCount > 0 && (
                            <button onClick={resetFilters}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-all hover:shadow-sm"
                                style={{ color: T.crimson, borderColor: '#fca5a5', backgroundColor: '#FFF1F2' }}>
                                <X className="w-3.5 h-3.5" />
                                Réinitialiser
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════════════
                OFFRES LIST
            ══════════════════════════════════════════════════════ */}
            <section className="px-4 py-10">
                <div className="container mx-auto max-w-5xl">
                    <div className="flex items-center justify-between mb-5">
                        <p className="text-[13px]" style={{ color: T.muted }}>
                            <b style={{ color: T.ink }}>{pagination.total}</b> offre{pagination.total !== 1 ? 's' : ''} trouvée{pagination.total !== 1 ? 's' : ''}
                        </p>
                        {loading && <Loader2 className="w-4 h-4 animate-spin" style={{ color: T.crimson }} />}
                    </div>

                    <AnimatePresence mode="wait">
                        {offres.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="py-24 text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-[#F1F4FB] flex items-center justify-center mx-auto mb-4">
                                    <Search className="w-7 h-7 text-[#C5CDE6]" />
                                </div>
                                <h3 className="text-[16px] font-bold mb-1" style={{ color: T.ink }}>Aucune offre trouvée</h3>
                                <p className="text-[13px] mb-5" style={{ color: T.muted }}>Essayez de modifier vos critères</p>
                                <button onClick={resetFilters}
                                    className="text-[13px] font-semibold underline underline-offset-2"
                                    style={{ color: T.crimson }}>
                                    Réinitialiser les filtres
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="list"
                                variants={stagger}
                                initial="initial"
                                animate="animate"
                                className="space-y-4"
                            >
                                {offres.map((offre, i) => (
                                    <OffreCard key={offre._id} offre={offre} index={i} />
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="flex items-center justify-center gap-3 mt-10">
                            <button
                                onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                disabled={pagination.page <= 1}
                                className="px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all hover:shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                                style={{ borderColor: T.line, color: T.ink, backgroundColor: 'white' }}
                            >
                                Précédent
                            </button>
                            <span className="px-4 py-2 text-[13px]" style={{ color: T.muted }}>
                                Page <b style={{ color: T.ink }}>{pagination.page}</b> sur <b style={{ color: T.ink }}>{pagination.pages}</b>
                            </span>
                            <button
                                onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                disabled={pagination.page >= pagination.pages}
                                className="px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all hover:shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
                                style={{ borderColor: T.line, color: T.ink, backgroundColor: 'white' }}
                            >
                                Suivant
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* ══════════════════════════════════════════════════════
                CTA BOTTOM
            ══════════════════════════════════════════════════════ */}
            <section className="relative overflow-hidden px-4 py-20"
                style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 50%, #180830 100%)` }}>
                <svg className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none">
                    <defs>
                        <pattern id="cta-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                            <circle cx="1" cy="1" r="1" fill="white" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#cta-dots)" />
                </svg>
                <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-[0.08] pointer-events-none"
                    style={{ background: T.crimson, filter: 'blur(80px)', transform: 'translate(30%,-30%)' }} />

                <div className="relative z-10 container mx-auto max-w-xl text-center text-white">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full border border-white/15 bg-white/8 backdrop-blur-sm text-[12px] font-medium text-white/70">
                            <Sparkles className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                            Candidature spontanée
                        </div>
                        <h2 className="text-[26px] md:text-[32px] font-extrabold tracking-tight mb-3">
                            Vous ne trouvez pas votre bonheur ?
                        </h2>
                        <p className="text-[15px] leading-relaxed mb-8 max-w-md mx-auto"
                            style={{ color: 'rgba(255,255,255,0.55)' }}>
                            Envoyez-nous une candidature spontanée, nous l'examinerons avec attention.
                        </p>
                        <Link href="/contact">
                            <button className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl text-[14px] font-bold transition-all hover:shadow-xl active:scale-95 group"
                                style={{ backgroundColor: 'white', color: T.navy }}>
                                Nous contacter
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </Link>
                    </motion.div>
                </div>
            </section>
        </main>
    )
}