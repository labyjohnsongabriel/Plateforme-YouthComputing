// src/app/(public)/membres/[id]/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    ArrowLeft, Loader2, Mail, Phone, MapPin, Calendar,
    Users, Award, Star, Crown, Shield, BookOpen, Code,
    Globe, Linkedin, Github, Twitter, Building2, Briefcase,
    User, CheckCircle, XCircle, Sparkles, Quote,
    Mail as MailIcon, Clock, Target, Heart, Zap
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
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

const GRADIENT_PRIMARY = `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`

// ─── CONFIGURATIONS ──────────────────────────────────────────────────────────
const DEPARTMENTS = [
    { value: 'direction', label: 'Direction', icon: Building2, color: '#06B6D4', bg: 'bg-cyan-500' },
    { value: 'pedagogie', label: 'Pédagogie', icon: BookOpen, color: '#8B5CF6', bg: 'bg-purple-500' },
    { value: 'communication', label: 'Communication', icon: Globe, color: '#10B981', bg: 'bg-emerald-500' },
    { value: 'technique', label: 'Technique', icon: Code, color: '#3B82F6', bg: 'bg-blue-500' },
    { value: 'administration', label: 'Administration', icon: Shield, color: '#F59E0B', bg: 'bg-amber-500' },
    { value: 'partenariat', label: 'Partenariat', icon: Hand, color: '#EC4899', bg: 'bg-pink-500' },
]

