'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ArrowLeft, Briefcase, MapPin, Calendar, Clock, Users,
    CheckCircle, XCircle, AlertCircle, Loader2, Building2,
    Globe, Award, Eye, Share2, FileText, Mail,
    Linkedin, Upload, ChevronRight,
    Sparkles, Target, BookOpen, GraduationCap,
    Shield, Zap, Code, MessageSquare, ThumbsUp, TrendingUp, X,
    Send,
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

// ─── MAPS ─────────────────────────────────────────────────────────────────────
const TYPE_MAP: Record<string, { label: string; fg: string; bg: string }> = {
    cdi:        { label: 'CDI',        fg: '#047857', bg: '#D1FAE5' },
    cdd:        { label: 'CDD',        fg: '#1D4ED8', bg: '#DBEAFE' },
    stage:      { label: 'Stage',      fg: '#B45309', bg: '#FEF3C7' },
    alternance: { label: 'Alternance', fg: '#6D28D9', bg: '#EDE9FE' },
    freelance:  { label: 'Freelance',  fg: '#0E7490', bg: '#CFFAFE' },
    volontariat:{ label: 'Volontariat',fg: '#BE185D', bg: '#FCE7F3' },
}
const DEPT_MAP: Record<string, { label: string; icon: any }> = {
    technique:     { label: 'Technique',     icon: Code },
    pedagogie:     { label: 'Pédagogie',     icon: BookOpen },
    communication: { label: 'Communication', icon: MessageSquare },
    administration:{ label: 'Administration',icon: Shield },
    commercial:    { label: 'Commercial',    icon: TrendingUp },
    direction:     { label: 'Direction',     icon: Target },
}
const NIVEAU_MAP: Record<string, string> = {
    debutant:'Débutant', junior:'Junior', confirmé:'Confirmé', senior:'Senior', expert:'Expert',
}
const NIVEAU_COLORS: Record<string, string> = {
    debutant:'#047857', junior:'#1D4ED8', confirmé:'#B45309', senior:'#D92B3A', expert:'#6D28D9',
}

const getType = (k: string) => TYPE_MAP[k] ?? { label: k, fg: T.muted, bg: T.slate }

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmtDate = (s: string) => new Date(s).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────────
function TypeBadge({ type }: { type: string }) {
    const { label, fg, bg } = getType(type)
    return (
        <span className="inline-flex items-center px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide"
            style={{ color: fg, backgroundColor: bg }}>{label}</span>
    )
}

function SectionCard({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
    return (
        <div className="bg-white rounded-2xl border overflow-hidden"
            style={{ borderColor: T.line, boxShadow: '0 2px 16px rgba(5,16,58,0.05)' }}>
            <div className="flex items-center gap-3 px-6 py-4 border-b" style={{ borderColor: T.line }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: '#FFF1F2' }}>
                    <Icon className="w-4.5 h-4.5" style={{ color: T.crimson }} />
                </div>
                <h2 className="text-[15px] font-bold" style={{ color: T.ink }}>{title}</h2>
            </div>
            <div className="p-6">{children}</div>
        </div>
    )
}

// ─── INPUT HELPER ─────────────────────────────────────────────────────────────
const fieldCls = "w-full px-3.5 py-2.5 text-[13px] rounded-xl border bg-white placeholder:text-[#9BA8C3] focus:outline-none focus:ring-2 transition"
const fieldStyle = { borderColor: T.line, '--tw-ring-color': `${T.crimson}44` } as React.CSSProperties

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
    return (
        <label className="block text-[11px] font-bold uppercase tracking-widest mb-1.5" style={{ color: T.muted }}>
            {children}{required && <span style={{ color: T.crimson }} className="ml-0.5">*</span>}
        </label>
    )
}

