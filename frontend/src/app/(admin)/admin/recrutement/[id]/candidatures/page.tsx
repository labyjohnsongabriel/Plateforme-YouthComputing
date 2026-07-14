// src/app/(admin)/admin/recrutement/[id]/candidatures/page.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowLeft, Users, Mail, Phone, FileText,
    Download, Eye, Loader2, Search, RefreshCw,
    CheckCircle, XCircle, Clock, Trash2,
    Calendar, MessageSquare, Send, Filter,
    Star, Award, TrendingUp, BarChart3,
    CalendarDays, Video, MapPin, Building2,
    UserCheck, UserX, AlertCircle, Sparkles,
    Linkedin, Github, Globe, Plus, Edit,
    BookOpen, Target, Briefcase, GraduationCap,
    ChevronDown, Printer, Share2, ExternalLink,
    Bell, Zap, StarOff
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { recrutementService } from '@/services/recrutement.service';
import type { Candidature, CandidatureStats, Entretien } from '@/types/recrutement.types';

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

// ─── STATUS CONFIG ──────────────────────────────────────────────────────────
const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any; gradient: string; order: number }> = {
    en_attente: {
        label: 'En attente',
        color: 'text-amber-700',
        bg: 'bg-amber-50 border-amber-200',
        icon: Clock,
        gradient: 'from-amber-500 to-orange-500',
        order: 0
    },
    a_contacter: {
        label: 'À contacter',
        color: 'text-blue-500',
        bg: 'bg-blue-50 border-blue-200',
        icon: Phone,
        gradient: 'from-blue-500 to-indigo-500',
        order: 1
    },
    entretien_planifie: {
        label: 'Entretien planifié',
        color: 'text-indigo-700',
        bg: 'bg-indigo-50 border-indigo-200',
        icon: Calendar,
        gradient: 'from-indigo-500 to-purple-500',
        order: 2
    },
    entretien_realise: {
        label: 'Entretien réalisé',
        color: 'text-purple-700',
        bg: 'bg-purple-50 border-purple-200',
        icon: CheckCircle,
        gradient: 'from-purple-500 to-pink-500',
        order: 3
    },
    acceptee: {
        label: 'Acceptée',
        color: 'text-emerald-700',
        bg: 'bg-emerald-50 border-emerald-200',
        icon: CheckCircle,
        gradient: 'from-emerald-500 to-teal-500',
        order: 4
    },
    refusee: {
        label: 'Refusée',
        color: 'text-red-700',
        bg: 'bg-red-50 border-red-200',
        icon: XCircle,
        gradient: 'from-red-500 to-rose-500',
        order: 5
    },
};

const DISPONIBILITE_LABELS: Record<string, string> = {
    immediate: 'Immédiate',
    '1_mois': '1 mois',
    '2_mois': '2 mois',
    '3_mois': '3 mois',
    'plus': 'Plus de 3 mois',
};

const TYPE_ENTRETIEN_LABELS: Record<string, { label: string; icon: any }> = {
    presentiel: { label: 'Présentiel', icon: MapPin },
    visio: { label: 'Visioconférence', icon: Video },
    telephone: { label: 'Téléphone', icon: Phone },
};

// ─── ANIMATIONS ──────────────────────────────────────────────────────────────
const fadeInUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

// ─── COMPOSANTS ──────────────────────────────────────────────────────────────

