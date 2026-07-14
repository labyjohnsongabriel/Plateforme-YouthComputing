// src/app/(admin)/admin/formations/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import {
    Plus, Edit, Trash2, Eye, Search, X, Loader2, RefreshCw,
    Calendar, Users, Clock, DollarSign, BookOpen, Globe,
    EyeOff, Star, Sparkles, Zap, ChevronLeft, ChevronRight,
    GraduationCap, BarChart3, Gift, Layers, AlertTriangle,
    CheckCircle, XCircle, Filter, TrendingUp, Award,
    MessageSquare, Mail, Phone, MapPin, Linkedin, Github
} from 'lucide-react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { formationsService } from '@/services/formations.service'
import type { Formation, FormationFilters } from '@/types/formation.types'
import { Badge } from '@/components/ui/badge'

// ─── CONSTANTES ───────────────────────────────────────────────────────────────
const CATEGORIES = [
    { value: 'programmation', label: 'Programmation', color: '#3B82F6', icon: '💻' },
    { value: 'data', label: 'Data Science', color: '#8B5CF6', icon: '📊' },
    { value: 'cybersecurite', label: 'Cybersécurité', color: '#EF4444', icon: '🔒' },
    { value: 'cloud', label: 'Cloud & DevOps', color: '#06B6D4', icon: '☁️' },
    { value: 'marketing', label: 'Marketing Digital', color: '#10B981', icon: '📈' },
    { value: 'design', label: 'Design', color: '#EC4899', icon: '🎨' },
    { value: 'ia', label: 'Intelligence Artificielle', color: '#F59E0B', icon: '🤖' },
    { value: 'mobile', label: 'Développement Mobile', color: '#34D399', icon: '📱' },
]

const LEVELS = [
    { value: 'debutant', label: 'Débutant', color: '#10B981', icon: '🌱' },
    { value: 'intermediaire', label: 'Intermédiaire', color: '#F59E0B', icon: '⚡' },
    { value: 'avance', label: 'Avancé', color: '#EF4444', icon: '🚀' },
    { value: 'expert', label: 'Expert', color: '#8B5CF6', icon: '🏆' },
]

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface ConfirmState {
    type: 'delete' | null
    formationId: string | null
    formationTitle: string
}

interface FormData {
    title: string
    description: string
    category: string
    level: string
    duration: string
    price: string
    isFree: boolean
    isPublished: boolean
    isFeatured: boolean
    imageUrl?: string
    objectives: string[]
    prerequisites: string[]
    whatYouWillLearn: string[]
}

const EMPTY_FORM: FormData = {
    title: '', description: '', category: '', level: '',
    duration: '', price: '', isFree: false, isPublished: false, isFeatured: false,
    objectives: [], prerequisites: [], whatYouWillLearn: [],
}

// ─── COMPOSANTS ───────────────────────────────────────────────────────────────

// Statistiques Card
function StatCard({ label, value, icon, color, trend, delay = 0 }: any) {
    return (
        <div className="relative overflow-hidden rounded-2xl bg-white border border-gray-100 p-5 shadow-sm hover:shadow-md transition-all group"
            style={{ animation: `fadeInUp 0.5s ease-out ${delay}s both` }}>
            <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 transition-opacity" style={{ background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)` }} />
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
                    <p className="mt-1.5 text-2xl font-black" style={{ color }}>{value.toLocaleString()}</p>
                    {trend && (
                        <div className="flex items-center gap-1 mt-1">
                            <TrendingUp className="w-3 h-3 text-emerald-500" />
                            <span className="text-xs text-emerald-600">{trend}</span>
                        </div>
                    )}
                </div>
                <div className="rounded-xl p-2.5 transition-transform group-hover:scale-110" style={{ backgroundColor: `${color}15` }}>
                    {icon}
                </div>
            </div>
            <div className="absolute bottom-0 left-0 h-0.5 w-1/3 rounded-full transition-all group-hover:w-full" style={{ backgroundColor: color }} />
        </div>
    )
}

