// src/app/(admin)/admin/sessions/nouvelle/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
    ArrowLeft, Loader2, Calendar, Clock, Users,
    MapPin, Building2, Globe, Video, AlertCircle,
    CheckCircle, ChevronRight, Sparkles, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { sessionsService } from '@/services/sessions.service';
import { formationsService } from '@/services/formations.service';
import type { Formation } from '@/types/formation.types';

// Configuration des types de lieu
const locationTypes = [
    { value: 'physique', label: '🏢 Physique', icon: Building2, description: 'En présentiel dans nos locaux', color: 'from-blue-500 to-indigo-500' },
    { value: 'en_ligne', label: '💻 En ligne', icon: Globe, description: 'À distance via visioconférence', color: 'from-green-500 to-emerald-500' },
    { value: 'hybride', label: '🔄 Hybride', icon: Video, description: 'Mixte : présentiel et distance', color: 'from-purple-500 to-pink-500' },
];

export default function NewSessionPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formations, setFormations] = useState<Formation[]>([]);
    const [loadingFormations, setLoadingFormations] = useState(true);
    const [selectedFormation, setSelectedFormation] = useState<Formation | null>(null);
    const [touched, setTouched] = useState<Record<string, boolean>>({});
    const [formData, setFormData] = useState({
        formation: '',
        title: '',
        description: '',
        startDate: '',
        endDate: '',
        maxParticipants: '',
        location: {
            type: 'physique',
            address: '',
            city: '',
            onlineLink: '',
            platform: '',
        },
        notes: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        const loadFormations = async () => {
            try {
                const response = await formationsService.getFormations({ limit: 100 });
                setFormations(response.data);
            } catch (error) {
                console.error('Error loading formations:', error);
                toast({ title: 'Erreur', description: 'Impossible de charger les formations', variant: 'destructive' });
            } finally {
                setLoadingFormations(false);
            }
        };
        loadFormations();
    }, [toast]);

    useEffect(() => {
        if (formData.formation) {
            const formation = formations.find(f => f._id === formData.formation);
            setSelectedFormation(formation || null);
        } else {
            setSelectedFormation(null);
        }
    }, [formData.formation, formations]);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.formation) newErrors.formation = 'La formation est requise';
        if (!formData.title) newErrors.title = 'Le titre de la session est requis';
        if (!formData.startDate) newErrors.startDate = 'La date de début est requise';
        if (!formData.endDate) newErrors.endDate = 'La date de fin est requise';
        if (!formData.maxParticipants) newErrors.maxParticipants = 'Le nombre de participants est requis';

        if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
            newErrors.endDate = 'La date de fin doit être postérieure à la date de début';
        }

        if (formData.maxParticipants && (parseInt(formData.maxParticipants) < 1 || parseInt(formData.maxParticipants) > 500)) {
            newErrors.maxParticipants = 'Le nombre de participants doit être entre 1 et 500';
        }

        if (formData.location.type === 'physique' && !formData.location.city) {
            newErrors.city = 'La ville est requise pour une session physique';
        }

        if (formData.location.type === 'en_ligne' && !formData.location.onlineLink) {
            newErrors.onlineLink = 'Le lien de connexion est requis pour une session en ligne';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleBlur = (field: string) => {
        setTouched(prev => ({ ...prev, [field]: true }));
        validateForm();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Marquer tous les champs comme touchés
        const allFields = ['formation', 'title', 'startDate', 'endDate', 'maxParticipants'];
        const touchedFields = allFields.reduce((acc, field) => ({ ...acc, [field]: true }), {});
        setTouched(touchedFields);

        if (!validateForm()) {
            toast({ title: 'Erreur', description: 'Veuillez corriger les erreurs dans le formulaire', variant: 'destructive' });
            return;
        }

        setLoading(true);
        try {
            await sessionsService.createSession({
                formation: formData.formation,
                title: formData.title.trim(),
                description: formData.description?.trim() || undefined,
                startDate: formData.startDate,
                endDate: formData.endDate,
                maxParticipants: parseInt(formData.maxParticipants),
                location: {
                    type: formData.location.type,
                    address: formData.location.address?.trim() || undefined,
                    city: formData.location.city?.trim() || undefined,
                    onlineLink: formData.location.onlineLink?.trim() || undefined,
                    platform: formData.location.platform?.trim() || undefined,
                },
                notes: formData.notes?.trim() || undefined,
            });
            toast({
                title: 'Succès',
                description: 'Session créée avec succès',
                variant: 'success'
            });
            router.push('/admin/sessions');
            router.refresh();
        } catch (error: any) {
            console.error('Error creating session:', error);
            if (error.response?.data?.errors) {
                const validationErrors: Record<string, string> = {};
                error.response.data.errors.forEach((err: any) => {
                    validationErrors[err.field] = err.message;
                });
                setErrors(validationErrors);
                toast({ title: 'Erreur', description: 'Veuillez corriger les erreurs', variant: 'destructive' });
            } else {
                toast({ title: 'Erreur', description: error.response?.data?.message || 'Une erreur est survenue', variant: 'destructive' });
            }
        } finally {
            setLoading(false);
        }
    };

    if (loadingFormations) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-[#F13544]" />
                <p className="text-gray-500">Chargement des formations...</p>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6 bg-gradient-to-b from-white to-gray-50/30 min-h-screen">
            {/* Header avec effet glassmorphism */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#010B40] to-[#F13544] p-6 text-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
                <div className="relative z-10">
                    <Link
                        href="/admin/sessions"
                        className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors mb-4 group"
                    >
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        Retour aux sessions
                    </Link>
                    <div className="flex items-center gap-3 mb-2">
                        <Sparkles className="w-6 h-6 text-[#F13544]" />
                        <span className="text-sm font-medium text-white/80">Administration</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold">Nouvelle session</h1>
                    <p className="text-white/70 mt-2">Créez une nouvelle session de formation</p>
                </div>
            </div>

            {/* Formulaire */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Card className="border-0 shadow-xl overflow-hidden">
                    {/* Card Header */}
                    <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[#F13544]/10 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-[#F13544]" />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-bold text-[#010B40]">
                                    Informations de la session
                                </CardTitle>
                                <p className="text-sm text-gray-500 mt-0.5">
                                    Remplissez tous les champs obligatoires pour créer une nouvelle session
                                </p>
                            </div>
                        </div>
                    </div>

                    <CardContent className="p-6">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Section Formation */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                                    <Star className="w-4 h-4 text-[#F13544]" />
                                    <h3 className="font-semibold text-[#010B40]">Formation</h3>
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="formation" className="text-gray-700">
                                            Formation *
                                            {touched.formation && errors.formation && (
                                                <span className="text-red-500 ml-1">{errors.formation}</span>
                                            )}
                                        </Label>
                                        <Select
                                            value={formData.formation}
                                            onValueChange={(value) => setFormData({ ...formData, formation: value })}
                                            onOpenChange={() => handleBlur('formation')}
                                        >
                                            <SelectTrigger className={`mt-1.5 ${errors.formation && touched.formation ? 'border-red-500 ring-red-500' : ''}`}>
                                                <SelectValue placeholder="Sélectionner une formation" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {formations.map((formation) => (
                                                    <SelectItem key={formation._id} value={formation._id}>
                                                        <div className="flex items-center gap-2">
                                                            <span>{formation.title}</span>
                                                            <Badge variant="outline" className="text-xs">
                                                                {formation.category}
                                                            </Badge>
                                                        </div>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {selectedFormation && (
                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <Badge variant="secondary" className="text-xs">
                                                    {selectedFormation.duration}
                                                </Badge>
                                                <Badge variant="secondary" className="text-xs">
                                                    {selectedFormation.level}
                                                </Badge>
                                                <Badge variant="secondary" className="text-xs">
                                                    {selectedFormation.price?.isFree ? 'Gratuit' : `${selectedFormation.price?.amount} Ar`}
                                                </Badge>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <Label htmlFor="title" className="text-gray-700">
                                            Titre de la session *
                                            {touched.title && errors.title && (
                                                <span className="text-red-500 ml-1">{errors.title}</span>
                                            )}
                                        </Label>
                                        <Input
                                            id="title"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            onBlur={() => handleBlur('title')}
                                            placeholder="Ex: Session intensive JavaScript - Octobre 2024"
                                            className={`mt-1.5 ${errors.title && touched.title ? 'border-red-500' : ''}`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="description">Description (optionnel)</Label>
                                    <Textarea
                                        id="description"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        placeholder="Description détaillée de la session..."
                                        rows={3}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>

                            {/* Section Planning */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                                    <Clock className="w-4 h-4 text-[#F13544]" />
                                    <h3 className="font-semibold text-[#010B40]">Planning</h3>
                                </div>

                                <div className="grid gap-6 md:grid-cols-2">
                                    <div>
                                        <Label htmlFor="startDate" className="text-gray-700">
                                            Date de début *
                                            {touched.startDate && errors.startDate && (
                                                <span className="text-red-500 ml-1">{errors.startDate}</span>
                                            )}
                                        </Label>
                                        <Input
                                            id="startDate"
                                            type="date"
                                            value={formData.startDate}
                                            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                            onBlur={() => handleBlur('startDate')}
                                            className={`mt-1.5 ${errors.startDate && touched.startDate ? 'border-red-500' : ''}`}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="endDate" className="text-gray-700">
                                            Date de fin *
                                            {touched.endDate && errors.endDate && (
                                                <span className="text-red-500 ml-1">{errors.endDate}</span>
                                            )}
                                        </Label>
                                        <Input
                                            id="endDate"
                                            type="date"
                                            value={formData.endDate}
                                            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                            onBlur={() => handleBlur('endDate')}
                                            className={`mt-1.5 ${errors.endDate && touched.endDate ? 'border-red-500' : ''}`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="maxParticipants" className="text-gray-700">
                                        Nombre maximum de participants *
                                        {touched.maxParticipants && errors.maxParticipants && (
                                            <span className="text-red-500 ml-1">{errors.maxParticipants}</span>
                                        )}
                                    </Label>
                                    <div className="relative mt-1.5">
                                        <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <Input
                                            id="maxParticipants"
                                            type="number"
                                            min="1"
                                            max="500"
                                            value={formData.maxParticipants}
                                            onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                                            onBlur={() => handleBlur('maxParticipants')}
                                            className={`pl-10 ${errors.maxParticipants && touched.maxParticipants ? 'border-red-500' : ''}`}
                                            placeholder="50"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Section Lieu */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                                    <MapPin className="w-4 h-4 text-[#F13544]" />
                                    <h3 className="font-semibold text-[#010B40]">Lieu de la session</h3>
                                </div>

                                <div className="grid gap-4 md:grid-cols-3">
                                    {locationTypes.map((type) => {
                                        const Icon = type.icon;
                                        const isSelected = formData.location.type === type.value;
                                        return (
                                            <button
                                                key={type.value}
                                                type="button"
                                                onClick={() => setFormData({
                                                    ...formData,
                                                    location: { ...formData.location, type: type.value as any }
                                                })}
                                                className={`p-4 rounded-xl border-2 transition-all text-left ${isSelected
                                                        ? 'border-[#F13544] bg-[#F13544]/5 shadow-md'
                                                        : 'border-gray-200 hover:border-[#F13544]/50 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${type.color} flex items-center justify-center mb-3`}>
                                                    <Icon className="w-5 h-5 text-white" />
                                                </div>
                                                <p className={`font-semibold ${isSelected ? 'text-[#010B40]' : 'text-gray-600'}`}>
                                                    {type.label}
                                                </p>
                                                <p className="text-xs text-gray-400 mt-1">{type.description}</p>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Détails du lieu */}
                                {formData.location.type === 'physique' && (
                                    <div className="mt-4 p-4 bg-blue-50/30 rounded-xl border border-blue-100">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="address">Adresse</Label>
                                                <Input
                                                    id="address"
                                                    value={formData.location.address}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        location: { ...formData.location, address: e.target.value }
                                                    })}
                                                    placeholder="Numéro et rue"
                                                    className="mt-1.5"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="city" className="text-gray-700">
                                                    Ville
                                                    {touched.city && errors.city && (
                                                        <span className="text-red-500 ml-1">{errors.city}</span>
                                                    )}
                                                </Label>
                                                <Input
                                                    id="city"
                                                    value={formData.location.city}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        location: { ...formData.location, city: e.target.value }
                                                    })}
                                                    onBlur={() => handleBlur('city')}
                                                    placeholder="Antananarivo"
                                                    className={`mt-1.5 ${errors.city && touched.city ? 'border-red-500' : ''}`}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {formData.location.type === 'en_ligne' && (
                                    <div className="mt-4 p-4 bg-green-50/30 rounded-xl border border-green-100">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="onlineLink" className="text-gray-700">
                                                    Lien de connexion
                                                    {touched.onlineLink && errors.onlineLink && (
                                                        <span className="text-red-500 ml-1">{errors.onlineLink}</span>
                                                    )}
                                                </Label>
                                                <div className="relative mt-1.5">
                                                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <Input
                                                        id="onlineLink"
                                                        type="url"
                                                        value={formData.location.onlineLink}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            location: { ...formData.location, onlineLink: e.target.value }
                                                        })}
                                                        onBlur={() => handleBlur('onlineLink')}
                                                        placeholder="https://meet.google.com/..."
                                                        className={`pl-10 ${errors.onlineLink && touched.onlineLink ? 'border-red-500' : ''}`}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <Label htmlFor="platform">Plateforme</Label>
                                                <Input
                                                    id="platform"
                                                    value={formData.location.platform}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        location: { ...formData.location, platform: e.target.value }
                                                    })}
                                                    placeholder="Zoom, Google Meet, Teams..."
                                                    className="mt-1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {formData.location.type === 'hybride' && (
                                    <div className="mt-4 p-4 bg-purple-50/30 rounded-xl border border-purple-100 space-y-4">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="address">Adresse</Label>
                                                <Input
                                                    id="address"
                                                    value={formData.location.address}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        location: { ...formData.location, address: e.target.value }
                                                    })}
                                                    placeholder="Numéro et rue"
                                                    className="mt-1.5"
                                                />
                                            </div>
                                            <div>
                                                <Label htmlFor="city">Ville</Label>
                                                <Input
                                                    id="city"
                                                    value={formData.location.city}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        location: { ...formData.location, city: e.target.value }
                                                    })}
                                                    placeholder="Antananarivo"
                                                    className="mt-1.5"
                                                />
                                            </div>
                                        </div>
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="onlineLink">Lien de connexion</Label>
                                                <div className="relative mt-1.5">
                                                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <Input
                                                        id="onlineLink"
                                                        type="url"
                                                        value={formData.location.onlineLink}
                                                        onChange={(e) => setFormData({
                                                            ...formData,
                                                            location: { ...formData.location, onlineLink: e.target.value }
                                                        })}
                                                        placeholder="https://meet.google.com/..."
                                                        className="pl-10"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <Label htmlFor="platform">Plateforme</Label>
                                                <Input
                                                    id="platform"
                                                    value={formData.location.platform}
                                                    onChange={(e) => setFormData({
                                                        ...formData,
                                                        location: { ...formData.location, platform: e.target.value }
                                                    })}
                                                    placeholder="Zoom, Google Meet, Teams..."
                                                    className="mt-1.5"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Section Notes */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                                    <AlertCircle className="w-4 h-4 text-[#F13544]" />
                                    <h3 className="font-semibold text-[#010B40]">Notes internes</h3>
                                </div>

                                <div>
                                    <Label htmlFor="notes">Notes (optionnel)</Label>
                                    <Textarea
                                        id="notes"
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        placeholder="Informations supplémentaires pour les administrateurs..."
                                        rows={3}
                                        className="mt-1.5"
                                    />
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-4 pt-4 border-t border-gray-100">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => router.back()}
                                    className="flex-1"
                                >
                                    Annuler
                                </Button>
                                <Button
                                    type="submit"
                                    className="flex-1 bg-[#F13544] text-white hover:bg-[#F13544]/80 transition-all duration-300 group"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Création en cours...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                                            Créer la session
                                            <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    );
}