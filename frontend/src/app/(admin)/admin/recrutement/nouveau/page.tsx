// src/app/(admin)/admin/recrutement/nouveau/page.tsx
'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Loader2, Plus, X, Save, 
    Send, Eye, EyeOff, Calendar, MapPin,
    Building2, Briefcase, Users, Sparkles,
    CheckCircle, AlertCircle, Info,
    FileText, ListChecks, Award, Star,
    Clock, Zap, Shield, Gift, Target,
    GraduationCap, BookOpen, Code, Globe,ArrowRight 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { recrutementService } from '@/services/recrutement.service';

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
};

const GRADIENT_PRIMARY = `linear-gradient(135deg, ${COLORS.navy} 0%, ${COLORS.crimson} 100%)`;

// ─── OPTIONS ──────────────────────────────────────────────────────────────────
const TYPE_OPTIONS = [
    { value: 'cdi', label: 'CDI', icon: Shield, color: 'emerald' },
    { value: 'cdd', label: 'CDD', icon: Shield, color: 'blue' },
    { value: 'stage', label: 'Stage', icon: GraduationCap, color: 'amber' },
    { value: 'alternance', label: 'Alternance', icon: BookOpen, color: 'purple' },
    { value: 'freelance', label: 'Freelance', icon: Briefcase, color: 'cyan' },
    { value: 'volontariat', label: 'Volontariat', icon: Users, color: 'rose' },
];

const CONTRAT_OPTIONS = [
    { value: 'plein_temps', label: 'Plein temps', icon: Clock },
    { value: 'mi_temps', label: 'Mi-temps', icon: Clock },
    { value: 'flexible', label: 'Flexible', icon: Zap },
];

const DEPARTEMENT_OPTIONS = [
    { value: 'technique', label: 'Technique', icon: Code, color: '#3B82F6' },
    { value: 'pedagogie', label: 'Pédagogie', icon: BookOpen, color: '#8B5CF6' },
    { value: 'communication', label: 'Communication', icon: Globe, color: '#10B981' },
    { value: 'administration', label: 'Administration', icon: Shield, color: '#F59E0B' },
    { value: 'commercial', label: 'Commercial', icon: Target, color: '#EC4899' },
    { value: 'direction', label: 'Direction', icon: Building2, color: '#06B6D4' },
];

const NIVEAU_OPTIONS = [
    { value: 'debutant', label: 'Débutant', color: 'emerald' },
    { value: 'junior', label: 'Junior', color: 'blue' },
    { value: 'confirmé', label: 'Confirmé', color: 'amber' },
    { value: 'senior', label: 'Senior', color: 'purple' },
    { value: 'expert', label: 'Expert', color: 'red' },
];

