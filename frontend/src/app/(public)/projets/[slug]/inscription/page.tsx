// src/app/(public)/formations/confirmation/[reference]/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    CheckCircle,
    Calendar,
    Mail,
    Phone,
    MapPin,
    Download,
    Printer,
    Home,
    Loader2,
    AlertCircle,
    Award,
    Clock,
    Users,
    Share2,
    Twitter,
    Linkedin,
    Facebook,
    Copy,
    Check,
    Sparkles,
    ArrowRight,
    BookOpen,
    GraduationCap,
    MessageCircle,
    Heart,
    Star
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import api from '@/services/http/api';
import toast from 'react-hot-toast';

interface Registration {
    _id: string;
    registrationNumber: string;
    userName: string;
    userEmail: string;
    userPhone: string;
    motivation?: string;
    status: string;
    session: {
        _id: string;
        title: string;
        startDate: string;
        endDate: string;
        location?: string;
        mode: string;
        maxParticipants?: number;
        currentParticipants?: number;
    };
    formation: {
        title: string;
        description?: string;
        category?: string;
        duration?: string;
        level?: string;
        price?: number;
    };
    createdAt: string;
}

// Animations avancées
const fadeInUp = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.215, 0.61, 0.355, 1] }
};

const fadeInScale = {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.5 }
};

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
};

const slideInRight = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0 },
    transition: { duration: 0.5 }
};