// Modal Statistiques
function StatsModal({ isOpen, onClose, formation }: { isOpen: boolean; onClose: () => void; formation: Formation | null }) {
    if (!isOpen || !formation) return null

    const stats = [
        { label: 'Total étudiants', value: formation.stats?.students || 0, icon: Users, color: '#3B82F6' },
        { label: 'Taux de complétion', value: `${formation.stats?.completionRate || 0}%`, icon: CheckCircle, color: '#10B981' },
        { label: 'Note moyenne', value: `${formation.stats?.averageRating || 0}/5`, icon: Star, color: '#F59E0B' },
        { label: 'Certificats délivrés', value: formation.stats?.certificatesIssued || 0, icon: Award, color: '#8B5CF6' },
    ]

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden">
                <div className="h-1 w-full bg-gradient-to-r from-[#F13544] to-[#010B40]" />
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F13544]/10">
                            <BarChart3 className="h-5 w-5 text-[#F13544]" />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">Statistiques détaillées</h2>
                            <p className="text-xs text-gray-400">{formation.title}</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100">
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        {stats.map((stat, idx) => {
                            const Icon = stat.icon
                            return (
                                <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg" style={{ backgroundColor: `${stat.color}15` }}>
                                            <Icon className="w-5 h-5" style={{ color: stat.color }} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400">{stat.label}</p>
                                            <p className="text-xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                    <div className="border-t border-gray-100 pt-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Évolution des inscriptions</h3>
                        <div className="h-32 flex items-end gap-2">
                            {[65, 78, 89, 102, 145, 178, 198].map((value, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <div className="w-full bg-gradient-to-t from-[#F13544] to-[#010B40] rounded-lg transition-all hover:opacity-80"
                                        style={{ height: `${(value / 200) * 100}px` }} />
                                    <span className="text-[10px] text-gray-400">M{i + 1}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// Modal Liste des étudiants
function StudentsModal({ isOpen, onClose, formation }: { isOpen: boolean; onClose: () => void; formation: Formation | null }) {
    const [students, setStudents] = useState<any[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (isOpen && formation) {
            loadStudents()
        }
    }, [isOpen, formation])

    const loadStudents = async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await formationsService.getFormationStudents(formation!._id)
            // La réponse peut être un tableau ou avoir une propriété data
            const studentsData = Array.isArray(response) ? response : response?.data || []
            setStudents(studentsData)
            if (studentsData.length === 0) {
                setError('Aucun étudiant trouvé pour cette formation')
            }
        } catch (err) {
            console.error('Error loading students:', err)
            setError('Erreur lors du chargement des étudiants')
            // Données mock en fallback
            setStudents([
                { _id: '1', firstName: 'Jean', lastName: 'Rakoto', email: 'jean.rakoto@email.com', progress: 75, status: 'confirmed' },
                { _id: '2', firstName: 'Marie', lastName: 'Ranaivo', email: 'marie.ranaivo@email.com', progress: 45, status: 'confirmed' },
                { _id: '3', firstName: 'Tiana', lastName: 'Andrian', email: 'tiana.andrian@email.com', progress: 20, status: 'pending' },
            ])
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen || !formation) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-3xl max-h-[80vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col">
                <div className="h-1 w-full bg-gradient-to-r from-[#F13544] to-[#010B40]" />
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F13544]/10">
                            <Users className="h-5 w-5 text-[#F13544]" />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">Étudiants inscrits</h2>
                            <p className="text-xs text-gray-400">{formation.title} — {students.length} étudiants</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100">
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-[#F13544]" />
                        </div>
                    ) : students.length === 0 ? (
                        <div className="text-center py-12">
                            <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">Aucun étudiant inscrit pour le moment</p>
                            {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {students.map((student, idx) => (
                                <div key={student._id || idx} className="flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#010B40] to-[#F13544] flex items-center justify-center text-white font-bold">
                                            {student.firstName?.charAt(0)}{student.lastName?.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-800">{student.firstName} {student.lastName}</p>
                                            <p className="text-xs text-gray-400">{student.email}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge className="bg-emerald-50 text-emerald-700 border-0">
                                            {student.progress || 0}% complété
                                        </Badge>
                                        <Link href={`/admin/users/${student._id}`}>
                                            <button className="p-2 rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors">
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </Link>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

// Modal Suppression
function DeleteDialog({ confirm, onConfirm, onCancel, isLoading }: any) {
    if (confirm.type !== 'delete') return null
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onCancel} />
            <div className="relative w-full max-w-md">
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100">
                    <div className="h-1 w-full bg-red-500" />
                    <div className="p-6">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10">
                            <Trash2 className="h-6 w-6 text-red-500" />
                        </div>
                        <div className="text-center">
                            <h3 className="text-lg font-bold text-gray-900 mb-2">Supprimer la formation</h3>
                            <p className="text-sm text-gray-500 leading-relaxed">
                                Vous êtes sur le point de supprimer définitivement <span className="font-semibold text-gray-700">"{confirm.formationTitle}"</span>. Cette action est irréversible et supprimera toutes les données associées.
                            </p>
                        </div>
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={onCancel}
                                disabled={isLoading}
                                className="flex-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={onConfirm}
                                disabled={isLoading}
                                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-red-500 hover:bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-50"
                            >
                                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

// Modal Formulaire
function FormationModal({ isOpen, onClose, onSubmit, formData, setFormData, isEditing, isLoading }: any) {
    if (!isOpen) return null
    const set = (key: keyof FormData, value: any) => setFormData({ ...formData, [key]: value })

    const addObjective = () => set('objectives', [...formData.objectives, ''])
    const removeObjective = (idx: number) => set('objectives', formData.objectives.filter((_: any, i: number) => i !== idx))
    const updateObjective = (idx: number, value: string) => {
        const newObjectives = [...formData.objectives]
        newObjectives[idx] = value
        set('objectives', newObjectives)
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
            <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="relative overflow-hidden rounded-2xl bg-white shadow-2xl border border-gray-100 flex flex-col max-h-[90vh]">
                    <div className="h-1 w-full bg-gradient-to-r from-[#F13544] to-[#010B40] flex-shrink-0" />
                    <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F13544]/10">
                                <GraduationCap className="h-5 w-5 text-[#F13544]" />
                            </div>
                            <div>
                                <h2 className="font-bold text-gray-900">{isEditing ? 'Modifier la formation' : 'Nouvelle formation'}</h2>
                                <p className="text-xs text-gray-400">{isEditing ? 'Mettez à jour les informations' : 'Remplissez les informations ci-dessous'}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <form onSubmit={onSubmit} className="flex flex-col flex-1 overflow-hidden">
                        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                            {/* Titre */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Titre <span className="text-red-500">*</span>
                                </label>
                                <input
                                    value={formData.title}
                                    onChange={(e) => set('title', e.target.value)}
                                    required
                                    placeholder="Ex: Développement Web Full-Stack"
                                    className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) => set('description', e.target.value)}
                                    required
                                    placeholder="Description détaillée de la formation..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all resize-none"
                                />
                            </div>

                            {/* Catégorie + Niveau */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Catégorie <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => set('category', e.target.value)}
                                        required
                                        className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none"
                                    >
                                        <option value="">Sélectionner</option>
                                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.icon} {c.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Niveau <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        value={formData.level}
                                        onChange={(e) => set('level', e.target.value)}
                                        required
                                        className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 focus:border-[#F13544] focus:outline-none"
                                    >
                                        <option value="">Niveau</option>
                                        {LEVELS.map(l => <option key={l.value} value={l.value}>{l.icon} {l.label}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Durée + Prix */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">Durée</label>
                                    <input
                                        value={formData.duration}
                                        onChange={(e) => set('duration', e.target.value)}
                                        placeholder="Ex: 3 mois"
                                        className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                                    />
                                </div>
                                <div>
                                    <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        Prix (Ar)
                                    </label>
                                    <input 
                                        type="number"
                                        value={formData.price}
                                        onChange={(e) => set('price', e.target.value)}
                                        placeholder="150 000"
                                        disabled={formData.isFree}
                                        className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            {/* Objectifs */}
                            <div>
                                <label className="block mb-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider">Objectifs de la formation</label>
                                {formData.objectives.map((obj: string, idx: number) => (
                                    <div key={idx} className="flex gap-2 mb-2">
                                        <input
                                            value={obj}
                                            onChange={(e) => updateObjective(idx, e.target.value)}
                                            placeholder={`Objectif ${idx + 1}`}
                                            className="flex-1 h-10 rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10"
                                        />
                                        <button type="button" onClick={() => removeObjective(idx)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                <button type="button" onClick={addObjective} className="text-sm text-[#F13544] hover:underline mt-1">
                                    + Ajouter un objectif
                                </button>
                            </div>

                            {/* Toggles */}
                            <div className="rounded-xl border border-gray-100 bg-gray-50/50 divide-y divide-gray-100">
                                {[
                                    { key: 'isFree', label: 'Formation gratuite', sub: 'Aucun frais pour les participants', icon: <Gift className="h-4 w-4 text-emerald-500" />, color: 'emerald' },
                                    { key: 'isPublished', label: 'Publier', sub: 'Visible par tous les visiteurs', icon: <Globe className="h-4 w-4 text-blue-500" />, color: 'blue' },
                                    { key: 'isFeatured', label: 'Mettre à la une', sub: 'Affichée en priorité sur la page', icon: <Star className="h-4 w-4 text-yellow-500" />, color: 'yellow' },
                                ].map(({ key, label, sub, icon, color }) => {
                                    const checked = formData[key as keyof FormData] as boolean
                                    return (
                                        <div key={key} className="flex items-center justify-between px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-${color}-50`}>
                                                    {icon}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-700">{label}</p>
                                                    <p className="text-xs text-gray-400">{sub}</p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (key === 'isFree') {
                                                        setFormData({ ...formData, isFree: !checked, price: !checked ? '0' : formData.price })
                                                    } else {
                                                        set(key as keyof FormData, !checked)
                                                    }
                                                }}
                                                className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${checked ? 'bg-[#F13544]' : 'bg-gray-200'}`}
                                            >
                                                <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4 flex-shrink-0">
                            <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                                Annuler
                            </button>
                            <button type="submit" disabled={isLoading} className="flex items-center gap-2 rounded-xl bg-[#F13544] hover:bg-[#d42d3c] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#F13544]/25 transition-all disabled:opacity-50 active:scale-95">
                                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                                {isEditing ? 'Mettre à jour' : 'Créer la formation'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

// Badges
function StatusBadge({ isPublished }: { isPublished: boolean }) {
    if (isPublished) return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Publié
        </span>
    )
    return (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 border border-amber-200">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
            Brouillon
        </span>
    )
}

function CategoryBadge({ category }: { category: string }) {
    const cat = CATEGORIES.find(c => c.value === category)
    const color = cat?.color || '#6B7280'
    return (
        <span className="inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${color}18`, color, border: `1px solid ${color}30` }}>
            <span>{cat?.icon || '📚'}</span>
            {cat?.label || category}
        </span>
    )
}

function LevelBadge({ level }: { level: string }) {
    const lvl = LEVELS.find(l => l.value === level)
    const color = lvl?.color || '#6B7280'
    return (
        <span className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${color}18`, color, border: `1px solid ${color}30` }}>
            <span>{lvl?.icon || '📘'}</span>
            {lvl?.label || level}
        </span>
    )
}

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────
export default function AdminFormationsPage() {
    const { user } = useAuth()
    const [formations, setFormations] = useState<Formation[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isActionLoading, setIsActionLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [isFormOpen, setIsFormOpen] = useState(false)
    const [isStatsOpen, setIsStatsOpen] = useState(false)
    const [isStudentsOpen, setIsStudentsOpen] = useState(false)
    const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null)
    const [editingFormation, setEditingFormation] = useState<Formation | null>(null)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const [formData, setFormData] = useState<FormData>(EMPTY_FORM)
    const [confirmDelete, setConfirmDelete] = useState<ConfirmState>({
        type: null, formationId: null, formationTitle: '',
    })
    const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 })

    // ── Chargement ──────────────────────────────────────────────────────────
    const loadFormations = useCallback(async () => {
        setIsLoading(true)
        try {
            const filters: FormationFilters = { page: pagination.page, limit: pagination.limit }
            if (searchTerm) filters.search = searchTerm
            const response = await formationsService.getFormations(filters)
            setFormations(response.data)
            setPagination(response.pagination)
        } catch (error) {
            toast.error('Erreur lors du chargement des formations')
        } finally {
            setIsLoading(false)
        }
    }, [pagination.page, pagination.limit, searchTerm])

    useEffect(() => { loadFormations() }, [loadFormations])

    const handleRefresh = async () => {
        setIsRefreshing(true)
           await Promise.all([loadFormations(), loadStats()])
        setTimeout(() => setIsRefreshing(false), 800)
        toast.success('Liste actualisée')
    }

    // ── Formulaire ──────────────────────────────────────────────────────────
    const openCreate = () => {
        setEditingFormation(null)
        setFormData(EMPTY_FORM)
        setIsFormOpen(true)
    }

    const openEdit = (formation: Formation) => {
        setEditingFormation(formation)
        setFormData({
            title: formation.title,
            description: formation.description,
            category: formation.category,
            level: formation.level,
            duration: formation.duration,
            price: formation.price?.amount?.toString() || '0',
            isFree: formation.price?.isFree || false,
            isPublished: formation.isPublished,
            isFeatured: formation.isFeatured,
            objectives: formation.objectives || [],
            prerequisites: formation.prerequisites || [],
            whatYouWillLearn: formation.whatYouWillLearn || [],
        })
        setIsFormOpen(true)
    }

    const closeForm = () => {
        setIsFormOpen(false)
        setEditingFormation(null)
        setFormData(EMPTY_FORM)
    }

    const openStats = (formation: Formation) => {
        setSelectedFormation(formation)
        setIsStatsOpen(true)
    }

    const openStudents = (formation: Formation) => {
        setSelectedFormation(formation)
        setIsStudentsOpen(true)
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)
        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                category: formData.category,
                level: formData.level,
                duration: formData.duration,
                price: { amount: parseInt(formData.price) || 0, isFree: formData.isFree, currency: 'Ar' },
                isPublished: formData.isPublished,
                isFeatured: formData.isFeatured,
                objectives: formData.objectives.filter(o => o.trim()),
                prerequisites: formData.prerequisites.filter(p => p.trim()),
                whatYouWillLearn: formData.whatYouWillLearn.filter(w => w.trim()),
            }
            if (editingFormation) {
                await formationsService.updateFormation(editingFormation._id, payload)
                toast.success('Formation mise à jour')
            } else {
                await formationsService.createFormation(payload)
                toast.success('Formation créée avec succès')
            }
            closeForm()
            loadFormations()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Erreur lors de l\'enregistrement')
        } finally {
            setIsSubmitting(false)
        }
    }

    // ── Suppression ─────────────────────────────────────────────────────────
    const openDelete = (formation: Formation) => {
        setConfirmDelete({ type: 'delete', formationId: formation._id, formationTitle: formation.title })
    }

    const handleConfirmDelete = async () => {
        if (!confirmDelete.formationId) return
        setIsActionLoading(true)
        try {
            await formationsService.deleteFormation(confirmDelete.formationId)
            toast.success('Formation supprimée')
            setConfirmDelete({ type: null, formationId: null, formationTitle: '' })
            loadFormations()
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Erreur lors de la suppression')
        } finally {
            setIsActionLoading(false)
        }
    }

    // ── Permissions ──────────────────────────────────────────────────────────
    const canEdit = ['admin', 'super_admin', 'editor'].includes(user?.role || '')
    const canDelete = ['admin', 'super_admin'].includes(user?.role || '')

    // ── Stats ────────────────────────────────────────────────────────────────
    const publishedCount = formations.filter(f => f.isPublished).length
    const freeCount = formations.filter(f => f.price?.isFree).length
    const totalStudents = formations.reduce((sum, f) => sum + (f.stats?.students || 0), 0)
    const featuredCount = formations.filter(f => f.isFeatured).length

    return (
        <>
            <DeleteDialog
                confirm={confirmDelete}
                onConfirm={handleConfirmDelete}
                onCancel={() => setConfirmDelete({ type: null, formationId: null, formationTitle: '' })}
                isLoading={isActionLoading}
            />

            <FormationModal
                isOpen={isFormOpen}
                onClose={closeForm}
                onSubmit={handleSubmit}
                formData={formData}
                setFormData={setFormData}
                isEditing={!!editingFormation}
                isLoading={isSubmitting}
            />

            <StatsModal
                isOpen={isStatsOpen}
                onClose={() => setIsStatsOpen(false)}
                formation={selectedFormation}
            />

            <StudentsModal
                isOpen={isStudentsOpen}
                onClose={() => setIsStudentsOpen(false)}
                formation={selectedFormation}
            />

            <div className="min-h-screen bg-[#F7F8FC] p-6 space-y-6">

                {/* ── HEADER ── */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <div className="h-8 w-1 rounded-full bg-[#F13544]" />
                            <h1 className="text-2xl font-black text-[#010B40] tracking-tight">
                                Gestion des Formations
                            </h1>
                        </div>
                        <p className="ml-3 text-sm text-gray-400">
                            {pagination.total} formation{pagination.total !== 1 ? 's' : ''} au total
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 h-10 rounded-xl border border-gray-200 bg-white px-4 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50 shadow-sm"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Actualiser
                        </button>
                        {canEdit && (
                            <button
                                onClick={openCreate}
                                className="group flex items-center gap-2 rounded-xl bg-[#F13544] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#F13544]/30 hover:bg-[#d42d3c] transition-all active:scale-95"
                            >
                                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90 duration-200" />
                                Nouvelle formation
                            </button>
                        )}
                    </div>
                </div>

                {/* ── STATS CARDS ── */}
                <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                    <StatCard label="Total" value={pagination.total} icon={<GraduationCap className="h-5 w-5" />} color="#010B40" delay={0} />
                    <StatCard label="Publiées" value={publishedCount} icon={<Globe className="h-5 w-5" />} color="#10B981" trend="+12%" delay={0.1} />
                    <StatCard label="Gratuites" value={freeCount} icon={<Gift className="h-5 w-5" />} color="#8B5CF6" delay={0.2} />
                    <StatCard label="À la une" value={featuredCount} icon={<Star className="h-5 w-5" />} color="#F59E0B" trend="+5%" delay={0.3} />
                    <StatCard label="Étudiants" value={totalStudents} icon={<Users className="h-5 w-5" />} color="#F13544" delay={0.4} />
                </div>

                {/* ── RECHERCHE ── */}
                <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-4">
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-[220px]">
                            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Rechercher une formation par titre, description..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="h-10 w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 text-sm text-gray-800 placeholder-gray-400 focus:border-[#F13544] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F13544]/10 transition-all"
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="flex items-center gap-2 h-10 rounded-xl border border-gray-200 px-4 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
                        >
                            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                            Actualiser
                        </button>
                    </div>
                </div>

                {/* ── TABLEAU ── */}
                <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <div className="relative h-12 w-12">
                                <div className="absolute inset-0 rounded-full border-2 border-[#F13544]/20" />
                                <div className="absolute inset-0 rounded-full border-2 border-t-[#F13544] animate-spin" />
                            </div>
                            <p className="text-sm text-gray-400">Chargement des formations...</p>
                        </div>
                    ) : formations.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100">
                                <GraduationCap className="h-8 w-8 text-gray-300" />
                            </div>
                            <div className="text-center">
                                <p className="font-semibold text-gray-700">Aucune formation trouvée</p>
                                <p className="text-sm text-gray-400 mt-1">
                                    {searchTerm ? 'Essayez de modifier votre recherche' : 'Commencez par créer votre première formation'}
                                </p>
                            </div>
                            {canEdit && (
                                <button
                                    onClick={openCreate}
                                    className="flex items-center gap-2 rounded-xl bg-[#F13544]/10 px-4 py-2 text-sm font-semibold text-[#F13544] hover:bg-[#F13544]/15 transition-colors"
                                >
                                    <Plus className="h-4 w-4" />
                                    Créer une formation
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-100 bg-gray-50/70">
                                        <th className="px-5 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Formation</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Catégorie</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Niveau</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Durée</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Étudiants</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Prix</th>
                                        <th className="px-4 py-3.5 text-left text-xs font-bold uppercase tracking-wider text-gray-400">Statut</th>
                                        <th className="px-4 py-3.5 text-center text-xs font-bold uppercase tracking-wider text-gray-400">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50">
                                    {formations.map((f) => (
                                        <tr key={f._id} className="group hover:bg-blue-50/30 transition-colors duration-150">
                                            {/* Titre */}
                                            <td className="px-5 py-4 w-[28%]">
                                                <div className="flex items-start gap-2">
                                                    {f.isFeatured && (
                                                        <div className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-yellow-100">
                                                            <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="font-semibold text-[#010B40] text-sm leading-tight line-clamp-2">{f.title}</p>
                                                        {f.isFeatured && (
                                                            <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold text-yellow-600">
                                                                <Zap className="h-2.5 w-2.5" />
                                                                À la une
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                            {/* Catégorie */}
                                            <td className="px-4 py-4">
                                                <CategoryBadge category={f.category} />
                                            </td>
                                            {/* Niveau */}
                                            <td className="px-4 py-4">
                                                <LevelBadge level={f.level} />
                                            </td>
                                            {/* Durée */}
                                            <td className="px-4 py-4">
                                                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                                    <Clock className="h-3.5 w-3.5 text-gray-400" />
                                                    {f.duration || '—'}
                                                </div>
                                            </td>
                                            {/* Étudiants */}
                                            <td className="px-4 py-4 text-center">
                                                <button
                                                    onClick={() => openStudents(f)}
                                                    className="flex items-center justify-center gap-1.5 hover:text-[#F13544] transition-colors mx-auto"
                                                >
                                                    <Users className="h-3.5 w-3.5 text-gray-400 group-hover:text-[#F13544]" />
                                                    <span className="text-sm font-semibold text-gray-700">{f.stats?.students || 0}</span>
                                                </button>
                                            </td>
                                            {/* Prix */}
                                            <td className="px-4 py-4">
                                                {f.price?.isFree ? (
                                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                                        <Gift className="h-3 w-3" />
                                                        Gratuit
                                                    </span>
                                                ) : (
                                                    <div className="flex items-center gap-1 text-sm font-semibold text-gray-700">
                                                        <DollarSign className="h-3.5 w-3.5 text-gray-400" />
                                                        {(f.price?.amount || 0).toLocaleString()} Ar
                                                    </div>
                                                )}
                                            </td>
                                            {/* Statut */}
                                            <td className="px-4 py-4">
                                                <StatusBadge isPublished={f.isPublished} />
                                            </td>
                                            {/* Actions */}
                                            <td className="px-4 py-4">
                                                <div className="flex items-center justify-center gap-0.5">
                                                    <Link href={`/formations/${f.slug}`} target="_blank">
                                                        <button className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-all" title="Voir sur le site">
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                    </Link>

                                                    <button
                                                        onClick={() => openStats(f)}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-purple-50 hover:text-purple-600 transition-all"
                                                        title="Statistiques"
                                                    >
                                                        <BarChart3 className="h-4 w-4" />
                                                    </button>

                                                    <button
                                                        onClick={() => openStudents(f)}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-green-50 hover:text-green-600 transition-all"
                                                        title="Liste des étudiants"
                                                    >
                                                        <Users className="h-4 w-4" />
                                                    </button>

                                                    {canEdit && (
                                                        <button
                                                            onClick={() => openEdit(f)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                                                            title="Modifier"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </button>
                                                    )}

                                                    {canDelete && (
                                                        <button
                                                            onClick={() => openDelete(f)}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-300 hover:bg-red-50 hover:text-red-500 transition-all"
                                                            title="Supprimer"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* ── PAGINATION ── */}
                {pagination.pages > 1 && !isLoading && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-sm text-gray-400">
                            Affichage <span className="font-semibold text-gray-700">
                                {(pagination.page - 1) * pagination.limit + 1}–{Math.min(pagination.page * pagination.limit, pagination.total)}
                            </span> sur <span className="font-semibold text-gray-700">{pagination.total}</span> formations
                        </p>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                                disabled={pagination.page <= 1}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft className="h-4 w-4" />
                            </button>

                            {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                                let p: number
                                if (pagination.pages <= 5) p = i + 1
                                else if (pagination.page <= 3) p = i + 1
                                else if (pagination.page >= pagination.pages - 2) p = pagination.pages - 4 + i
                                else p = pagination.page - 2 + i
                                const isActive = pagination.page === p
                                return (
                                    <button
                                        key={p}
                                        onClick={() => setPagination(prev => ({ ...prev, page: p }))}
                                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold transition-all ${isActive
                                            ? 'bg-[#F13544] text-white shadow-lg shadow-[#F13544]/30'
                                            : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
                                            }`}
                                    >
                                        {p}
                                    </button>
                                )
                            })}

                            <button
                                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                                disabled={pagination.page >= pagination.pages}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </>
    )
}