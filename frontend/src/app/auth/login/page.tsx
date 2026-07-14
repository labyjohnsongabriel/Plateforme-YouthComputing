// src/app/auth/login/page.tsx
'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading: authLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [focused, setFocused] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const user = await login(formData.email, formData.password);

      console.log('User after login:', user);

      // Redirection selon le rôle
      if (user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'editor') {
        router.replace('/admin/dashboard');
      } else {
        router.replace('/');
      }
    } catch (err: any) {
      setError(err?.message || 'Email ou mot de passe incorrect.');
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
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#F13544]/60 to-transparent" />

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
              <h1 className="text-3xl font-bold tracking-tight text-white">Bon retour !</h1>
              <p className="mt-2 text-base text-white/50">
                Connectez-vous à votre espace{' '}
                <span className="text-[#F13544] font-semibold">Youth Computing</span>
              </p>
            </motion.div>
          </div>

          <div className="px-10 py-8">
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
                  ${focused === 'email'
                    ? 'border-[#F13544]/60 bg-[#F13544]/5 shadow-[0_0_0_3px_rgba(241,53,68,0.10)]'
                    : 'border-white/10 bg-white/[0.05] hover:border-white/20'}
                `}>
                  <Mail className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                  <input
                    type="email"
                    placeholder="votre@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    onFocus={() => setFocused('email')}
                    onBlur={() => setFocused(null)}
                    className="w-full px-4 py-3.5 text-sm text-white bg-transparent outline-none placeholder-white/20"
                    required
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold tracking-widest uppercase text-white/40">
                    Mot de passe
                  </label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-medium text-[#F13544]/80 hover:text-[#F13544] transition-colors"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
                <div className={`
                  relative flex items-center rounded-xl border transition-all duration-200
                  ${focused === 'password'
                    ? 'border-[#F13544]/60 bg-[#F13544]/5 shadow-[0_0_0_3px_rgba(241,53,68,0.10)]'
                    : 'border-white/10 bg-white/[0.05] hover:border-white/20'}
                `}>
                  <Lock className="w-4 h-4 ml-4 shrink-0 text-white/30" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    onFocus={() => setFocused('password')}
                    onBlur={() => setFocused(null)}
                    className="w-full px-4 py-3.5 text-sm text-white bg-transparent outline-none placeholder-white/20"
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
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-2"
              >
                <input
                  type="checkbox"
                  id="remember"
                  className="h-4 w-4 rounded border-white/20 bg-white/10 accent-[#F13544] cursor-pointer"
                />
                <label htmlFor="remember" className="text-sm cursor-pointer select-none text-white/40">
                  Se souvenir de moi
                </label>
              </motion.div>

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

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
              >
                <button
                  type="submit"
                  disabled={isLoading || authLoading}
                  className="
                    relative w-full flex items-center justify-center gap-2
                    px-6 py-4 mt-2 rounded-xl overflow-hidden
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
                      Connexion en cours...
                    </span>
                  ) : (
                    <>
                      Se connecter
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                  <span className="absolute inset-0 transition-transform duration-700 -translate-x-full skew-x-12 bg-white/10 group-hover:translate-x-full" />
                </button>
              </motion.div>
            </form>

            <div className="flex items-center gap-4 my-7">
              <div className="flex-1 h-px bg-white/8" />
              <span className="text-xs font-medium text-white/25">ou</span>
              <div className="flex-1 h-px bg-white/8" />
            </div>

            <p className="text-sm text-center text-white/40">
              Pas encore de compte ?{' '}
              <Link
                href="/auth/register"
                className="font-bold text-white hover:text-[#F13544] transition-colors"
              >
                S'inscrire gratuitement →
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-5 text-xs text-center text-white/20">
          Connexion sécurisée · Youth Computing © 2025
        </p>
      </motion.div>
    </div>
  );
}