// StatsCard professionnel
const StatsCard = ({ title, value, icon: Icon, gradient, trend, subtitle, delay = 0 }: any) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.4 }}
        whileHover={{ y: -4, transition: { duration: 0.2 } }}
        className="h-full"
    >
        <Card className="relative overflow-hidden group border-0 bg-white shadow-lg hover:shadow-xl transition-all duration-300 h-full">
            <div 
                className="absolute inset-0 bg-gradient-to-br opacity-5 group-hover:opacity-10 transition-opacity" 
                style={{ background: GRADIENT_PRIMARY }} 
            />
            <CardContent className="p-6 relative">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-500">{title}</p>
                        <p className="text-3xl font-bold" style={{ color: COLORS.navy }}>
                            {value?.toLocaleString() || 0}
                        </p>
                        {subtitle && <p className="text-xs text-gray-400">{subtitle}</p>}
                        {trend && (
                            <div className="flex items-center gap-1 mt-2">
                                <TrendingUp className="w-3 h-3 text-emerald-500" />
                                <span className="text-xs text-emerald-600">{trend}</span>
                            </div>
                        )}
                    </div>
                    <div 
                        className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0`}
                    >
                        <Icon className="w-6 h-6 text-white" />
                    </div>
                </div>
                <Progress value={65} className="h-1 mt-4 bg-gray-100" />
            </CardContent>
        </Card>
    </motion.div>
);

// StatusBadge
const StatusBadge = ({ status }: { status: string }) => {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.en_attente;
    const Icon = config.icon;
    return (
        <Badge className={`${config.bg} border-0 font-medium px-2.5 py-1 rounded-lg flex items-center gap-1.5 w-fit`}>
            <Icon className="w-3 h-3" style={{ color: config.color.split(' ')[1] || config.color }} />
            <span className={config.color}>{config.label}</span>
        </Badge>
    );
};

// Composant pour le suivi des entretiens
const InterviewTimeline = ({ interviews }: { interviews: Entretien[] }) => {
    if (!interviews || interviews.length === 0) {
        return (
            <div className="text-center py-8 text-gray-400">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="text-sm">Aucun entretien programmé</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {interviews.map((interview, index) => {
                const typeConfig = TYPE_ENTRETIEN_LABELS[interview.type] || TYPE_ENTRETIEN_LABELS.presentiel;
                const TypeIcon = typeConfig.icon;
                const isPast = new Date(interview.date) < new Date();
                const isToday = new Date(interview.date).toDateString() === new Date().toDateString();

                return (
                    <motion.div
                        key={interview._id || index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-xl border-l-4 ${
                            isPast ? 'border-gray-300 bg-gray-50' :
                            isToday ? 'border-[#F13544] bg-red-50' :
                            'border-blue-400 bg-blue-50'
                        }`}
                    >
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                            <div className="flex items-start gap-3">
                                <div className={`p-2 rounded-lg ${
                                    isPast ? 'bg-gray-200' :
                                    isToday ? 'bg-red-100' :
                                    'bg-blue-100'
                                }`}>
                                    <TypeIcon className={`w-4 h-4 ${
                                        isPast ? 'text-gray-500' :
                                        isToday ? 'text-[#F13544]' :
                                        'text-blue-600'
                                    }`} />
                                </div>
                                <div>
                                    <p className="font-semibold text-sm" style={{ color: COLORS.navy }}>
                                        {typeConfig.label}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(interview.date).toLocaleDateString('fr-FR', {
                                            day: '2-digit',
                                            month: '2-digit',
                                            year: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </p>
                                    {interview.location && (
                                        <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                            <MapPin className="w-3 h-3" />
                                            {interview.location}
                                        </p>
                                    )}
                                    {interview.notes && (
                                        <p className="text-xs text-gray-500 mt-1 italic">
                                            📝 {interview.notes}
                                        </p>
                                    )}
                                </div>
                            </div>
                            <div className="flex gap-2 flex-shrink-0">
                                {isPast ? (
                                    <Badge variant="outline" className="text-gray-500">
                                        <Clock className="w-3 h-3 mr-1" />
                                        Passé
                                    </Badge>
                                ) : isToday ? (
                                    <Badge className="bg-red-100 text-red-700 border-0">
                                        <Bell className="w-3 h-3 mr-1" />
                                        Aujourd'hui
                                    </Badge>
                                ) : (
                                    <Badge className="bg-blue-100 text-blue-700 border-0">
                                        <Calendar className="w-3 h-3 mr-1" />
                                        À venir
                                    </Badge>
                                )}
                                {interview.feedback && (
                                    <Badge variant="outline" className="text-green-600 border-green-200">
                                        <CheckCircle className="w-3 h-3 mr-1" />
                                        Feedback
                                    </Badge>
                                )}
                            </div>
                        </div>
                        {interview.feedback && (
                            <div className="mt-3 p-3 bg-white rounded-lg border border-gray-100">
                                <p className="text-xs font-medium text-gray-500">Feedback :</p>
                                <p className="text-sm text-gray-700 mt-1">{interview.feedback}</p>
                            </div>
                        )}
                    </motion.div>
                );
            })}
        </div>
    );
};

