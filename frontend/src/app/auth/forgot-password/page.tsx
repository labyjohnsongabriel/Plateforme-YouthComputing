// src/app/auth/forgot-password/page.tsx
'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle2, Send, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function ForgotPasswordPage() {
    const { forgotPassword } = useAuth();
    const [email, setEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);
    const [focused, setFocused] = useState(false);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await forgotPassword(email);
            setSent(true);
        } catch (err: any) {
            const message = err?.response?.data?.message || err?.message || "Erreur lors de l'envoi";
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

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
                className="relative w-full max-w-lg"
            >
                <div className="relative rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-2xl shadow-2xl shadow-black/50 overflow-hidden">
                    {/* Ligne décorative top */}
                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F13544]/60 to-transparent" />

                    {/* Bouton retour */}
                    <div className="px-10 pt-8">
                        <Link
                            href="/auth/login"
                            className="inline-flex items-center gap-2 text-sm font-medium transition-colors text-white/40 hover:text-white/70 group"
                        >
                            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
                            Retour à la connexion
                        </Link>
                    </div>

                    {!sent ? (
                        <>
                            {/* En-tête */}
                            <div className="px-10 pt-6 pb-8 text-center">
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ delay: 0.1, duration: 0.5 }}
                                    className="flex flex-col items-center"
                                >
                                    <div className="relative mb-5 h-16 w-16 rounded-2xl bg-gradient-to-br from-[#010B40] to-[#010B40]/80 border border-white/20 flex items-center justify-center shadow-xl">
                                        <Mail className="h-7 w-7 text-[#F13544]" />
                                        <div className="absolute inset-0 rounded-2xl bg-[#F13544]/5" />
                                    </div>
                                    <h1 className="text-3xl font-bold tracking-tight text-white">
                                        Mot de passe oublié
                                    </h1>
                                    <p className="mt-2 text-base text-white/50">
                                        Entrez votre email pour réinitialiser votre mot de passe
                                    </p>
                                </motion.div>
                            </div>

                            {/* Formulaire */}
                            <div className="px-10 pb-10">
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <motion.div
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.2 }}
                                    >
                                        <label className="block mb-2 text-xs font-bold tracking-widest uppercase text-white/40">
                                            Adresse email
                                        </label>
                                        <div className={`
                                            relative flex items-center rounded-xl border transition-all duration-200
                                            ${focused
                                                ? 'border-[#F13544]/60 bg-[#F13544]/5 shadow-[0_0_0_3px_rgba(241,53,68,0.10)]'
                                                : 'border-white/10 bg-white/[0.05] hover:border-white/20'
                                            }
                                        `}>
                                            <Mail className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                                            <input
                                                type="email"
                                                placeholder="votre@email.com"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                onFocus={() => setFocused(true)}
                                                onBlur={() => setFocused(false)}
                                                className="w-full px-4 py-3.5 text-sm text-white bg-transparent outline-none placeholder-white/20"
                                                required
                                            />
                                        </div>
                                    </motion.div>

                                    {/* Erreur */}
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

                                    {/* Bouton submit */}
                                    <motion.div
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.3 }}
                                    >
                                        <button
                                            type="submit"
                                            disabled={isLoading}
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
                                            {isLoading ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="w-4 h-4 border-2 rounded-full animate-spin border-white/30 border-t-white" />
                                                    Envoi en cours...
                                                </span>
                                            ) : (
                                                <>
                                                    <Send className="w-4 h-4" />
                                                    Envoyer le lien de réinitialisation
                                                </>
                                            )}
                                            <span className="absolute inset-0 transition-transform duration-700 -translate-x-full skew-x-12 bg-white/10 group-hover:translate-x-full" />
                                        </button>
                                    </motion.div>
                                </form>
                            </div>
                        </>
                    ) : (
                        /* État de succès */
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="px-10 pb-10 text-center"
                        >
                            <div className="pt-6 pb-4">
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                                    className="flex items-center justify-center w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 ring-1 ring-green-500/30"
                                >
                                    <CheckCircle2 className="w-10 h-10 text-green-400" />
                                </motion.div>

                                <h2 className="mb-2 text-2xl font-bold text-white">
                                    Email envoyé !
                                </h2>

                                <p className="mb-1 text-white/50">
                                    Un lien de réinitialisation a été envoyé à :
                                </p>

                                <p className="mb-4 text-lg font-semibold text-white break-all">
                                    {email}
                                </p>

                                <div className="p-4 mb-6 bg-white/5 rounded-xl">
                                    <p className="text-sm leading-relaxed text-white/40">
                                        📧 Vérifiez votre boîte de réception et vos spams.<br />
                                        ⏱️ Le lien expire dans <span className="text-[#F13544] font-semibold">30 minutes</span>.
                                    </p>
                                </div>

                                <button
                                    onClick={() => {
                                        setSent(false);
                                        setEmail('');
                                        setError('');
                                    }}
                                    className="text-sm font-medium text-[#F13544] hover:text-[#F13544]/80 transition-colors"
                                >
                                    Renvoyer l'email →
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Séparateur et lien vers inscription (uniquement si pas envoyé) */}
                    {!sent && (
                        <>
                            <div className="flex items-center gap-4 px-10 pb-6">
                                <div className="flex-1 h-px bg-white/8" />
                                <span className="text-xs font-medium text-white/25">ou</span>
                                <div className="flex-1 h-px bg-white/8" />
                            </div>

                            <div className="px-10 pb-10 text-center">
                                <p className="text-sm text-white/40">
                                    Pas encore de compte ?{' '}
                                    <Link
                                        href="/auth/register"
                                        className="font-bold text-white hover:text-[#F13544] transition-colors"
                                    >
                                        S'inscrire gratuitement →
                                    </Link>
                                </p>
                            </div>
                        </>
                    )}
                </div>

                {/* Mention sécurité */}
                <p className="mt-5 text-xs text-center text-white/20">
                    Réinitialisation sécurisée · Youth Computing © 2025
                </p>
            </motion.div>
        </div>
    );
}