// ─── CANDIDATURE DIALOG ───────────────────────────────────────────────────────
function CandidatureDialog({ offre, isOpen, onClose }: { offre: Offre; isOpen: boolean; onClose: () => void }) {
    const { toast } = useToast()
    const [step, setStep] = useState(1)
    const [submitting, setSubmitting] = useState(false)
    const [cvFile, setCvFile] = useState<File | null>(null)
    const [formData, setFormData] = useState({
        nom: '', prenom: '', email: '', telephone: '',
        lettreMotivation: '', portfolio: '', linkedin: '', github: '',
        disponibilite: 'immediate', salaireAttendu: '', experience: '', niveauEtude: '',
    })

    const set = (k: string, v: string) => setFormData(p => ({ ...p, [k]: v }))

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!cvFile) return toast({ title: 'Erreur', description: 'Veuillez joindre votre CV', variant: 'destructive' })
        setSubmitting(true)
        const fd = new FormData()
        Object.entries(formData).forEach(([k, v]) => v && fd.append(k, v))
        fd.append('cv', cvFile)
        try {
            await recrutementService.postuler(offre._id, fd)
            toast({ title: 'Candidature envoyée !', description: 'Nous vous contacterons prochainement.', variant: 'success' })
            onClose(); setStep(1); setCvFile(null)
            setFormData({ nom:'',prenom:'',email:'',telephone:'',lettreMotivation:'',portfolio:'',linkedin:'',github:'',disponibilite:'immediate',salaireAttendu:'',experience:'',niveauEtude:'' })
        } catch (err: any) {
            toast({ title: 'Erreur', description: err?.response?.data?.message || 'Une erreur est survenue', variant: 'destructive' })
        } finally { setSubmitting(false) }
    }

    const steps = ['Informations', 'Parcours', 'Documents']

    if (!isOpen) return null

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ backgroundColor: 'rgba(5,16,58,0.5)', backdropFilter: 'blur(4px)' }}
                onClick={e => e.target === e.currentTarget && onClose()}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 20 }}
                    transition={{ duration: 0.25 }}
                    className="bg-white rounded-3xl overflow-hidden w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl"
                >
                    {/* Header */}
                    <div className="flex items-start justify-between px-7 py-5 border-b flex-shrink-0"
                        style={{ borderColor: T.line }}>
                        <div>
                            <h2 className="text-[18px] font-bold" style={{ color: T.ink }}>Postuler chez Youth Computing</h2>
                            <p className="text-[13px] mt-0.5" style={{ color: T.muted }}>{offre.titre}</p>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-xl transition-colors hover:bg-[#F1F4FB]">
                            <X className="w-4.5 h-4.5" style={{ color: T.muted }} />
                        </button>
                    </div>

                    {/* Progress */}
                    <div className="px-7 pt-5 flex-shrink-0">
                        <div className="flex items-center gap-0 mb-4">
                            {steps.map((s, i) => (
                                <div key={i} className="flex items-center flex-1 last:flex-none">
                                    <div className="flex flex-col items-center">
                                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all"
                                            style={{
                                                backgroundColor: i + 1 === step ? T.crimson : i + 1 < step ? '#D1FAE5' : T.slate,
                                                color: i + 1 === step ? 'white' : i + 1 < step ? '#047857' : T.muted,
                                            }}>
                                            {i + 1 < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
                                        </div>
                                        <span className="text-[10px] font-bold mt-1 whitespace-nowrap"
                                            style={{ color: i + 1 === step ? T.crimson : T.muted }}>
                                            {s}
                                        </span>
                                    </div>
                                    {i < steps.length - 1 && (
                                        <div className="flex-1 h-[2px] mx-2 rounded-full transition-all"
                                            style={{ backgroundColor: i + 1 < step ? '#10B981' : T.line }} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Body */}
                    <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
                        <div className="flex-1 overflow-y-auto px-7 pb-4">
                            {/* Step 1 */}
                            {step === 1 && (
                                <div className="space-y-4 pt-2">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <FieldLabel required>Nom</FieldLabel>
                                            <input value={formData.nom} onChange={e => set('nom', e.target.value)} placeholder="Rakoto" required className={fieldCls} style={fieldStyle} />
                                        </div>
                                        <div>
                                            <FieldLabel required>Prénom</FieldLabel>
                                            <input value={formData.prenom} onChange={e => set('prenom', e.target.value)} placeholder="Jean" required className={fieldCls} style={fieldStyle} />
                                        </div>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <FieldLabel required>Email</FieldLabel>
                                            <input type="email" value={formData.email} onChange={e => set('email', e.target.value)} placeholder="jean@email.com" required className={fieldCls} style={fieldStyle} />
                                        </div>
                                        <div>
                                            <FieldLabel required>Téléphone</FieldLabel>
                                            <input value={formData.telephone} onChange={e => set('telephone', e.target.value)} placeholder="032 12 345 67" required className={fieldCls} style={fieldStyle} />
                                        </div>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <FieldLabel>LinkedIn</FieldLabel>
                                            <input value={formData.linkedin} onChange={e => set('linkedin', e.target.value)} placeholder="linkedin.com/in/…" className={fieldCls} style={fieldStyle} />
                                        </div>
                                        <div>
                                            <FieldLabel>GitHub</FieldLabel>
                                            <input value={formData.github} onChange={e => set('github', e.target.value)} placeholder="github.com/…" className={fieldCls} style={fieldStyle} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Step 2 */}
                            {step === 2 && (
                                <div className="space-y-4 pt-2">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <FieldLabel>Années d'expérience</FieldLabel>
                                            <input type="number" value={formData.experience} onChange={e => set('experience', e.target.value)} placeholder="3" className={fieldCls} style={fieldStyle} />
                                        </div>
                                        <div>
                                            <FieldLabel>Niveau d'étude</FieldLabel>
                                            <select value={formData.niveauEtude} onChange={e => set('niveauEtude', e.target.value)} className={fieldCls} style={fieldStyle}>
                                                <option value="">Sélectionner</option>
                                                {['Bac','Bac+2','Bac+3 / Licence','Bac+4 / Master 1','Bac+5 / Master 2','Doctorat'].map(v => (
                                                    <option key={v} value={v.toLowerCase()}>{v}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        <div>
                                            <FieldLabel>Portfolio / Site web</FieldLabel>
                                            <input value={formData.portfolio} onChange={e => set('portfolio', e.target.value)} placeholder="https://…" className={fieldCls} style={fieldStyle} />
                                        </div>
                                        <div>
                                            <FieldLabel>Salaire attendu (Ar)</FieldLabel>
                                            <input type="number" value={formData.salaireAttendu} onChange={e => set('salaireAttendu', e.target.value)} placeholder="1 500 000" className={fieldCls} style={fieldStyle} />
                                        </div>
                                    </div>
                                    <div>
                                        <FieldLabel>Disponibilité</FieldLabel>
                                        <select value={formData.disponibilite} onChange={e => set('disponibilite', e.target.value)} className={fieldCls} style={fieldStyle}>
                                            <option value="immediate">Immédiate</option>
                                            <option value="1_mois">1 mois</option>
                                            <option value="2_mois">2 mois</option>
                                            <option value="3_mois">3 mois</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {/* Step 3 */}
                            {step === 3 && (
                                <div className="space-y-4 pt-2">
                                    <div>
                                        <FieldLabel>Lettre de motivation</FieldLabel>
                                        <textarea
                                            rows={5}
                                            value={formData.lettreMotivation}
                                            onChange={e => set('lettreMotivation', e.target.value)}
                                            placeholder="Dites-nous pourquoi vous êtes le/la candidat(e) idéal(e)…"
                                            className={`${fieldCls} resize-none`}
                                            style={fieldStyle}
                                        />
                                        <p className="text-[11px] mt-1.5" style={{ color: T.muted }}>Optionnel mais fortement recommandé</p>
                                    </div>

                                    <div>
                                        <FieldLabel required>CV (PDF, DOC, DOCX — max 5 MB)</FieldLabel>
                                        <div
                                            className="mt-1 rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-all"
                                            style={{ borderColor: cvFile ? T.crimson : T.line, backgroundColor: cvFile ? '#FFF1F2' : T.slate }}
                                            onClick={() => document.getElementById('cv-upload')?.click()}
                                        >
                                            <input id="cv-upload" type="file" accept=".pdf,.doc,.docx" className="hidden"
                                                onChange={e => setCvFile(e.target.files?.[0] || null)} />
                                            {cvFile ? (
                                                <div className="flex items-center justify-center gap-3">
                                                    <FileText className="w-7 h-7" style={{ color: T.crimson }} />
                                                    <div className="text-left">
                                                        <p className="text-[13px] font-semibold" style={{ color: T.ink }}>{cvFile.name}</p>
                                                        <p className="text-[11px]" style={{ color: T.muted }}>{(cvFile.size / 1024).toFixed(1)} KB</p>
                                                    </div>
                                                    <button type="button" onClick={e => { e.stopPropagation(); setCvFile(null) }}
                                                        className="ml-2 p-1 rounded-lg hover:bg-red-100 transition-colors">
                                                        <XCircle className="w-4 h-4" style={{ color: T.crimson }} />
                                                    </button>
                                                </div>
                                            ) : (
                                                <>
                                                    <Upload className="w-9 h-9 mx-auto mb-2" style={{ color: T.muted }} />
                                                    <p className="text-[13px] font-medium" style={{ color: T.ink }}>Cliquez pour uploader votre CV</p>
                                                    <p className="text-[11px] mt-1" style={{ color: T.muted }}>PDF, DOC, DOCX — max 5 MB</p>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex gap-3 px-7 py-5 border-t flex-shrink-0" style={{ borderColor: T.line }}>
                            {step > 1 && (
                                <button type="button" onClick={() => setStep(s => s - 1)}
                                    className="flex-1 py-2.5 rounded-xl text-[13px] font-bold border transition-all hover:shadow-sm"
                                    style={{ borderColor: T.line, color: T.ink, backgroundColor: 'white' }}>
                                    Précédent
                                </button>
                            )}
                            {step < 3 ? (
                                <button type="button" onClick={() => setStep(s => s + 1)}
                                    className="flex-1 py-2.5 rounded-xl text-[13px] font-bold text-white transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
                                    style={{ backgroundColor: T.crimson, boxShadow: `0 4px 16px ${T.crimson}33` }}>
                                    Suivant <ChevronRight className="w-4 h-4" />
                                </button>
                            ) : (
                                <button type="submit" disabled={submitting}
                                    className="flex-1 py-2.5 rounded-xl text-[13px] font-bold text-white transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    style={{ backgroundColor: T.crimson, boxShadow: `0 4px 16px ${T.crimson}33` }}>
                                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    Envoyer ma candidature
                                </button>
                            )}
                        </div>
                    </form>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ offre, isExpired, onPostuler }: { offre: Offre; isExpired: boolean; onPostuler: () => void }) {
    const infoItems = [
        { icon: Briefcase,    label: 'Contrat',     value: TYPE_MAP[offre.type]?.label || offre.type },
        { icon: Clock,        label: 'Temps',        value: offre.contrat === 'plein_temps' ? 'Plein temps' : offre.contrat === 'mi_temps' ? 'Mi-temps' : 'Flexible' },
        { icon: TrendingUp,   label: 'Expérience',   value: `${offre.experience?.min ?? 0}–${offre.experience?.max ?? '?'} ans` },
        { icon: GraduationCap,label: 'Niveau',       value: NIVEAU_MAP[offre.niveau] || offre.niveau },
        { icon: Users,        label: 'Postes',       value: offre.nombrePostes || 1 },
    ]

    const copyLink = () => { navigator.clipboard.writeText(window.location.href) }

    return (
        <div className="space-y-5 lg:sticky lg:top-24">
            {/* CTA */}
            <div className="bg-white rounded-2xl border p-5" style={{ borderColor: T.line, boxShadow: '0 4px 24px rgba(5,16,58,0.07)' }}>
                {isExpired ? (
                    <div className="text-center py-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#F1F4FB] flex items-center justify-center mx-auto mb-3">
                            <AlertCircle className="w-6 h-6" style={{ color: T.muted }} />
                        </div>
                        <p className="text-[13px] font-semibold mb-1" style={{ color: T.ink }}>Cette offre est expirée</p>
                        <p className="text-[12px] mb-4" style={{ color: T.muted }}>Découvrez nos autres opportunités</p>
                        <Link href="/recrutement">
                            <button className="w-full py-2.5 rounded-xl text-[13px] font-bold border transition-all hover:shadow-sm"
                                style={{ borderColor: T.line, color: T.ink, backgroundColor: 'white' }}>
                                Voir les offres
                            </button>
                        </Link>
                    </div>
                ) : (
                    <>
                        <button onClick={onPostuler}
                            className="w-full py-3.5 rounded-xl text-[14px] font-bold text-white transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2 group"
                            style={{ backgroundColor: T.crimson, boxShadow: `0 6px 24px ${T.crimson}33` }}>
                            <Sparkles className="w-4.5 h-4.5 group-hover:rotate-12 transition-transform" />
                            Postuler maintenant
                            <ChevronRight className="w-4.5 h-4.5 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                        {offre.views !== undefined && (
                            <p className="flex items-center justify-center gap-1.5 mt-3 text-[11px]" style={{ color: T.muted }}>
                                <Eye className="w-3.5 h-3.5" /> {offre.views} vues cette semaine
                            </p>
                        )}
                    </>
                )}
            </div>

            {/* Info */}
            <div className="bg-white rounded-2xl border p-5" style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.04)' }}>
                <h3 className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: T.muted }}>
                    <AlertCircle className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                    Informations clés
                </h3>
                <div className="space-y-0">
                    {infoItems.map((item, i) => (
                        <div key={i} className="flex items-center justify-between py-2.5 border-b last:border-0"
                            style={{ borderColor: T.line }}>
                            <span className="flex items-center gap-2 text-[12px]" style={{ color: T.muted }}>
                                <item.icon className="w-3.5 h-3.5" /> {item.label}
                            </span>
                            <span className="text-[12px] font-bold" style={{ color: T.ink }}>{item.value}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Share */}
            <div className="bg-white rounded-2xl border p-5" style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.04)' }}>
                <h3 className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: T.muted }}>
                    <Share2 className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                    Partager cette offre
                </h3>
                <div className="flex gap-2.5">
                    <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-semibold border transition-all hover:shadow-sm"
                        style={{ borderColor: T.line, color: T.muted }}>
                        <Linkedin className="w-4 h-4" style={{ color: '#0A66C2' }} /> LinkedIn
                    </a>
                    <a href={`mailto:?subject=${encodeURIComponent(offre.titre)}&body=${encodeURIComponent(typeof window !== 'undefined' ? window.location.href : '')}`}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-semibold border transition-all hover:shadow-sm"
                        style={{ borderColor: T.line, color: T.muted }}>
                        <Mail className="w-4 h-4" style={{ color: T.crimson }} /> Email
                    </a>
                </div>
            </div>
        </div>
    )
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function OffreDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const slug = params.slug as string

    const [offre,        setOffre]        = useState<Offre | null>(null)
    const [loading,      setLoading]      = useState(true)
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    useEffect(() => {
        recrutementService.getOffreBySlug(slug)
            .then(setOffre)
            .catch(() => { toast({ title: 'Erreur', description: 'Offre non trouvée', variant: 'destructive' }); router.push('/recrutement') })
            .finally(() => setLoading(false))
    }, [slug, router, toast])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: T.bone }}>
                <div className="text-center space-y-3">
                    <Loader2 className="w-7 h-7 animate-spin mx-auto" style={{ color: T.crimson }} />
                    <p className="text-[13px]" style={{ color: T.muted }}>Chargement de l'offre…</p>
                </div>
            </div>
        )
    }

    if (!offre) return null

    const isExpired = new Date(offre.dateLimite) < new Date()
    const cat       = getType(offre.type)
    const dept      = DEPT_MAP[offre.departement] ?? { label: offre.departement, icon: Building2 }
    const DeptIcon  = dept.icon
    const niveauColor = NIVEAU_COLORS[offre.niveau] ?? T.muted

    return (
        <>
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

                    <div className="relative z-10 px-4 py-16 lg:py-24">
                        <div className="container mx-auto max-w-5xl">
                            {/* Back */}
                            <Link href="/recrutement"
                                className="inline-flex items-center gap-2 text-[13px] font-medium mb-8 transition-colors group"
                                style={{ color: 'rgba(255,255,255,0.45)' }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
                                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.45)')}
                            >
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                                Retour aux offres
                            </Link>

                            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-7">
                                <div className="flex-1">
                                    {/* Badges */}
                                    <div className="flex flex-wrap gap-1.5 mb-4">
                                        <span className="inline-flex items-center px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide"
                                            style={{ color: cat.fg, backgroundColor: cat.bg }}>
                                            {cat.label}
                                        </span>
                                        {offre.isUrgent && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide animate-pulse"
                                                style={{ color: T.crimson, backgroundColor: '#FFF1F2' }}>
                                                <AlertCircle className="w-3 h-3" /> Urgent
                                            </span>
                                        )}
                                        {offre.isFeatured && (
                                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide"
                                                style={{ color: '#B45309', backgroundColor: '#FEF3C7' }}>
                                                <Award className="w-3 h-3" /> À la une
                                            </span>
                                        )}
                                        {isExpired && (
                                            <span className="inline-flex items-center px-3 py-1 rounded-md text-[11px] font-bold border"
                                                style={{ color: T.muted, borderColor: 'rgba(255,255,255,0.2)' }}>
                                                Expirée
                                            </span>
                                        )}
                                    </div>

                                    {/* Title */}
                                    <h1 className="font-extrabold text-white tracking-tight mb-5"
                                        style={{ fontSize: 'clamp(1.8rem, 5vw, 3rem)', lineHeight: 1.1 }}>
                                        {offre.titre}
                                    </h1>

                                    {/* Meta */}
                                    <div className="flex flex-wrap gap-4 text-[13px]" style={{ color: 'rgba(255,255,255,0.55)' }}>
                                        {[
                                            { icon: DeptIcon,  val: dept.label },
                                            { icon: MapPin,    val: `${offre.localisation}${offre.remote ? ' · Télétravail' : ''}` },
                                            { icon: Calendar,  val: `Date limite : ${fmtDate(offre.dateLimite)}` },
                                        ].map(({ icon: Icon, val }, i) => (
                                            <span key={i} className="flex items-center gap-1.5">
                                                <Icon className="w-3.5 h-3.5" /> {val}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Salary pill */}
                                <div className="flex-shrink-0">
                                    {!offre.salaire?.aNegocier && offre.salaire?.min ? (
                                        <div className="rounded-2xl p-5 text-white text-right"
                                            style={{ background: `linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))`, border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(16px)' }}>
                                            <p className="text-[22px] font-extrabold">
                                                {offre.salaire.min.toLocaleString()} – {offre.salaire.max?.toLocaleString()} Ar
                                            </p>
                                            <p className="text-[12px] opacity-60 mt-0.5">par mois</p>
                                            <span className="inline-flex items-center mt-2 px-2.5 py-1 rounded-md text-[11px] font-bold"
                                                style={{ backgroundColor: `${niveauColor}20`, color: niveauColor }}>
                                                Niveau {NIVEAU_MAP[offre.niveau] || offre.niveau}
                                            </span>
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl p-4 text-white text-right"
                                            style={{ border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(16px)', background: 'rgba(255,255,255,0.06)' }}>
                                            <p className="text-[14px] opacity-60">Salaire à négocier</p>
                                            <span className="inline-flex items-center mt-2 px-2.5 py-1 rounded-md text-[11px] font-bold"
                                                style={{ backgroundColor: `${niveauColor}22`, color: niveauColor }}>
                                                Niveau {NIVEAU_MAP[offre.niveau] || offre.niveau}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════════════════════
                    CONTENT
                ══════════════════════════════════════════════════════ */}
                <div className="px-4 py-10">
                    <div className="container mx-auto max-w-5xl">
                        <div className="grid lg:grid-cols-3 gap-8 items-start">

                            {/* ── Left ── */}
                            <div className="lg:col-span-2 space-y-5">
                                {/* Description */}
                                <SectionCard title="Description du poste" icon={FileText}>
                                    <p className="text-[14px] leading-[1.9] whitespace-pre-wrap" style={{ color: T.muted }}>{offre.description}</p>
                                </SectionCard>

                                {/* Missions */}
                                {offre.missions?.length > 0 && (
                                    <SectionCard title="Missions principales" icon={Target}>
                                        <div className="space-y-2">
                                            {offre.missions.map((m, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, x: -12 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: i * 0.05 }}
                                                    className="flex items-start gap-3 p-3 rounded-xl transition-colors"
                                                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = T.slate)}
                                                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                >
                                                    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                                                        style={{ backgroundColor: '#D1FAE5' }}>
                                                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                                    </div>
                                                    <span className="text-[13px] leading-relaxed" style={{ color: T.muted }}>{m}</span>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </SectionCard>
                                )}

                                {/* Compétences */}
                                {offre.competences?.length > 0 && (
                                    <SectionCard title="Compétences recherchées" icon={Zap}>
                                        <div className="flex flex-wrap gap-2">
                                            {offre.competences.map((s, i) => (
                                                <motion.span
                                                    key={i}
                                                    initial={{ opacity: 0, scale: 0.85 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ delay: i * 0.04 }}
                                                    className="px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-all hover:scale-105"
                                                    style={{ backgroundColor: '#FFF1F2', color: T.crimson }}
                                                >
                                                    {s}
                                                </motion.span>
                                            ))}
                                        </div>
                                    </SectionCard>
                                )}

                                {/* Profil */}
                                {offre.profilRecherche && (
                                    <SectionCard title="Profil recherché" icon={Users}>
                                        <p className="text-[14px] leading-relaxed" style={{ color: T.muted }}>{offre.profilRecherche}</p>
                                    </SectionCard>
                                )}

                                {/* Avantages */}
                                {offre.avantages?.length > 0 && (
                                    <SectionCard title="Avantages" icon={Award}>
                                        <div className="grid sm:grid-cols-2 gap-3">
                                            {offre.avantages.map((a, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ opacity: 0, y: 8 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ delay: i * 0.06 }}
                                                    className="flex items-center gap-3 p-3.5 rounded-xl"
                                                    style={{ backgroundColor: T.slate }}
                                                >
                                                    <ThumbsUp className="w-4 h-4 flex-shrink-0" style={{ color: T.crimson }} />
                                                    <span className="text-[13px] font-medium" style={{ color: T.ink }}>{a}</span>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </SectionCard>
                                )}

                                {/* Mobile CTA */}
                                <div className="lg:hidden">
                                    {!isExpired && (
                                        <button onClick={() => setIsDialogOpen(true)}
                                            className="w-full py-4 rounded-2xl text-[15px] font-bold text-white transition-all hover:opacity-90 active:scale-95 flex items-center justify-center gap-2"
                                            style={{ backgroundColor: T.crimson, boxShadow: `0 6px 24px ${T.crimson}33` }}>
                                            <Sparkles className="w-5 h-5" />
                                            Postuler maintenant
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* ── Sidebar ── */}
                            <div className="hidden lg:block lg:col-span-1">
                                <Sidebar offre={offre} isExpired={isExpired} onPostuler={() => setIsDialogOpen(true)} />
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <CandidatureDialog offre={offre} isOpen={isDialogOpen} onClose={() => setIsDialogOpen(false)} />
        </>
    )
}