// Dialog d'envoi d'email
const SendEmailDialog = ({ open, onOpenChange, candidature, onSend }: any) => {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [sending, setSending] = useState(false);
    const { toast } = useToast();

    const handleSend = async () => {
        if (!subject || !message) {
            toast({ title: 'Erreur', description: 'Veuillez remplir tous les champs', variant: 'destructive' });
            return;
        }
        setSending(true);
        try {
            await onSend(candidature._id, { subject, message });
            toast({ title: 'Succès', description: 'Email envoyé avec succès', variant: 'success' });
            onOpenChange(false);
            setSubject('');
            setMessage('');
        } catch (error) {
            toast({ title: 'Erreur', description: "Impossible d'envoyer l'email", variant: 'destructive' });
        } finally {
            setSending(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="rounded-2xl max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Send className="w-5 h-5 text-[#F13544]" />
                        Envoyer un email à {candidature?.prenom} {candidature?.nom}
                    </DialogTitle>
                    <DialogDescription>
                        Personnalisez votre message avant envoi
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label>Objet</Label>
                        <Input
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Objet de l'email"
                            className="mt-1 rounded-lg"
                        />
                    </div>
                    <div>
                        <Label>Message</Label>
                        <Textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Votre message..."
                            rows={6}
                            className="mt-1 rounded-lg resize-none"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={handleSend} disabled={sending} className="bg-[#F13544] hover:bg-[#F13544]/90">
                        {sending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        Envoyer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Dialog de planification d'entretien
const ScheduleInterviewDialog = ({ open, onOpenChange, candidature, onSchedule }: any) => {
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [type, setType] = useState('presentiel');
    const [location, setLocation] = useState('');
    const [notes, setNotes] = useState('');
    const [scheduling, setScheduling] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (open) {
            // Date par défaut : dans 3 jours
            const defaultDate = new Date();
            defaultDate.setDate(defaultDate.getDate() + 3);
            setDate(defaultDate.toISOString().split('T')[0]);
            setTime('10:00');
        }
    }, [open]);

    const handleSchedule = async () => {
        if (!date || !time) {
            toast({ title: 'Erreur', description: 'Veuillez sélectionner une date et une heure', variant: 'destructive' });
            return;
        }
        setScheduling(true);
        try {
            const interviewData = {
                date: new Date(`${date}T${time}`).toISOString(),
                type,
                location: location || undefined,
                notes: notes || undefined,
            };
            await onSchedule(candidature._id, interviewData);
            toast({ title: 'Succès', description: 'Entretien planifié avec succès', variant: 'success' });
            onOpenChange(false);
            setLocation('');
            setNotes('');
        } catch (error) {
            toast({ title: 'Erreur', description: "Impossible de planifier l'entretien", variant: 'destructive' });
        } finally {
            setScheduling(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="rounded-2xl max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#F13544]" />
                        Planifier un entretien
                    </DialogTitle>
                    <DialogDescription>
                        Pour {candidature?.prenom} {candidature?.nom}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <Label>Date</Label>
                            <Input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="mt-1 rounded-lg"
                                min={new Date().toISOString().split('T')[0]}
                            />
                        </div>
                        <div>
                            <Label>Heure</Label>
                            <Input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="mt-1 rounded-lg"
                            />
                        </div>
                    </div>
                    <div>
                        <Label>Type d'entretien</Label>
                        <Select value={type} onValueChange={setType}>
                            <SelectTrigger className="mt-1 rounded-lg">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="presentiel">📍 Présentiel</SelectItem>
                                <SelectItem value="visio">🎥 Visioconférence</SelectItem>
                                <SelectItem value="telephone">📞 Téléphone</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label>Lieu / Lien</Label>
                        <Input
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder={type === 'visio' ? 'Lien de la visio' : 'Adresse du lieu'}
                            className="mt-1 rounded-lg"
                        />
                    </div>
                    <div>
                        <Label>Notes (optionnel)</Label>
                        <Textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Informations supplémentaires..."
                            rows={3}
                            className="mt-1 rounded-lg resize-none"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={handleSchedule} disabled={scheduling} className="bg-[#F13544] hover:bg-[#F13544]/90">
                        {scheduling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Calendar className="w-4 h-4 mr-2" />}
                        Planifier
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Dialog de feedback d'entretien
const InterviewFeedbackDialog = ({ open, onOpenChange, candidature, onFeedback }: any) => {
    const [feedback, setFeedback] = useState('');
    const [rating, setRating] = useState(3);
    const [decision, setDecision] = useState('pending');
    const [saving, setSaving] = useState(false);
    const { toast } = useToast();

    const handleSave = async () => {
        if (!feedback) {
            toast({ title: 'Erreur', description: 'Veuillez ajouter un feedback', variant: 'destructive' });
            return;
        }
        setSaving(true);
        try {
            await onFeedback(candidature._id, { feedback, rating, decision });
            toast({ title: 'Succès', description: 'Feedback enregistré', variant: 'success' });
            onOpenChange(false);
            setFeedback('');
            setRating(3);
            setDecision('pending');
        } catch (error) {
            toast({ title: 'Erreur', description: "Impossible d'enregistrer le feedback", variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="rounded-2xl max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Star className="w-5 h-5 text-[#F13544]" />
                        Feedback d'entretien
                    </DialogTitle>
                    <DialogDescription>
                        Pour {candidature?.prenom} {candidature?.nom}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div>
                        <Label>Appréciation générale</Label>
                        <div className="flex gap-2 mt-2">
                            {[1, 2, 3, 4, 5].map((r) => (
                                <Button
                                    key={r}
                                    variant={rating >= r ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setRating(r)}
                                    className={`w-10 h-10 rounded-full ${
                                        rating >= r ? 'bg-[#F13544] hover:bg-[#F13544]/90' : ''
                                    }`}
                                >
                                    {r}
                                </Button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <Label>Décision</Label>
                        <Select value={decision} onValueChange={setDecision}>
                            <SelectTrigger className="mt-1 rounded-lg">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="pending">En attente</SelectItem>
                                <SelectItem value="accept">Accepter</SelectItem>
                                <SelectItem value="reject">Refuser</SelectItem>
                                <SelectItem value="second_interview">Second entretien</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label>Feedback détaillé</Label>
                        <Textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Points positifs, axes d'amélioration, impressions..."
                            rows={5}
                            className="mt-1 rounded-lg resize-none"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={handleSave} disabled={saving} className="bg-[#F13544] hover:bg-[#F13544]/90">
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                        Enregistrer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// Dialog de notes internes
const NotesDialog = ({ open, onOpenChange, candidature, onSaveNotes }: any) => {
    const [notes, setNotes] = useState(candidature?.notes || '');
    const [saving, setSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        if (candidature) {
            setNotes(candidature.notes || '');
        }
    }, [candidature]);

    const handleSave = async () => {
        setSaving(true);
        try {
            await onSaveNotes(candidature._id, notes);
            toast({ title: 'Succès', description: 'Notes enregistrées', variant: 'success' });
            onOpenChange(false);
        } catch (error) {
            toast({ title: 'Erreur', description: "Impossible d'enregistrer les notes", variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="rounded-2xl max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <FileText className="w-5 h-5 text-[#F13544]" />
                        Notes internes
                    </DialogTitle>
                    <DialogDescription>
                        Pour {candidature?.prenom} {candidature?.nom}
                    </DialogDescription>
                </DialogHeader>
                <div>
                    <Label>Notes</Label>
                    <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Informations complémentaires, impressions, points à vérifier..."
                        rows={6}
                        className="mt-1 rounded-lg resize-none"
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Annuler</Button>
                    <Button onClick={handleSave} disabled={saving} className="bg-[#F13544] hover:bg-[#F13544]/90">
                        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                        Enregistrer
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

export default function CandidaturesPage() {
    const params = useParams();
    const router = useRouter();
    const { toast } = useToast();
    const id = params.id as string;

    const [candidatures, setCandidatures] = useState<Candidature[]>([]);
    const [stats, setStats] = useState<CandidatureStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [selectedCandidature, setSelectedCandidature] = useState<Candidature | null>(null);
    const [detailDialogOpen, setDetailDialogOpen] = useState(false);
    const [emailDialogOpen, setEmailDialogOpen] = useState(false);
    const [interviewDialogOpen, setInterviewDialogOpen] = useState(false);
    const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
    const [notesDialogOpen, setNotesDialogOpen] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [offreTitle, setOffreTitle] = useState('');
    const [activeTab, setActiveTab] = useState('all');
    const [interviews, setInterviews] = useState<Entretien[]>([]);

    // ─── LOAD FUNCTIONS ──────────────────────────────────────────────────────
    const loadCandidatures = useCallback(async () => {
        setLoading(true);
        try {
            const response = await recrutementService.getCandidaturesByOffre(id);
            setCandidatures(response.candidatures || []);
            setStats(response.stats);
            setInterviews(response.interviews || []);
        } catch (error) {
            console.error('Error loading candidatures:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de charger les candidatures', 
                variant: 'destructive' 
            });
        } finally {
            setLoading(false);
        }
    }, [id, toast]);

    useEffect(() => {
        const loadOffre = async () => {
            try {
                const offre = await recrutementService.getOffreById(id);
                setOffreTitle(offre.titre);
            } catch (error) {
                console.error('Error loading offre:', error);
            }
        };
        loadOffre();
        loadCandidatures();
    }, [id, loadCandidatures]);

    // ─── HANDLERS ─────────────────────────────────────────────────────────────
    const handleUpdateStatus = async (candidatureId: string, status: string) => {
        setActionLoading(true);
        try {
            await recrutementService.updateCandidatureStatus(candidatureId, status);
            const statusLabels: Record<string, string> = {
                en_attente: 'en attente',
                a_contacter: 'à contacter',
                entretien_planifie: 'en entretien planifié',
                entretien_realise: 'entretien réalisé',
                acceptee: 'acceptée',
                refusee: 'refusée'
            };
            toast({
                title: 'Succès',
                description: `Candidature ${statusLabels[status] || status}`,
                variant: 'success'
            });
            await loadCandidatures();
            if (selectedCandidature?._id === candidatureId) {
                setSelectedCandidature({ ...selectedCandidature, status: status as any });
            }
        } catch (error) {
            console.error('Error updating status:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de mettre à jour le statut', 
                variant: 'destructive' 
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDelete = async (candidatureId: string) => {
        if (!confirm('⚠️ Êtes-vous sûr de vouloir supprimer cette candidature ? Cette action est irréversible.')) return;
        setActionLoading(true);
        try {
            await recrutementService.deleteCandidature(candidatureId);
            toast({ title: 'Succès', description: 'Candidature supprimée', variant: 'success' });
            await loadCandidatures();
            if (selectedCandidature?._id === candidatureId) {
                setDetailDialogOpen(false);
                setSelectedCandidature(null);
            }
        } catch (error) {
            console.error('Error deleting candidature:', error);
            toast({ 
                title: 'Erreur', 
                description: 'Impossible de supprimer la candidature', 
                variant: 'destructive' 
            });
        } finally {
            setActionLoading(false);
        }
    };

    const handleSendEmail = async (candidatureId: string, emailData: { subject: string; message: string }) => {
        return await recrutementService.sendEmailToCandidat(candidatureId, emailData);
    };

    const handleScheduleInterview = async (candidatureId: string, interviewData: any) => {
        await recrutementService.scheduleInterview(candidatureId, interviewData);
        await handleUpdateStatus(candidatureId, 'entretien_planifie');
    };

    const handleInterviewFeedback = async (candidatureId: string, feedbackData: any) => {
        await recrutementService.saveInterviewFeedback(candidatureId, feedbackData);
        if (feedbackData.decision === 'accept') {
            await handleUpdateStatus(candidatureId, 'acceptee');
        } else if (feedbackData.decision === 'reject') {
            await handleUpdateStatus(candidatureId, 'refusee');
        } else {
            await handleUpdateStatus(candidatureId, 'entretien_realise');
        }
        await loadCandidatures();
    };

    const handleSaveNotes = async (candidatureId: string, notes: string) => {
        await recrutementService.updateCandidatureNotes(candidatureId, notes);
        if (selectedCandidature?._id === candidatureId) {
            setSelectedCandidature({ ...selectedCandidature, notes });
        }
    };

    const handleDownloadCV = (cvUrl: string, fileName: string) => {
        window.open(cvUrl, '_blank');
        toast({ 
            title: 'Téléchargement', 
            description: 'Téléchargement du CV en cours...', 
            variant: 'success' 
        });
    };

    const handleExportData = () => {
        const data = filteredCandidatures.map(c => ({
            nom: `${c.prenom} ${c.nom}`,
            email: c.email,
            telephone: c.telephone,
            statut: STATUS_CONFIG[c.status]?.label || c.status,
            date: new Date(c.createdAt).toLocaleDateString('fr-FR'),
            disponibilite: DISPONIBILITE_LABELS[c.disponibilite] || c.disponibilite,
            experience: c.experience,
            salaire: c.salaireAttendu,
        }));
        const csv = [
            ['Nom', 'Email', 'Téléphone', 'Statut', 'Date', 'Disponibilité', 'Expérience', 'Salaire'],
            ...data.map(row => Object.values(row))
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `candidatures_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
        
        toast({ 
            title: 'Succès', 
            description: 'Export CSV effectué avec succès', 
            variant: 'success' 
        });
    };

    // ─── FILTRES ──────────────────────────────────────────────────────────────
    const filteredCandidatures = candidatures.filter(c => {
        const matchSearch = !searchTerm ||
            `${c.prenom} ${c.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            c.telephone.includes(searchTerm);
        const matchStatus = selectedStatus === 'all' || c.status === selectedStatus;
        return matchSearch && matchStatus;
    });

    const formatDate = (dateString: string) =>
        new Date(dateString).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    // ─── STATS CARDS ──────────────────────────────────────────────────────────
    const statsCards = stats ? [
        { 
            title: 'Total candidatures', 
            value: stats.total || 0, 
            icon: Users, 
            gradient: `from-[${COLORS.navy}] to-[${COLORS.crimson}]`, 
            subtitle: 'Toutes confondues',
            delay: 0 
        },
        { 
            title: 'En attente', 
            value: stats.en_attente || 0, 
            icon: Clock, 
            gradient: 'from-amber-500 to-orange-500', 
            trend: 'À traiter',
            delay: 0.1 
        },
        { 
            title: 'Entretiens', 
            value: (stats.entretien_planifie || 0) + (stats.entretien_realise || 0), 
            icon: Calendar, 
            gradient: 'from-blue-500 to-indigo-500', 
            trend: 'Planifiés',
            delay: 0.2 
        },
        { 
            title: 'Acceptées', 
            value: stats.acceptees || 0, 
            icon: CheckCircle, 
            gradient: 'from-emerald-500 to-teal-500', 
            trend: 'Confirmées',
            delay: 0.3 
        },
    ] : [];

    // ─── RENDER ──────────────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px] bg-gradient-to-b from-white to-gray-50/30">
                <div className="text-center">
                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-16 h-16 rounded-full border-4 border-t-[#F13544] border-r-[#010B40] border-b-[#F13544] border-l-[#010B40] mx-auto mb-4"
                    />
                    <p className="text-gray-500 font-medium">Chargement des candidatures...</p>
                </div>
            </div>
        );
    }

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
                        <h1 className="text-2xl md:text-3xl font-bold">Gestion des candidatures</h1>
                        {offreTitle && (
                            <p className="text-white/70 text-sm mt-1">Offre : {offreTitle}</p>
                        )}
                    </div>
                    <div className="flex gap-2 flex-wrap">
                        <Button
                            variant="outline"
                            onClick={() => { loadCandidatures(); }}
                            className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 rounded-xl"
                        >
                            <RefreshCw className="w-4 h-4 mr-2" />
                            Actualiser
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleExportData}
                            className="bg-white/10 backdrop-blur-sm border-white/20 text-white hover:bg-white/20 rounded-xl"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Exporter
                        </Button>
                    </div>
                </div>
            </motion.div>

            {/* ─── STATS CARDS ────────────────────────────────────────────── */}
            {statsCards.length > 0 && (
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                    className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
                >
                    {statsCards.map((stat) => (
                        <StatsCard key={stat.title} {...stat} />
                    ))}
                </motion.div>
            )}

            {/* ─── FILTRES ──────────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                    <CardContent className="p-5">
                        <div className="flex flex-wrap gap-4">
                            <div className="flex-1 min-w-[200px]">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <Input
                                        placeholder="Rechercher par nom, email..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 rounded-xl border-gray-200 focus:border-[#F13544] focus:ring-[#F13544] transition-all"
                                    />
                                </div>
                            </div>
                            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                                <SelectTrigger className="w-[180px] rounded-xl">
                                    <SelectValue placeholder="Filtrer par statut" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    <SelectItem value="all">Tous les statuts</SelectItem>
                                    {Object.entries(STATUS_CONFIG).map(([value, { label, icon: Icon }]) => (
                                        <SelectItem key={value} value={value} className="flex items-center gap-2">
                                            <Icon className="w-3 h-3" />
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {filteredCandidatures.length !== candidatures.length && (
                                <p className="text-sm text-gray-500 self-center">
                                    {filteredCandidatures.length} résultat(s) sur {candidatures.length}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </motion.div>

            {/* ─── TABLEAU DES CANDIDATURES ────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
            >
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                    <CardContent className="p-0 overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-gradient-to-r from-gray-50 to-gray-100/50">
                                    <TableHead className="font-semibold py-4 px-4 text-left">Candidat</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Contact</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Disponibilité</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Date</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-left">Statut</TableHead>
                                    <TableHead className="font-semibold py-4 px-4 text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                <AnimatePresence mode="wait">
                                    {filteredCandidatures.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-16">
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.9 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className="flex flex-col items-center gap-3"
                                                >
                                                    <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center">
                                                        <Users className="w-10 h-10 text-gray-300" />
                                                    </div>
                                                    <p className="text-gray-500 font-medium">Aucune candidature trouvée</p>
                                                    <p className="text-sm text-gray-400">Ajustez vos filtres pour voir plus de résultats</p>
                                                </motion.div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredCandidatures.map((candidature, index) => {
                                            const statusInfo = STATUS_CONFIG[candidature.status] || STATUS_CONFIG.en_attente;
                                            const StatusIcon = statusInfo.icon;

                                            return (
                                                <motion.tr
                                                    key={candidature._id}
                                                    initial={{ opacity: 0, x: -20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    transition={{ delay: index * 0.05, duration: 0.3 }}
                                                    className="group hover:bg-gray-50/50 transition-colors border-b border-gray-100"
                                                >
                                                    <TableCell className="py-4 px-4">
                                                        <p className="font-semibold" style={{ color: COLORS.navy }}>
                                                            {candidature.prenom} {candidature.nom}
                                                        </p>
                                                        {candidature.experience > 0 && (
                                                            <p className="text-xs text-gray-400 mt-0.5">
                                                                {candidature.experience} an(s) d'expérience
                                                            </p>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="py-4 px-4">
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                                <Mail className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                                <span className="truncate max-w-[120px]">{candidature.email}</span>
                                                            </div>
                                                            <div className="flex items-center gap-1 text-sm text-gray-600">
                                                                <Phone className="w-3 h-3 text-gray-400 flex-shrink-0" />
                                                                {candidature.telephone}
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-4 px-4">
                                                        <div className="text-sm text-gray-600">
                                                            {DISPONIBILITE_LABELS[candidature.disponibilite] ?? candidature.disponibilite}
                                                            {candidature.salaireAttendu && (
                                                                <p className="text-xs text-gray-400 mt-0.5">
                                                                    {candidature.salaireAttendu.toLocaleString()} Ar
                                                                </p>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="py-4 px-4 text-sm text-gray-600">
                                                        {formatDate(candidature.createdAt)}
                                                    </TableCell>
                                                    <TableCell className="py-4 px-4">
                                                        <StatusBadge status={candidature.status} />
                                                    </TableCell>
                                                    <TableCell className="py-4 px-4 text-right">
                                                        <div className="flex justify-end items-center gap-1 flex-wrap">
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-8 w-8 p-0 rounded-lg hover:bg-blue-50"
                                                                title="Voir le détail"
                                                                onClick={() => {
                                                                    setSelectedCandidature(candidature);
                                                                    setDetailDialogOpen(true);
                                                                }}
                                                            >
                                                                <Eye className="w-4 h-4 text-blue-500" />
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-8 w-8 p-0 rounded-lg hover:bg-green-50"
                                                                title="Envoyer un email"
                                                                onClick={() => {
                                                                    setSelectedCandidature(candidature);
                                                                    setEmailDialogOpen(true);
                                                                }}
                                                            >
                                                                <Mail className="w-4 h-4 text-green-500" />
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-8 w-8 p-0 rounded-lg hover:bg-purple-50"
                                                                title="Planifier entretien"
                                                                onClick={() => {
                                                                    setSelectedCandidature(candidature);
                                                                    setInterviewDialogOpen(true);
                                                                }}
                                                            >
                                                                <Calendar className="w-4 h-4 text-purple-500" />
                                                            </Button>
                                                            <Select
                                                                value={candidature.status}
                                                                onValueChange={(v) => handleUpdateStatus(candidature._id, v)}
                                                                disabled={actionLoading}
                                                            >
                                                                <SelectTrigger className="w-[140px] h-8 text-xs rounded-lg">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent className="rounded-xl">
                                                                    <SelectItem value="en_attente">
                                                                        <div className="flex items-center gap-2">
                                                                            <Clock className="w-3 h-3 text-amber-500" />
                                                                            En attente
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="a_contacter">
                                                                        <div className="flex items-center gap-2">
                                                                            <Phone className="w-3 h-3 text-blue-500" />
                                                                            À contacter
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="entretien_planifie">
                                                                        <div className="flex items-center gap-2">
                                                                            <Calendar className="w-3 h-3 text-indigo-500" />
                                                                            Entretien planifié
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="entretien_realise">
                                                                        <div className="flex items-center gap-2">
                                                                            <CheckCircle className="w-3 h-3 text-purple-500" />
                                                                            Entretien réalisé
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="acceptee">
                                                                        <div className="flex items-center gap-2">
                                                                            <CheckCircle className="w-3 h-3 text-emerald-500" />
                                                                            Accepter
                                                                        </div>
                                                                    </SelectItem>
                                                                    <SelectItem value="refusee">
                                                                        <div className="flex items-center gap-2">
                                                                            <XCircle className="w-3 h-3 text-red-500" />
                                                                            Refuser
                                                                        </div>
                                                                    </SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="h-8 w-8 p-0 rounded-lg hover:bg-red-50"
                                                                title="Supprimer"
                                                                disabled={actionLoading}
                                                                onClick={() => handleDelete(candidature._id)}
                                                            >
                                                                <Trash2 className="w-4 h-4 text-red-400 hover:text-red-600" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </motion.tr>
                                            );
                                        })
                                    )}
                                </AnimatePresence>
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </motion.div>

            {/* ─── DIALOGUE DÉTAIL CANDIDATURE ────────────────────────────── */}
            <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
                <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold flex items-center gap-2" style={{ color: COLORS.navy }}>
                            <UserCheck className="w-5 h-5 text-[#F13544]" />
                            Détails de la candidature
                        </DialogTitle>
                    </DialogHeader>

                    {selectedCandidature && (
                        <div className="space-y-6 mt-2">
                            {/* Informations personnelles */}
                            <div className="grid gap-4 md:grid-cols-2">
                                {[
                                    { label: 'Nom complet', value: `${selectedCandidature.prenom} ${selectedCandidature.nom}` },
                                    { label: 'Email', value: selectedCandidature.email },
                                    { label: 'Téléphone', value: selectedCandidature.telephone },
                                    { label: 'Disponibilité', value: DISPONIBILITE_LABELS[selectedCandidature.disponibilite] ?? selectedCandidature.disponibilite },
                                    ...(selectedCandidature.experience > 0 ? [{ label: "Expérience", value: `${selectedCandidature.experience} an(s)` }] : []),
                                    ...(selectedCandidature.salaireAttendu ? [{ label: "Salaire attendu", value: `${selectedCandidature.salaireAttendu.toLocaleString()} Ar` }] : []),
                                    ...(selectedCandidature.niveauEtude ? [{ label: "Niveau d'étude", value: selectedCandidature.niveauEtude }] : []),
                                    { label: 'Statut', value: <StatusBadge status={selectedCandidature.status} /> },
                                ].map(({ label, value }) => (
                                    <div key={label}>
                                        <Label className="text-xs text-gray-400 uppercase tracking-wide">{label}</Label>
                                        <div className="mt-0.5">{typeof value === 'string' ? <p className="text-gray-800 font-medium">{value}</p> : value}</div>
                                    </div>
                                ))}
                            </div>

                            {/* CV */}
                            {selectedCandidature.cv && (
                                <div className="p-4 bg-gray-50 rounded-xl flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-[#F13544]/10">
                                            <FileText className="w-5 h-5 text-[#F13544]" />
                                        </div>
                                        <div>
                                            <Label className="text-xs text-gray-400 uppercase tracking-wide">CV</Label>
                                            <p className="text-sm font-medium text-gray-700">
                                                {selectedCandidature.cv.originalName ?? 'curriculum_vitae'}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="gap-2 rounded-lg"
                                        onClick={() => handleDownloadCV(
                                            selectedCandidature.cv!.url,
                                            selectedCandidature.cv!.originalName || 'CV'
                                        )}
                                    >
                                        <Download className="w-3 h-3" />
                                        Télécharger
                                    </Button>
                                </div>
                            )}

                            {/* Liens sociaux */}
                            {(selectedCandidature.portfolio || selectedCandidature.linkedin || selectedCandidature.github) && (
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wide">Liens professionnels</Label>
                                    <div className="flex flex-wrap gap-3 mt-2">
                                        {selectedCandidature.portfolio && (
                                            <a href={selectedCandidature.portfolio} target="_blank" rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 text-sm text-[#F13544] hover:bg-gray-200 transition-colors">
                                                <Globe className="w-4 h-4" />
                                                Portfolio
                                            </a>
                                        )}
                                        {selectedCandidature.linkedin && (
                                            <a href={selectedCandidature.linkedin} target="_blank" rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 text-sm text-[#F13544] hover:bg-gray-200 transition-colors">
                                                <Linkedin className="w-4 h-4" />
                                                LinkedIn
                                            </a>
                                        )}
                                        {selectedCandidature.github && (
                                            <a href={selectedCandidature.github} target="_blank" rel="noopener noreferrer"
                                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 text-sm text-[#F13544] hover:bg-gray-200 transition-colors">
                                                <Github className="w-4 h-4" />
                                                GitHub
                                            </a>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Lettre de motivation */}
                            {selectedCandidature.lettreMotivation && (
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wide">Lettre de motivation</Label>
                                    <div className="mt-2 p-4 bg-gray-50 rounded-xl text-gray-600 text-sm leading-relaxed border-l-4 border-[#F13544]/30 italic">
                                        "{selectedCandidature.lettreMotivation}"
                                    </div>
                                </div>
                            )}

                            {/* Notes existantes */}
                            {selectedCandidature.notes && (
                                <div>
                                    <Label className="text-xs text-gray-400 uppercase tracking-wide">Notes internes</Label>
                                    <div className="mt-2 p-3 bg-amber-50 rounded-lg text-amber-800 text-sm">
                                        📝 {selectedCandidature.notes}
                                    </div>
                                </div>
                            )}

                            {/* Actions rapides */}
                            <div className="pt-2 border-t border-gray-100">
                                <Label className="text-xs text-gray-400 uppercase tracking-wide mb-3 block">
                                    Actions rapides
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 rounded-lg"
                                        onClick={() => {
                                            setDetailDialogOpen(false);
                                            setInterviewDialogOpen(true);
                                        }}
                                    >
                                        <Calendar className="w-4 h-4 text-blue-500" />
                                        Planifier entretien
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 rounded-lg"
                                        onClick={() => {
                                            setDetailDialogOpen(false);
                                            setEmailDialogOpen(true);
                                        }}
                                    >
                                        <Mail className="w-4 h-4 text-green-500" />
                                        Envoyer email
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 rounded-lg"
                                        onClick={() => {
                                            setDetailDialogOpen(false);
                                            setNotesDialogOpen(true);
                                        }}
                                    >
                                        <FileText className="w-4 h-4 text-amber-500" />
                                        Ajouter notes
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-2 rounded-lg"
                                        onClick={() => {
                                            setDetailDialogOpen(false);
                                            setFeedbackDialogOpen(true);
                                        }}
                                    >
                                        <Star className="w-4 h-4 text-yellow-500" />
                                        Feedback entretien
                                    </Button>
                                </div>
                            </div>

                            {/* Changement de statut */}
                            <div className="pt-2 border-t border-gray-100">
                                <Label className="text-xs text-gray-400 uppercase tracking-wide mb-2 block">
                                    Changer le statut
                                </Label>
                                <div className="flex flex-wrap gap-2">
                                    {Object.entries(STATUS_CONFIG).map(([key, config]) => {
                                        const Icon = config.icon;
                                        const isActive = selectedCandidature.status === key;
                                        return (
                                            <Button
                                                key={key}
                                                size="sm"
                                                variant={isActive ? 'default' : 'outline'}
                                                onClick={() => handleUpdateStatus(selectedCandidature._id, key)}
                                                className="gap-2 rounded-lg"
                                                style={isActive ? { background: GRADIENT_PRIMARY } : {}}
                                            >
                                                <Icon className="w-4 h-4" />
                                                {config.label}
                                            </Button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* ─── DIALOGUES ────────────────────────────────────────────────── */}
            <SendEmailDialog
                open={emailDialogOpen}
                onOpenChange={setEmailDialogOpen}
                candidature={selectedCandidature}
                onSend={handleSendEmail}
            />

            <ScheduleInterviewDialog
                open={interviewDialogOpen}
                onOpenChange={setInterviewDialogOpen}
                candidature={selectedCandidature}
                onSchedule={handleScheduleInterview}
            />

            <InterviewFeedbackDialog
                open={feedbackDialogOpen}
                onOpenChange={setFeedbackDialogOpen}
                candidature={selectedCandidature}
                onFeedback={handleInterviewFeedback}
            />

            <NotesDialog
                open={notesDialogOpen}
                onOpenChange={setNotesDialogOpen}
                candidature={selectedCandidature}
                onSaveNotes={handleSaveNotes}
            />
        </motion.div>
    );
}