const SALAIRE_DEVISE_OPTIONS = [
    { value: 'Ar', label: 'Ariary (Ar)' },
    { value: 'EUR', label: 'Euro (€)' },
    { value: 'USD', label: 'Dollar ($)' },
];

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// SectionHeader
const SectionHeader = ({ icon: Icon, title, description }: any) => (
    <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-lg bg-[#F13544]/10 flex-shrink-0">
            <Icon className="w-5 h-5 text-[#F13544]" />
        </div>
        <div>
            <h3 className="font-semibold text-[#010B40]">{title}</h3>
            {description && <p className="text-sm text-gray-500">{description}</p>}
        </div>
    </div>
);

// TagInput
const TagInput = ({ 
    value, 
    onChange, 
    items, 
    onAdd, 
    onRemove, 
    placeholder,
    badgeColor = 'blue'
}: any) => {
    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            onAdd();
        }
    };

    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-100 text-blue-700 border-blue-200',
        green: 'bg-green-100 text-green-700 border-green-200',
        amber: 'bg-amber-100 text-amber-700 border-amber-200',
        purple: 'bg-purple-100 text-purple-700 border-purple-200',
        rose: 'bg-rose-100 text-rose-700 border-rose-200',
        gray: 'bg-gray-100 text-gray-700 border-gray-200',
    };

    return (
        <div className="space-y-2">
            <div className="flex gap-2">
                <Input
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                    onKeyPress={handleKeyPress}
                    className="flex-1 rounded-lg"
                />
                <Button type="button" variant="outline" onClick={onAdd} className="rounded-lg">
                    <Plus className="w-4 h-4" />
                </Button>
            </div>
            {items.length > 0 && (
                <div className="flex flex-wrap gap-2">
                    {items.map((item: string, index: number) => (
                        <Badge 
                            key={index} 
                            className={`${colorClasses[badgeColor]} border font-normal px-3 py-1 rounded-full flex items-center gap-1`}
                        >
                            {item}
                            <button 
                                type="button" 
                                onClick={() => onRemove(index)} 
                                className="hover:text-red-500 transition-colors ml-1"
                            >
                                <X className="w-3 h-3" />
                            </button>
                        </Badge>
                    ))}
                </div>
            )}
        </div>
    );
};

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function NewOffrePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('general');
    const [formData, setFormData] = useState({
        titre: '',
        description: '',
        type: '',
        contrat: 'plein_temps',
        localisation: '',
        remote: false,
        departement: '',
        competences: [] as string[],
        experience: { min: 0, max: 5 },
        niveau: '',
        salaire: { min: '', max: '', devise: 'Ar', aNegocier: true },
        avantages: [] as string[],
        missions: [] as string[],
        profilRecherche: '',
        dateLimite: '',
        isPublished: false,
        isUrgent: false,
        isFeatured: false,
    });
    const [newCompetence, setNewCompetence] = useState('');
    const [newAvantage, setNewAvantage] = useState('');
    const [newMission, setNewMission] = useState('');

    // ─── HANDLERS ─────────────────────────────────────────────────────────────
    const handleSubmit = async (e: React.FormEvent, publish = false) => {
        e.preventDefault();

        // Validation
        const requiredFields = [
            { field: formData.titre, name: 'Titre' },
            { field: formData.description, name: 'Description' },
            { field: formData.type, name: 'Type de contrat' },
            { field: formData.localisation, name: 'Localisation' },
            { field: formData.departement, name: 'Département' },
            { field: formData.dateLimite, name: 'Date limite' },
        ];

        const missingFields = requiredFields.filter(f => !f.field);
        if (missingFields.length > 0) {
            toast({
                title: 'Erreur',
                description: `Veuillez remplir les champs obligatoires : ${missingFields.map(f => f.name).join(', ')}`,
                variant: 'destructive'
            });
            return;
        }

        if (formData.competences.length === 0) {
            toast({
                title: 'Erreur',
                description: 'Veuillez ajouter au moins une compétence requise',
                variant: 'destructive'
            });
            return;
        }

        setLoading(true);
        try {
            const payload = {
                ...formData,
                isPublished: publish || formData.isPublished,
                salaire: {
                    min: formData.salaire.aNegocier ? null : parseInt(formData.salaire.min) || null,
                    max: formData.salaire.aNegocier ? null : parseInt(formData.salaire.max) || null,
                    devise: formData.salaire.devise,
                    aNegocier: formData.salaire.aNegocier,
                },
                dateLimite: new Date(formData.dateLimite).toISOString(),
            };

            await recrutementService.createOffre(payload);
            
            toast({
                title: 'Succès',
                description: publish ? 'Offre créée et publiée avec succès' : 'Offre créée avec succès',
                variant: 'success'
            });
            
            router.push('/admin/recrutement');
        } catch (error: any) {
            console.error('Error creating offre:', error);
            toast({
                title: 'Erreur',
                description: error.response?.data?.message || 'Une erreur est survenue lors de la création',
                variant: 'destructive'
            });
        } finally {
            setLoading(false);
        }
    };

    const addCompetence = () => {
        if (newCompetence.trim() && !formData.competences.includes(newCompetence.trim())) {
            setFormData({ ...formData, competences: [...formData.competences, newCompetence.trim()] });
            setNewCompetence('');
        }
    };

    const removeCompetence = (index: number) => {
        setFormData({ ...formData, competences: formData.competences.filter((_, i) => i !== index) });
    };

    const addAvantage = () => {
        if (newAvantage.trim() && !formData.avantages.includes(newAvantage.trim())) {
            setFormData({ ...formData, avantages: [...formData.avantages, newAvantage.trim()] });
            setNewAvantage('');
        }
    };

    const removeAvantage = (index: number) => {
        setFormData({ ...formData, avantages: formData.avantages.filter((_, i) => i !== index) });
    };

    const addMission = () => {
        if (newMission.trim() && !formData.missions.includes(newMission.trim())) {
            setFormData({ ...formData, missions: [...formData.missions, newMission.trim()] });
            setNewMission('');
        }
    };

    const removeMission = (index: number) => {
        setFormData({ ...formData, missions: formData.missions.filter((_, i) => i !== index) });
    };

    const getTypeIcon = (type: string) => {
        const option = TYPE_OPTIONS.find(o => o.value === type);
        return option?.icon || Briefcase;
    };

    const getTypeColor = (type: string) => {
        const colors: Record<string, string> = {
            cdi: 'border-emerald-500 bg-emerald-50 text-emerald-700',
            cdd: 'border-blue-500 bg-blue-50 text-blue-700',
            stage: 'border-amber-500 bg-amber-50 text-amber-700',
            alternance: 'border-purple-500 bg-purple-50 text-purple-700',
            freelance: 'border-cyan-500 bg-cyan-50 text-cyan-700',
            volontariat: 'border-rose-500 bg-rose-50 text-rose-700',
        };
        return colors[type] || 'border-gray-500 bg-gray-50 text-gray-700';
    };

    const getCompletionScore = () => {
        let score = 0;
        if (formData.titre) score += 10;
        if (formData.description) score += 15;
        if (formData.type) score += 10;
        if (formData.localisation) score += 10;
        if (formData.departement) score += 10;
        if (formData.competences.length > 0) score += 15;
        if (formData.missions.length > 0) score += 10;
        if (formData.dateLimite) score += 10;
        if (formData.profilRecherche) score += 10;
        if (formData.salaire.aNegocier || (formData.salaire.min && formData.salaire.max)) score += 10;
        return score;
    };

    const completionScore = getCompletionScore();

    // ─── RENDER ──────────────────────────────────────────────────────────────
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen"
        >
            {/* ─── HEADER ───────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl p-6 text-white"
                style={{ background: GRADIENT_PRIMARY }}
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="absolute inset-0 bg-[radial-gradient(at_30%_20%,rgba(255,255,255,0.1)_0px,transparent_60%)]" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-4">
                    <Link href="/admin/recrutement">
                        <Button variant="ghost" size="icon" className="text-white hover:bg-white/20 rounded-xl">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-white/80" />
                            <span className="text-sm font-medium text-white/80">Administration · Recrutement</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-bold">Nouvelle offre d'emploi</h1>
                        <p className="text-white/70 text-sm mt-1">Créez une nouvelle opportunité pour rejoindre l'équipe</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl">
                            <span className="text-sm font-medium">
                                Complétude : {completionScore}%
                            </span>
                            <Progress value={completionScore} className="h-1.5 mt-1 bg-white/20" />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* ─── FORMULAIRE ───────────────────────────────────────────────── */}
            <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-0">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                        <div className="border-b border-gray-100 px-6 pt-4">
                            <TabsList className="bg-transparent p-0 gap-1">
                                <TabsTrigger 
                                    value="general" 
                                    className="data-[state=active]:bg-[#F13544] data-[state=active]:text-white rounded-lg transition-all"
                                >
                                    <FileText className="w-4 h-4 mr-2" />
                                    Général
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="details" 
                                    className="data-[state=active]:bg-[#F13544] data-[state=active]:text-white rounded-lg transition-all"
                                >
                                    <ListChecks className="w-4 h-4 mr-2" />
                                    Détails
                                </TabsTrigger>
                                <TabsTrigger 
                                    value="publication" 
                                    className="data-[state=active]:bg-[#F13544] data-[state=active]:text-white rounded-lg transition-all"
                                >
                                    <Send className="w-4 h-4 mr-2" />
                                    Publication
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        <form onSubmit={(e) => handleSubmit(e, false)} className="p-6">
                            <TabsContent value="general" className="space-y-6 mt-0">
                                {/* ─── Section: Informations générales ──── */}
                                <SectionHeader 
                                    icon={Info} 
                                    title="Informations générales" 
                                    description="Les informations essentielles du poste" 
                                />

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-medium">
                                            Titre du poste <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            value={formData.titre}
                                            onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                                            placeholder="Ex: Développeur Full Stack"
                                            className="rounded-lg"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-medium">
                                            Type de contrat <span className="text-red-500">*</span>
                                        </Label>
                                        <Select 
                                            value={formData.type} 
                                            onValueChange={(v) => setFormData({ ...formData, type: v })} 
                                            required
                                        >
                                            <SelectTrigger className="rounded-lg">
                                                <SelectValue placeholder="Sélectionner un type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {TYPE_OPTIONS.map((opt) => {
                                                    const Icon = opt.icon;
                                                    return (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            <div className="flex items-center gap-2">
                                                                <Icon className="w-4 h-4" />
                                                                {opt.label}
                                                            </div>
                                                        </SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-medium">
                                            Département <span className="text-red-500">*</span>
                                        </Label>
                                        <Select 
                                            value={formData.departement} 
                                            onValueChange={(v) => setFormData({ ...formData, departement: v })} 
                                            required
                                        >
                                            <SelectTrigger className="rounded-lg">
                                                <SelectValue placeholder="Sélectionner un département" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {DEPARTEMENT_OPTIONS.map((opt) => {
                                                    const Icon = opt.icon;
                                                    return (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            <div className="flex items-center gap-2">
                                                                <Icon className="w-4 h-4" style={{ color: opt.color }} />
                                                                {opt.label}
                                                            </div>
                                                        </SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-medium">
                                            Niveau d'expérience
                                        </Label>
                                        <Select 
                                            value={formData.niveau} 
                                            onValueChange={(v) => setFormData({ ...formData, niveau: v })}
                                        >
                                            <SelectTrigger className="rounded-lg">
                                                <SelectValue placeholder="Sélectionner un niveau" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {NIVEAU_OPTIONS.map((opt) => (
                                                    <SelectItem key={opt.value} value={opt.value}>
                                                        {opt.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label className="font-medium">
                                            Localisation <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            value={formData.localisation}
                                            onChange={(e) => setFormData({ ...formData, localisation: e.target.value })}
                                            placeholder="Antananarivo, France, Remote..."
                                            className="rounded-lg"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="font-medium">Temps de travail</Label>
                                        <Select 
                                            value={formData.contrat} 
                                            onValueChange={(v) => setFormData({ ...formData, contrat: v })}
                                        >
                                            <SelectTrigger className="rounded-lg">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {CONTRAT_OPTIONS.map((opt) => {
                                                    const Icon = opt.icon;
                                                    return (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            <div className="flex items-center gap-2">
                                                                <Icon className="w-4 h-4" />
                                                                {opt.label}
                                                            </div>
                                                        </SelectItem>
                                                    );
                                                })}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                                    <Switch
                                        checked={formData.remote}
                                        onCheckedChange={(c) => setFormData({ ...formData, remote: c })}
                                        id="remote"
                                    />
                                    <Label htmlFor="remote" className="font-medium cursor-pointer">
                                        Télétravail possible
                                    </Label>
                                    <TooltipProvider>
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <Info className="w-4 h-4 text-gray-400 cursor-help" />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>Permet aux candidats de postuler à distance</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    </TooltipProvider>
                                </div>

                                <div className="space-y-2">
                                    <Label className="font-medium">
                                        Description du poste <span className="text-red-500">*</span>
                                    </Label>
                                    <Textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={6}
                                        placeholder="Décrivez en détail les responsabilités, l'équipe, les projets..."
                                        className="rounded-lg resize-none"
                                        required
                                    />
                                    <p className="text-xs text-gray-400">
                                        {formData.description.length} caractères
                                    </p>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={() => router.back()}
                                        className="rounded-lg"
                                    >
                                        Annuler
                                    </Button>
                                    <Button 
                                        type="button"
                                        onClick={() => setActiveTab('details')}
                                        className="bg-[#F13544] text-white hover:bg-[#F13544]/90 rounded-lg"
                                    >
                                        Suivant
                                        <ArrowRight className="w-4 h-4 ml-2" />
                                    </Button>
                                </div>
                            </TabsContent>

                            <TabsContent value="details" className="space-y-6 mt-0">
                                {/* ─── Section: Missions ────────────────── */}
                                <SectionHeader 
                                    icon={Target} 
                                    title="Missions principales" 
                                    description="Les missions clés du poste" 
                                />
                                <TagInput
                                    value={newMission}
                                    onChange={setNewMission}
                                    items={formData.missions}
                                    onAdd={addMission}
                                    onRemove={removeMission}
                                    placeholder="Ex: Développer des fonctionnalités innovantes"
                                    badgeColor="purple"
                                />

                                {/* ─── Section: Compétences ────────────── */}
                                <SectionHeader 
                                    icon={Award} 
                                    title="Compétences requises" 
                                    description="Les compétences techniques et humaines nécessaires" 
                                />
                                <TagInput
                                    value={newCompetence}
                                    onChange={setNewCompetence}
                                    items={formData.competences}
                                    onAdd={addCompetence}
                                    onRemove={removeCompetence}
                                    placeholder="Ex: React, Node.js, Leadership"
                                    badgeColor="green"
                                />

                                {/* ─── Section: Avantages ───────────────── */}
                                <SectionHeader 
                                    icon={Gift} 
                                    title="Avantages" 
                                    description="Ce que vous offrez en plus" 
                                />
                                <TagInput
                                    value={newAvantage}
                                    onChange={setNewAvantage}
                                    items={formData.avantages}
                                    onAdd={addAvantage}
                                    onRemove={removeAvantage}
                                    placeholder="Ex: Mutuelle, Tickets restaurant, Formation"
                                    badgeColor="amber"
                                />

                                {/* ─── Section: Expérience ─────────────── */}
                                <SectionHeader 
                                    icon={Calendar} 
                                    title="Expérience requise" 
                                    description="Années d'expérience souhaitées" 
                                />
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label>Expérience minimale (années)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="20"
                                            value={formData.experience.min}
                                            onChange={(e) => setFormData({ 
                                                ...formData, 
                                                experience: { ...formData.experience, min: parseInt(e.target.value) || 0 } 
                                            })}
                                            className="rounded-lg"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Expérience maximale (années)</Label>
                                        <Input
                                            type="number"
                                            min="0"
                                            max="30"
                                            value={formData.experience.max}
                                            onChange={(e) => setFormData({ 
                                                ...formData, 
                                                experience: { ...formData.experience, max: parseInt(e.target.value) || 0 } 
                                            })}
                                            className="rounded-lg"
                                        />
                                    </div>
                                </div>

                                {/* ─── Section: Salaire ────────────────── */}
                                <SectionHeader 
                                    icon={Briefcase} 
                                    title="Rémunération" 
                                    description="Fourchette de salaire proposée" 
                                />
                                <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                                    <Switch
                                        checked={formData.salaire.aNegocier}
                                        onCheckedChange={(c) => setFormData({ 
                                            ...formData, 
                                            salaire: { ...formData.salaire, aNegocier: c } 
                                        })}
                                        id="negocier"
                                    />
                                    <Label htmlFor="negocier" className="font-medium cursor-pointer">
                                        Salaire à négocier
                                    </Label>
                                </div>
                                {!formData.salaire.aNegocier && (
                                    <div className="grid gap-4 md:grid-cols-3">
                                        <div className="space-y-2">
                                            <Label>Minimum (Ar)</Label>
                                            <Input
                                                type="number"
                                                placeholder="Min"
                                                value={formData.salaire.min}
                                                onChange={(e) => setFormData({ 
                                                    ...formData, 
                                                    salaire: { ...formData.salaire, min: e.target.value } 
                                                })}
                                                className="rounded-lg"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Maximum (Ar)</Label>
                                            <Input
                                                type="number"
                                                placeholder="Max"
                                                value={formData.salaire.max}
                                                onChange={(e) => setFormData({ 
                                                    ...formData, 
                                                    salaire: { ...formData.salaire, max: e.target.value } 
                                                })}
                                                className="rounded-lg"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Devise</Label>
                                            <Select 
                                                value={formData.salaire.devise} 
                                                onValueChange={(v) => setFormData({ 
                                                    ...formData, 
                                                    salaire: { ...formData.salaire, devise: v } 
                                                })}
                                            >
                                                <SelectTrigger className="rounded-lg">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {SALAIRE_DEVISE_OPTIONS.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                )}

                                {/* ─── Section: Profil recherché ───────── */}
                                <SectionHeader 
                                    icon={Users} 
                                    title="Profil recherché" 
                                    description="Le profil idéal du candidat" 
                                />
                                <Textarea
                                    value={formData.profilRecherche}
                                    onChange={(e) => setFormData({ ...formData, profilRecherche: e.target.value })}
                                    rows={4}
                                    placeholder="Diplômes, soft skills, qualités personnelles..."
                                    className="rounded-lg resize-none"
                                />

                                {/* ─── Section: Date limite ────────────── */}
                                <div className="space-y-2">
                                    <Label className="font-medium">
                                        Date limite de candidature <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        type="date"
                                        value={formData.dateLimite}
                                        onChange={(e) => setFormData({ ...formData, dateLimite: e.target.value })}
                                        className="rounded-lg max-w-xs"
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                    />
                                </div>

                                <div className="flex justify-between gap-3 pt-4 border-t border-gray-100">
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={() => setActiveTab('general')}
                                        className="rounded-lg"
                                    >
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Retour
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={() => router.back()}
                                            className="rounded-lg"
                                        >
                                            Annuler
                                        </Button>
                                        <Button 
                                            type="button"
                                            onClick={() => setActiveTab('publication')}
                                            className="bg-[#F13544] text-white hover:bg-[#F13544]/90 rounded-lg"
                                        >
                                            Suivant
                                            <ArrowRight className="w-4 h-4 ml-2" />
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="publication" className="space-y-6 mt-0">
                                {/* ─── Section: Options de publication ─── */}
                                <SectionHeader 
                                    icon={Send} 
                                    title="Publication" 
                                    description="Configurez la publication de votre offre" 
                                />

                                <div className="space-y-4 p-6 bg-gray-50 rounded-xl border border-gray-100">
                                    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-green-100">
                                                <Eye className="w-5 h-5 text-green-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#010B40]">Publier immédiatement</p>
                                                <p className="text-sm text-gray-500">L'offre sera visible sur le site</p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isPublished}
                                            onCheckedChange={(c) => setFormData({ ...formData, isPublished: c })}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-red-100">
                                                <AlertCircle className="w-5 h-5 text-red-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#010B40]">Marquer comme urgent</p>
                                                <p className="text-sm text-gray-500">Sera mis en avant dans les recherches</p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isUrgent}
                                            onCheckedChange={(c) => setFormData({ ...formData, isUrgent: c })}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-amber-100">
                                                <Star className="w-5 h-5 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="font-medium text-[#010B40]">Mettre à la une</p>
                                                <p className="text-sm text-gray-500">Sera affiché en première page</p>
                                            </div>
                                        </div>
                                        <Switch
                                            checked={formData.isFeatured}
                                            onCheckedChange={(c) => setFormData({ ...formData, isFeatured: c })}
                                        />
                                    </div>
                                </div>

                                {/* ─── Récapitulatif ────────────────────── */}
                                <div className="p-6 bg-[#010B40]/5 rounded-xl border border-[#010B40]/10">
                                    <h4 className="font-semibold text-[#010B40] mb-3 flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5 text-[#F13544]" />
                                        Récapitulatif de l'offre
                                    </h4>
                                    <div className="grid gap-3 md:grid-cols-2 text-sm">
                                        <div>
                                            <span className="text-gray-500">Titre :</span>
                                            <p className="font-medium text-[#010B40]">{formData.titre || 'Non défini'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Type :</span>
                                            <p className="font-medium text-[#010B40]">
                                                {TYPE_OPTIONS.find(o => o.value === formData.type)?.label || 'Non défini'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Département :</span>
                                            <p className="font-medium text-[#010B40]">
                                                {DEPARTEMENT_OPTIONS.find(o => o.value === formData.departement)?.label || 'Non défini'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Localisation :</span>
                                            <p className="font-medium text-[#010B40]">{formData.localisation || 'Non défini'}</p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Compétences :</span>
                                            <p className="font-medium text-[#010B40]">
                                                {formData.competences.length > 0 
                                                    ? `${formData.competences.length} compétence(s)` 
                                                    : 'Aucune'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-gray-500">Statut :</span>
                                            <p className="font-medium">
                                                {formData.isPublished ? (
                                                    <span className="text-emerald-600 flex items-center gap-1">
                                                        <CheckCircle className="w-4 h-4" />
                                                        Publiée
                                                    </span>
                                                ) : (
                                                    <span className="text-gray-500 flex items-center gap-1">
                                                        <EyeOff className="w-4 h-4" />
                                                        Brouillon
                                                    </span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between gap-3 pt-4 border-t border-gray-100">
                                    <Button 
                                        type="button" 
                                        variant="outline" 
                                        onClick={() => setActiveTab('details')}
                                        className="rounded-lg"
                                    >
                                        <ArrowLeft className="w-4 h-4 mr-2" />
                                        Retour
                                    </Button>
                                    <div className="flex gap-3">
                                        <Button 
                                            type="button" 
                                            variant="outline" 
                                            onClick={() => router.back()}
                                            className="rounded-lg"
                                        >
                                            Annuler
                                        </Button>
                                        <Button 
                                            type="submit"
                                            className="bg-gray-600 text-white hover:bg-gray-700 rounded-lg"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Save className="w-4 h-4 mr-2" />
                                            )}
                                            Enregistrer
                                        </Button>
                                        <Button 
                                            type="button"
                                            onClick={(e) => handleSubmit(e, true)}
                                            className="bg-[#F13544] text-white hover:bg-[#F13544]/90 rounded-lg"
                                            disabled={loading}
                                        >
                                            {loading ? (
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            ) : (
                                                <Send className="w-4 h-4 mr-2" />
                                            )}
                                            Publier
                                        </Button>
                                    </div>
                                </div>
                            </TabsContent>
                        </form>
                    </Tabs>
                </CardContent>
            </Card>
        </motion.div>
    );
}