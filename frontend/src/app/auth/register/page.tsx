// src/app/auth/register/page.tsx
'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    Mail, Lock, User, Phone, MapPin,
    Eye, EyeOff, UserPlus, CheckCircle2,
    AlertCircle, Shield
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type FormData = {
    name: string;
    email: string;
    phone: string;
    city: string;
    password: string;
    confirmPassword: string;
};

export default function RegisterPage() {
    const router = useRouter();
    const { register, isLoading: authLoading } = useAuth();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [focused, setFocused] = useState<string | null>(null);
    const [formData, setFormData] = useState<FormData>({
        name: '',
        email: '',
        phone: '',
        city: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const checkPasswordStrength = (password: string) => {
        let strength = 0;
        if (password.length >= 8) strength++;
        if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
        if (password.match(/[0-9]/)) strength++;
        if (password.match(/[^a-zA-Z0-9]/)) strength++;
        setPasswordStrength(strength);
        return strength;
    };

    const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setFormData({ ...formData, password: val });
        checkPasswordStrength(val);
    };

    const validateForm = () => {
        let isValid = true;
        const newErrors = { name: '', email: '', password: '', confirmPassword: '' };

        if (!formData.name.trim()) {
            newErrors.name = 'Le nom est requis';
            isValid = false;
        } else if (formData.name.trim().length < 3) {
            newErrors.name = 'Le nom doit contenir au moins 3 caractères';
            isValid = false;
        }

        if (!formData.email.trim()) {
            newErrors.email = "L'email est requis";
            isValid = false;
        } else if (!validateEmail(formData.email)) {
            newErrors.email = 'Email invalide';
            isValid = false;
        }

        if (!formData.password) {
            newErrors.password = 'Le mot de passe est requis';
            isValid = false;
        } else if (formData.password.length < 6) {
            newErrors.password = 'Au moins 6 caractères requis';
            isValid = false;
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        if (!validateForm()) return;

        setIsLoading(true);
        try {
            await register({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                phone: formData.phone,
                city: formData.city,
            });
            router.push('/auth/login');
        } catch (err: any) {
            const message = err?.response?.data?.message || err?.message || "Erreur lors de l'inscription";
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    const strengthColors = ['', 'bg-red-500', 'bg-orange-500', 'bg-yellow-400', 'bg-green-400'];
    const strengthLabels = ['', 'Très faible', 'Faible', 'Moyen', 'Fort'];

    const fieldClass = (name: string, hasError?: boolean) =>
        `relative flex items-center rounded-xl border transition-all duration-200 ${hasError
            ? 'border-red-500/60 bg-red-950/20'
            : focused === name
                ? 'border-[#F13544]/60 bg-[#F13544]/5 shadow-[0_0_0_3px_rgba(241,53,68,0.10)]'
                : 'border-white/10 bg-white/[0.05] hover:border-white/20'
        }`;

    const inputClass = 'w-full bg-transparent px-4 py-3.5 text-sm text-white placeholder-white/20 outline-none';

    return (
        <div className="min-h-screen bg-[#010B40] flex items-center justify-center px-4 py-12">
            {/* Arrière-plan décoratif */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-[#F13544]/10 blur-3xl" />
                <div className="absolute rounded-full -bottom-40 -right-40 h-96 w-96 bg-blue-500/10 blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-white/[0.02] blur-3xl" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full max-w-2xl"
            >
                <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl shadow-2xl shadow-black/50 overflow-hidden">
                    {/* Ligne décorative top */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F13544]/60 to-transparent" />

                    {/* En-tête */}
                    <div className="px-10 pt-10 pb-8 text-center border-b border-white/8">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.1, duration: 0.5 }}
                            className="flex flex-col items-center"
                        >
                            <div className="relative mb-5 h-16 w-16 rounded-2xl bg-gradient-to-br from-[#010B40] to-[#010B40]/80 border border-white/20 flex items-center justify-center shadow-xl">
                                <Shield className="h-7 w-7 text-[#F13544]" />
                                <div className="absolute inset-0 rounded-2xl bg-[#F13544]/5" />
                            </div>
                            <h1 className="text-3xl font-bold tracking-tight text-white">
                                Créer un compte
                            </h1>
                            <p className="mt-2 text-base text-white/50">
                                Rejoignez la communauté{' '}
                                <span className="text-[#F13544] font-semibold">Youth Computing</span>
                            </p>
                        </motion.div>
                    </div>

                    {/* Formulaire */}
                    <div className="px-10 py-8">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Nom complet */}
                            <motion.div
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.15 }}
                            >
                                <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                    Nom complet <span className="text-[#F13544]">*</span>
                                </label>
                                <div className={fieldClass('name', !!errors.name)}>
                                    <User className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                    <input
                                        id="name"
                                        type="text"
                                        placeholder="Jean Rakoto"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        onFocus={() => setFocused('name')}
                                        onBlur={() => setFocused(null)}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                                {errors.name && (
                                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                                        <AlertCircle className="w-3 h-3" />{errors.name}
                                    </p>
                                )}
                            </motion.div>

                            {/* Email */}
                            <motion.div
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.2 }}
                            >
                                <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                    Adresse email <span className="text-[#F13544]">*</span>
                                </label>
                                <div className={fieldClass('email', !!errors.email)}>
                                    <Mail className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                    <input
                                        id="email"
                                        type="email"
                                        placeholder="votre@email.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        onFocus={() => setFocused('email')}
                                        onBlur={() => setFocused(null)}
                                        className={inputClass}
                                        required
                                    />
                                </div>
                                {errors.email && (
                                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                                        <AlertCircle className="w-3 h-3" />{errors.email}
                                    </p>
                                )}
                            </motion.div>

                            {/* Téléphone + Ville - 2 colonnes */}
                            <motion.div
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.25 }}
                                className="grid gap-4 sm:grid-cols-2"
                            >
                                <div>
                                    <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                        Téléphone
                                    </label>
                                    <div className={fieldClass('phone')}>
                                        <Phone className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                        <input
                                            id="phone"
                                            type="tel"
                                            placeholder="+261 34 00 000 00"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            onFocus={() => setFocused('phone')}
                                            onBlur={() => setFocused(null)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                        Ville
                                    </label>
                                    <div className={fieldClass('city')}>
                                        <MapPin className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                        <input
                                            id="city"
                                            type="text"
                                            placeholder="Antananarivo"
                                            value={formData.city}
                                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                            onFocus={() => setFocused('city')}
                                            onBlur={() => setFocused(null)}
                                            className={inputClass}
                                        />
                                    </div>
                                </div>
                            </motion.div>

                            {/* Mot de passe */}
                            <motion.div
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                    Mot de passe <span className="text-[#F13544]">*</span>
                                </label>
                                <div className={fieldClass('password', !!errors.password)}>
                                    <Lock className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handlePasswordChange}
                                        onFocus={() => setFocused('password')}
                                        onBlur={() => setFocused(null)}
                                        className={inputClass}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="mr-4 transition-colors text-white/30 hover:text-white/70"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>

                                {/* Indicateur de force du mot de passe */}
                                {formData.password && (
                                    <div className="mt-3">
                                        <div className="flex gap-1.5">
                                            {[1, 2, 3, 4].map((level) => (
                                                <div
                                                    key={level}
                                                    className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${level <= passwordStrength
                                                            ? strengthColors[passwordStrength]
                                                            : 'bg-white/10'
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        <p className={`mt-2 text-xs font-medium ${passwordStrength <= 1 ? 'text-red-400'
                                                : passwordStrength === 2 ? 'text-orange-400'
                                                    : passwordStrength === 3 ? 'text-yellow-400'
                                                        : 'text-green-400'
                                            }`}>
                                            Force : {strengthLabels[passwordStrength]}
                                        </p>
                                    </div>
                                )}
                                {errors.password && (
                                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                                        <AlertCircle className="w-3 h-3" />{errors.password}
                                    </p>
                                )}
                            </motion.div>

                            {/* Confirmation mot de passe */}
                            <motion.div
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.35 }}
                            >
                                <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                    Confirmer le mot de passe <span className="text-[#F13544]">*</span>
                                </label>
                                <div className={fieldClass('confirm', !!errors.confirmPassword)}>
                                    <Lock className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                    <input
                                        id="confirmPassword"
                                        type={showConfirmPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                        onFocus={() => setFocused('confirm')}
                                        onBlur={() => setFocused(null)}
                                        className={inputClass}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="mr-4 transition-colors text-white/30 hover:text-white/70"
                                    >
                                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="mt-1.5 flex items-center gap-1 text-xs text-red-400">
                                        <AlertCircle className="w-3 h-3" />{errors.confirmPassword}
                                    </p>
                                )}
                            </motion.div>

                            {/* Erreur globale */}
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-2 rounded-xl bg-[#F13544]/10 border border-[#F13544]/20 px-4 py-3"
                                >
                                    <div className="h-1.5 w-1.5 rounded-full bg-[#F13544] flex-shrink-0" />
                                    <p className="text-sm text-[#F13544]">{error}</p>
                                </motion.div>
                            )}

                            {/* Conditions générales */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="flex items-start gap-3 pt-2"
                            >
                                <input
                                    type="checkbox"
                                    id="terms"
                                    required
                                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-white/10 accent-[#F13544] cursor-pointer"
                                />
                                <label htmlFor="terms" className="text-sm leading-relaxed cursor-pointer text-white/40">
                                    J'accepte les{' '}
                                    <Link href="/conditions" className="text-[#F13544] hover:text-[#F13544]/80 transition-colors font-medium">
                                        conditions d'utilisation
                                    </Link>{' '}
                                    et la politique de confidentialité
                                </label>
                            </motion.div>

                            {/* Bouton submit */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.45 }}
                            >
                                <button
                                    type="submit"
                                    disabled={isLoading || authLoading}
                                    className="
                                        relative w-full flex items-center justify-center gap-2
                                        px-6 py-4 mt-4 rounded-xl overflow-hidden
                                        bg-[#F13544] hover:bg-[#F13544]/90
                                        text-white font-bold text-sm tracking-wide
                                        shadow-lg shadow-[#F13544]/25
                                        transition-all duration-200
                                        disabled:opacity-50 disabled:cursor-not-allowed
                                        group
                                    "
                                >
                                    {isLoading || authLoading ? (
                                        <span className="flex items-center gap-2">
                                            <span className="w-4 h-4 border-2 rounded-full animate-spin border-white/30 border-t-white" />
                                            Inscription en cours...
                                        </span>
                                    ) : (
                                        <>
                                            <UserPlus className="w-4 h-4" />
                                            S'inscrire gratuitement
                                        </>
                                    )}
                                    <span className="absolute inset-0 transition-transform duration-700 -translate-x-full skew-x-12 bg-white/10 group-hover:translate-x-full" />
                                </button>
                            </motion.div>
                        </form>

                        {/* Séparateur */}
                        <div className="flex items-center gap-4 my-7">
                            <div className="flex-1 h-px bg-white/8" />
                            <span className="text-xs font-medium text-white/25">ou</span>
                            <div className="flex-1 h-px bg-white/8" />
                        </div>

                        {/* Lien connexion */}
                        <p className="text-sm text-center text-white/40">
                            Déjà un compte ?{' '}
                            <Link
                                href="/auth/login"
                                className="font-bold text-white hover:text-[#F13544] transition-colors"
                            >
                                Se connecter →
                            </Link>
                        </p>

                        {/* Avantages */}
                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-4">
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" />
                            <div>
                                <p className="text-xs font-semibold text-white">Inscription 100% gratuite</p>
                                <p className="mt-0.5 text-xs leading-relaxed text-white/40">
                                    Accédez à nos formations, événements et à toute la communauté dès votre inscription.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Mention sécurité */}
                <p className="mt-5 text-xs text-center text-white/20">
                    Inscription sécurisée · Youth Computing © 2025
                </p>
            </motion.div>
        </div>
    );
}