export default function ConfirmationPage() {
    const params = useParams();
    const reference = params.reference as string;

    const [registration, setRegistration] = useState<Registration | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [countdown, setCountdown] = useState(5);

    useEffect(() => {
        const loadRegistration = async () => {
            try {
                const response = await api.get(`/registrations/${reference}`);
                setRegistration(response.data.data);
            } catch (error: any) {
                console.error('Error loading registration:', error);
                if (error.response?.status === 404) {
                    setError('Inscription non trouvée');
                } else {
                    setError('Une erreur est survenue lors du chargement');
                }
            } finally {
                setLoading(false);
            }
        };
        loadRegistration();
    }, [reference]);

    // Animation de redirection
    useEffect(() => {
        if (!loading && registration && registration.status === 'confirme') {
            const timer = setInterval(() => {
                setCountdown((prev) => {
                    if (prev <= 1) {
                        clearInterval(timer);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(timer);
        }
    }, [loading, registration]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatDateLong = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const handlePrint = () => {
        window.print();
    };

    const handleShare = async (platform: string) => {
        const url = window.location.href;
        const text = `Je viens de m'inscrire à la formation "${registration?.formation?.title}" avec Youth Computing ! 🎓`;

        switch (platform) {
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'linkedin':
                window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'copy':
                await navigator.clipboard.writeText(url);
                setCopied(true);
                toast.success('Lien copié dans le presse-papier !');
                setTimeout(() => setCopied(false), 2000);
                break;
        }
    };

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    if (loading) {
        return (
            <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-[#010B40] dark:to-[#010B40]/90 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="absolute inset-0 bg-[#F13544]/20 rounded-full blur-3xl animate-pulse" />
                        <Loader2 className="relative w-16 h-16 animate-spin text-[#F13544] mx-auto mb-4" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 font-medium">Vérification de votre inscription...</p>
                    <p className="text-sm text-gray-400 mt-2">Patientez quelques instants</p>
                </div>
            </main>
        );
    }

    if (error || !registration) {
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
                                <h1 className="text-2xl md:text-3xl font-bold mb-2">Inscription non trouvée</h1>
                                <p className="opacity-90">Nous n'avons pas pu localiser votre inscription</p>
                            </div>
                            <CardContent className="p-8 text-center">
                                <p className="text-gray-600 dark:text-gray-300 mb-6">
                                    {error || "Vérifiez que votre numéro de référence est correct ou contactez notre support."}
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                                    <Link href="/formations">
                                        <Button className="bg-[#F13544] hover:bg-[#F13544]/80">
                                            <BookOpen className="w-4 h-4 mr-2" />
                                            Découvrir nos formations
                                        </Button>
                                    </Link>
                                    <Link href="/contact">
                                        <Button variant="outline" className="border-[#F13544] text-[#F13544]">
                                            <MessageCircle className="w-4 h-4 mr-2" />
                                            Contacter le support
                                        </Button>
                                    </Link>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </main>
        );
    }

    const isConfirmed = registration.status === 'confirme';
    const progress = registration.session.currentParticipants && registration.session.maxParticipants
        ? (registration.session.currentParticipants / registration.session.maxParticipants) * 100
        : 0;

    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-[#010B40] dark:via-[#010B40]/95 dark:to-[#010B40]/90 py-12">
            <div className="container mx-auto max-w-4xl px-4">
                <motion.div
                    variants={staggerContainer}
                    initial="initial"
                    animate="animate"
                >
                    {/* Hero Section avec animation */}
                    <motion.div variants={fadeInScale} className="mb-8 text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 mb-4 rounded-full bg-[#FEE8EA] dark:bg-[#202988] text-[#F13544] text-sm font-medium">
                            <Sparkles className="w-4 h-4" />
                            Confirmation d'inscription
                        </div>
                        <h1 className="text-3 md:text-4xl lg:text-5xl font-bold text-[#010B40] dark:text-white mb-3">
                            Félicitations !
                        </h1>
                        <p className="text-gray-600 dark:text-gray-300">
                            Vous êtes officiellement inscrit à la formation
                        </p>
                    </motion.div>

                    {/* Main Card */}
                    <motion.div variants={fadeInUp}>
                        <Card className="overflow-hidden border-0 shadow-2xl">
                            {/* Header avec effet de confettis */}
                            <div className={`relative overflow-hidden ${isConfirmed
                                    ? 'bg-gradient-to-r from-[#010B40] via-[#010B40] to-[#F13544]'
                                    : 'bg-gradient-to-r from-amber-500 to-amber-600'
                                } p-8 text-white text-center`}>
                                {/* Animated background */}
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
                                    {isConfirmed ? (
                                        <CheckCircle className="w-20 h-20 mx-auto mb-4 text-white" />
                                    ) : (
                                        <Clock className="w-20 h-20 mx-auto mb-4 text-white" />
                                    )}
                                    <h2 className="text-2xl md:text-3xl font-bold mb-2">
                                        {isConfirmed ? 'Inscription confirmée !' : 'Inscription en attente'}
                                    </h2>
                                    <p className="opacity-90 max-w-md mx-auto">
                                        {isConfirmed
                                            ? 'Votre inscription a été validée avec succès'
                                            : 'Votre inscription est en cours de traitement par notre équipe'}
                                    </p>
                                </motion.div>
                            </div>

                            <CardContent className="p-6 md:p-8">
                                {/* Registration Number - Badge design */}
                                <motion.div
                                    variants={fadeInUp}
                                    className="text-center mb-8"
                                >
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
                                                    navigator.clipboard.writeText(registration.registrationNumber);
                                                    toast.success('Numéro copié !');
                                                }}
                                                className="h-8 w-8 p-0"
                                            >
                                                <Copy className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Status Badge amélioré */}
                                <motion.div
                                    variants={fadeInUp}
                                    className={`p-4 rounded-xl mb-8 text-center ${isConfirmed
                                            ? 'bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border border-green-200 dark:border-green-800'
                                            : 'bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/20 dark:to-yellow-950/20 border border-amber-200 dark:border-amber-800'
                                        }`}
                                >
                                    <div className="flex items-center justify-center gap-3">
                                        {isConfirmed ? (
                                            <>
                                                <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                                                <span className="text-green-700 dark:text-green-300 font-medium">
                                                    Inscription confirmée - Vous recevrez un email de confirmation sous 24h
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                                                <span className="text-amber-700 dark:text-amber-300 font-medium">
                                                    En attente de validation - Nous vous contacterons dans les plus brefs délais
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </motion.div>

                                {/* Progress Bar pour les places */}
                                {registration.session.maxParticipants && (
                                    <motion.div
                                        variants={fadeInUp}
                                        className="mb-8"
                                    >
                                        <div className="flex justify-between mb-2 text-sm">
                                            <span className="text-gray-600 dark:text-gray-400">Places disponibles</span>
                                            <span className="font-semibold text-[#F13544]">
                                                {registration.session.currentParticipants || 0}/{registration.session.maxParticipants}
                                            </span>
                                        </div>
                                        <div className="h-2 bg-gray-200 dark:bg-[#202988] rounded-full overflow-hidden">
                                            <motion.div
                                                className="h-full bg-gradient-to-r from-[#010B40] to-[#F13544] rounded-full"
                                                initial={{ width: 0 }}
                                                animate={{ width: `${progress}%` }}
                                                transition={{ duration: 1, delay: 0.5 }}
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                {/* Info Grid améliorée */}
                                <div className="grid gap-8 md:grid-cols-2 mb-8">
                                    {/* Personal Info */}
                                    <motion.div variants={fadeInUp}>
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                                <Users className="w-4 h-4 text-[#F13544]" />
                                            </div>
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">Informations personnelles</h3>
                                        </div>
                                        <div className="space-y-3 ml-2">
                                            <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Avatar className="h-10 w-10 bg-gradient-to-r from-[#010B40] to-[#F13544]">
                                                    <AvatarFallback className="text-white">
                                                        {getInitials(registration.userName)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{registration.userName}</p>
                                                    <p className="text-xs text-gray-500">Participant</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Mail className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">{registration.userEmail}</p>
                                                    <p className="text-xs text-gray-400">Adresse email</p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                <Phone className="w-4 h-4 text-gray-400 mt-0.5" />
                                                <div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">{registration.userPhone}</p>
                                                    <p className="text-xs text-gray-400">Téléphone</p>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>

                                    {/* Training Details */}
                                    <motion.div variants={fadeInUp}>
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="p-2 rounded-lg bg-[#FEE8EA] dark:bg-[#202988]">
                                                <GraduationCap className="w-4 h-4 text-[#F13544]" />
                                            </div>
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">Détails de la formation</h3>
                                        </div>
                                        <div className="space-y-3 ml-2">
                                            <div className="p-2">
                                                <p className="text-sm font-medium text-[#010B40] dark:text-white">{registration.formation?.title}</p>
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
                                            {registration.session.location && (
                                                <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                                                    <div>
                                                        <p className="text-sm text-gray-600 dark:text-gray-300">{registration.session.location}</p>
                                                        <p className="text-xs text-gray-400">Lieu de formation</p>
                                                    </div>
                                                </div>
                                            )}
                                            {registration.session.mode && (
                                                <div className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-[#202988]/50 transition-colors">
                                                    <Badge variant="outline" className="text-xs">
                                                        {registration.session.mode === 'en_ligne' ? '📡 En ligne' : '🏛️ Présentiel'}
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                </div>

                                {/* Motivation Section */}
                                {registration.motivation && (
                                    <motion.div
                                        variants={fadeInUp}
                                        className="mb-8 p-5 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-[#202988]/20 dark:to-[#202988]/10 rounded-xl"
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <Heart className="w-4 h-4 text-[#F13544]" />
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">Votre motivation</h3>
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 italic leading-relaxed">
                                            "{registration.motivation}"
                                        </p>
                                    </motion.div>
                                )}

                                {/* Next Steps */}
                                {isConfirmed && (
                                    <motion.div
                                        variants={fadeInUp}
                                        className="mb-8 p-5 bg-blue-50 dark:bg-blue-950/20 rounded-xl border border-blue-100 dark:border-blue-900"
                                    >
                                        <div className="flex items-center gap-2 mb-3">
                                            <Star className="w-4 h-4 text-blue-600" />
                                            <h3 className="font-semibold text-[#010B40] dark:text-white">Prochaines étapes</h3>
                                        </div>
                                        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                                            <p>✓ Vous recevrez un email de confirmation dans les 24 heures</p>
                                            <p>✓ Notre équipe vous contactera pour les détails pratiques</p>
                                            <p>✓ Accès à la plateforme de formation disponible 48h avant le début</p>
                                            <p>✓ Rendez-vous sur votre espace personnel pour suivre votre progression</p>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Action Buttons améliorés */}
                                <motion.div
                                    variants={fadeInUp}
                                    className="flex flex-wrap gap-3 justify-center pt-6 border-t border-gray-100 dark:border-[#202988]"
                                >
                                    <Button variant="outline" onClick={handlePrint} className="gap-2">
                                        <Printer className="w-4 h-4" />
                                        Imprimer la confirmation
                                    </Button>
                                    <Link href="/formations">
                                        <Button variant="outline" className="gap-2">
                                            <BookOpen className="w-4 h-4" />
                                            Découvrir plus de formations
                                        </Button>
                                    </Link>
                                    <Link href="/dashboard">
                                        <Button className="bg-[#F13544] hover:bg-[#F13544]/80 gap-2">
                                            <Home className="w-4 h-4" />
                                            Accéder à mon espace
                                            <ArrowRight className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                </motion.div>

                                {/* Share Section */}
                                <motion.div
                                    variants={fadeInUp}
                                    className="mt-8 pt-6 border-t border-gray-100 dark:border-[#202988]"
                                >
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

                                {/* Footer Note améliorée */}
                                <motion.div
                                    variants={fadeInUp}
                                    className="mt-6 text-center space-y-2"
                                >
                                    <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
                                        <Mail className="w-3 h-3" />
                                        <span>Un email de confirmation a été envoyé à {registration.userEmail}</span>
                                    </div>
                                    <p className="text-xs text-gray-400">
                                        Pour toute question, contactez-nous à{' '}
                                        <a href="mailto:contact@youthcomputing.com" className="text-[#F13544] hover:underline">
                                            contact@youthcomputing.com
                                        </a>
                                    </p>
                                    <p className="text-xs text-gray-400">
                                        📞 Ou appelez-nous au +261 34 00 000 00
                                    </p>
                                </motion.div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Redirect notification */}
                    {isConfirmed && countdown > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="fixed bottom-6 right-6 z-50"
                        >
                            <Card className="bg-gradient-to-r from-[#010B40] to-[#F13544] text-white p-4 shadow-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                                        <Clock className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Redirection automatique</p>
                                        <p className="text-xs opacity-80">Vers votre espace dans {countdown}s</p>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    )}
                </motion.div>
            </div>

            {/* Styles d'impression */}
            <style jsx global>{`
                @media print {
                    header, footer, .no-print {
                        display: none !important;
                    }
                    body {
                        background: white;
                    }
                    .print\\:shadow-none {
                        box-shadow: none !important;
                    }
                }
            `}</style>
        </main>
    );
}