const ROLES = [
    { value: 'president', label: 'Président' },
    { value: 'vice_president', label: 'Vice-Président' },
    { value: 'secretaire', label: 'Secrétaire Général' },
    { value: 'tresorier', label: 'Trésorier' },
    { value: 'responsable_pedagogie', label: 'Responsable Pédagogie' },
    { value: 'responsable_communication', label: 'Responsable Communication' },
    { value: 'responsable_technique', label: 'Responsable Technique' },
    { value: 'membre', label: 'Membre' },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getDepartmentLabel = (value: string) => {
    const dept = DEPARTMENTS.find(d => d.value === value)
    return dept?.label || value
}

const getDepartmentColor = (value: string) => {
    const dept = DEPARTMENTS.find(d => d.value === value)
    return dept?.color || '#6B7280'
}

const getDepartmentBg = (value: string) => {
    const dept = DEPARTMENTS.find(d => d.value === value)
    return dept?.bg || 'bg-gray-500'
}

const getRoleLabel = (value: string) => {
    return ROLES.find(r => r.value === value)?.label || value
}

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// InfoCard
function InfoCard({ icon: Icon, label, value, color }: any) {
    if (!value) return null
    return (
        <div className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
            <div className="p-2 rounded-lg" style={{ background: `${color || COLORS.crimson}15` }}>
                <Icon className="w-4 h-4" style={{ color: color || COLORS.crimson }} />
            </div>
            <div>
                <p className="text-xs text-gray-400">{label}</p>
                <p className="text-sm font-medium text-gray-700">{value}</p>
            </div>
        </div>
    )
}

// StatBadge
function StatBadge({ icon: Icon, label, value, color }: any) {
    if (!value && value !== 0) return null
    return (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-white border border-gray-100">
            <Icon className="w-4 h-4" style={{ color: color || COLORS.crimson }} />
            <span className="text-xs font-medium text-gray-600">{label}</span>
            <span className="text-xs font-bold" style={{ color: COLORS.navy }}>{value}</span>
        </div>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function MemberProfilePage() {
    const params = useParams()
    const router = useRouter()
    const { toast } = useToast()
    const id = params.id as string

    const [member, setMember] = useState<TeamMember | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // ─── LOAD MEMBER ──────────────────────────────────────────────────────
    const loadMember = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const data = await teamMembersService.getTeamMemberById(id)
            setMember(data)
        } catch (error) {
            console.error('Error loading member:', error)
            setError('Membre non trouvé')
            toast({
                title: 'Erreur',
                description: 'Impossible de charger le profil du membre',
                variant: 'destructive'
            })
        } finally {
            setLoading(false)
        }
    }, [id, toast])

    useEffect(() => {
        if (id) {
            loadMember()
        }
    }, [id, loadMember])

    // ─── RENDER ────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-[#F13544] mx-auto mb-4" />
                    <p className="text-gray-500">Chargement du profil...</p>
                </div>
            </div>
        )
    }

    if (error || !member) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center max-w-md mx-auto p-8">
                    <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
                        <User className="w-12 h-12 text-red-500" />
                    </div>
                    <h1 className="text-2xl font-bold text-[#010B40] mb-2">Membre non trouvé</h1>
                    <p className="text-gray-500 mb-6">Le membre que vous recherchez n'existe pas ou a été supprimé.</p>
                    <Link href="/membres">
                        <Button className="bg-[#F13544] hover:bg-[#F13544]/90 text-white rounded-xl">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Retour à l'équipe
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    const isActive = member.isActive ?? true
    const departmentColor = getDepartmentColor(member.department)
    const departmentBg = getDepartmentBg(member.department)

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="min-h-screen bg-gradient-to-b from-white to-gray-50/30"
        >
            {/* ─── HEADER ───────────────────────────────────────────────────── */}
            <div className="relative overflow-hidden pt-8 pb-24" style={{ background: GRADIENT_PRIMARY }}>
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.05)_0px,transparent_60%)]" />

                <div className="relative z-10 max-w-6xl mx-auto px-4">
                    <div className="flex items-center justify-between">
                        <Link href="/membres">
                            <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10 rounded-xl">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Retour à l'équipe
                            </Button>
                        </Link>
                        <div className="flex gap-2">
                            {isActive ? (
                                <Badge className="bg-emerald-500/90 text-white border-0 flex items-center gap-1.5 px-3 py-1.5">
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    Membre actif
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="text-white/60 border-white/20 flex items-center gap-1.5 px-3 py-1.5">
                                    <XCircle className="w-3.5 h-3.5" />
                                    Membre inactif
                                </Badge>
                            )}
                            {member.isFounder && (
                                <Badge className="bg-amber-500/90 text-white border-0 flex items-center gap-1.5 px-3 py-1.5">
                                    <Crown className="w-3.5 h-3.5" />
                                    Fondateur
                                </Badge>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* ─── PROFIL ───────────────────────────────────────────────────── */}
            <div className="max-w-6xl mx-auto px-4 -mt-16 relative z-20">
                <div className="grid gap-6 md:grid-cols-3">
                    {/* ─── CARTE DE PROFIL ────────────────────────────────── */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="md:col-span-1"
                    >
                        <Card className="border-0 shadow-xl rounded-2xl overflow-hidden">
                            <CardContent className="p-6 text-center">
                                {/* ✅ UTILISER UserAvatar */}
                                <div className="relative inline-block">
                                    <UserAvatar 
                                        user={member}
                                        size="2xl"
                                        showStatus={isActive}
                                        status={isActive ? 'online' : 'offline'}
                                        className="mx-auto border-4 border-white shadow-xl"
                                    />
                                </div>

                                {/* Nom */}
                                <h1 className="mt-4 text-2xl font-bold" style={{ color: COLORS.navy }}>
                                    {member.firstName} {member.lastName}
                                </h1>

                                {/* Poste */}
                                <p className="text-lg font-medium" style={{ color: COLORS.crimson }}>
                                    {member.position}
                                </p>

                                {/* Département */}
                                <Badge 
                                    className={`${departmentBg} text-white border-0 px-3 py-1.5 mt-2`}
                                >
                                    {getDepartmentLabel(member.department)}
                                </Badge>

                                {/* Rôle */}
                                {member.role && (
                                    <p className="text-sm text-gray-500 mt-2">
                                        {getRoleLabel(member.role)}
                                    </p>
                                )}

                                {/* Spécialité */}
                                {member.specialty && (
                                    <div className="mt-3 p-3 bg-gray-50 rounded-xl">
                                        <p className="text-xs text-gray-400">Spécialité</p>
                                        <p className="text-sm font-medium text-gray-700">{member.specialty}</p>
                                    </div>
                                )}

                                {/* Statistiques */}
                                <div className="mt-4 flex justify-center gap-3 flex-wrap">
                                    <StatBadge icon={Calendar} label="Membre depuis" value="2021" />
                                    <StatBadge icon={Award} label="Projets" value="12" />
                                    <StatBadge icon={Users} label="Équipes" value="3" />
                                </div>

                                {/* Contacts */}
                                <Separator className="my-4" />
                                <div className="space-y-2 text-left">
                                    {member.email && (
                                        <InfoCard 
                                            icon={MailIcon} 
                                            label="Email" 
                                            value={member.email}
                                            color="#3B82F6"
                                        />
                                    )}
                                    {member.phone && (
                                        <InfoCard 
                                            icon={Phone} 
                                            label="Téléphone" 
                                            value={member.phone}
                                            color="#10B981"
                                        />
                                    )}
                                </div>

                                {/* Réseaux sociaux */}
                                {(member.socialLinks?.linkedin || member.socialLinks?.github || member.socialLinks?.twitter) && (
                                    <>
                                        <Separator className="my-4" />
                                        <div className="flex justify-center gap-2">
                                            {member.socialLinks?.linkedin && (
                                                <a 
                                                    href={member.socialLinks.linkedin} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="p-2 rounded-lg bg-[#0A66C2]/10 hover:bg-[#0A66C2]/20 transition-colors"
                                                >
                                                    <Linkedin className="w-5 h-5 text-[#0A66C2]" />
                                                </a>
                                            )}
                                            {member.socialLinks?.github && (
                                                <a 
                                                    href={member.socialLinks.github} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
                                                >
                                                    <Github className="w-5 h-5 text-gray-700" />
                                                </a>
                                            )}
                                            {member.socialLinks?.twitter && (
                                                <a 
                                                    href={member.socialLinks.twitter} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="p-2 rounded-lg bg-[#1DA1F2]/10 hover:bg-[#1DA1F2]/20 transition-colors"
                                                >
                                                    <Twitter className="w-5 h-5 text-[#1DA1F2]" />
                                                </a>
                                            )}
                                        </div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* ─── BIOGRAPHIE ET DÉTAILS ────────────────────────── */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="md:col-span-2 space-y-6"
                    >
                        {/* Biographie */}
                        <Card className="border-0 shadow-xl rounded-2xl overflow-hidden">
                            <CardContent className="p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="p-2 rounded-lg bg-[#F13544]/10">
                                        <Quote className="w-5 h-5 text-[#F13544]" />
                                    </div>
                                    <h2 className="text-xl font-bold" style={{ color: COLORS.navy }}>
                                        Biographie
                                    </h2>
                                </div>
                                <p className="text-gray-600 leading-relaxed">
                                    {member.bio || 'Aucune biographie disponible pour le moment.'}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Compétences et contributions */}
                        <div className="grid gap-6 md:grid-cols-2">
                            <Card className="border-0 shadow-xl rounded-2xl overflow-hidden">
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 rounded-lg bg-purple-100">
                                            <Target className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <h3 className="font-bold" style={{ color: COLORS.navy }}>
                                            Compétences
                                        </h3>
                                    </div>
                                    <div className="space-y-3">
                                        {['Leadership', 'Communication', 'Gestion de projet', 'Innovation'].map((skill, i) => (
                                            <div key={i}>
                                                <div className="flex justify-between text-sm">
                                                    <span className="text-gray-600">{skill}</span>
                                                    <span className="font-medium" style={{ color: COLORS.crimson }}>
                                                        {[95, 85, 75, 90][i]}%
                                                    </span>
                                                </div>
                                                <Progress value={[95, 85, 75, 90][i]} className="h-2 bg-gray-100" />
                                            </div>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="border-0 shadow-xl rounded-2xl overflow-hidden">
                                <CardContent className="p-6">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="p-2 rounded-lg bg-amber-100">
                                            <Heart className="w-5 h-5 text-amber-600" />
                                        </div>
                                        <h3 className="font-bold" style={{ color: COLORS.navy }}>
                                            Contributions
                                        </h3>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-emerald-100">
                                                <Zap className="w-4 h-4 text-emerald-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Projets réalisés</p>
                                                <p className="text-2xl font-bold" style={{ color: COLORS.navy }}>12</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-blue-100">
                                                <Users className="w-4 h-4 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Équipes encadrées</p>
                                                <p className="text-2xl font-bold" style={{ color: COLORS.navy }}>3</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-purple-100">
                                                <Award className="w-4 h-4 text-purple-600" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-700">Certifications</p>
                                                <p className="text-2xl font-bold" style={{ color: COLORS.navy }}>5</p>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Action buttons */}
                        <div className="flex flex-wrap gap-3">
                            {member.email && (
                                <a href={`mailto:${member.email}`}>
                                    <Button className="bg-[#F13544] hover:bg-[#F13544]/90 text-white rounded-xl">
                                        <Mail className="w-4 h-4 mr-2" />
                                        Contacter par email
                                    </Button>
                                </a>
                            )}
                            <Link href="/membres">
                                <Button variant="outline" className="rounded-xl">
                                    Voir toute l'équipe
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ─── FOOTER ───────────────────────────────────────────────────── */}
            <div className="max-w-6xl mx-auto px-4 py-12 mt-12">
                <Separator />
                <p className="text-center text-sm text-gray-400 mt-6">
                    Membre de l'équipe Youth Computing · {new Date().getFullYear()}
                </p>
            </div>
        </motion.div>
    )
}