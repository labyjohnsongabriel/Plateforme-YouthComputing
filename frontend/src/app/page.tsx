// app/page.tsx
'use client'

import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, Users, BookOpen, Award, Calendar, Star, Sparkles,
  Globe, Heart, Lightbulb, Clock, TrendingUp, CheckCircle,
  AlertCircle, RefreshCw, MapPin, Play, ChevronRight, Shield,
  Zap, Target, Menu, X, Mail, Phone, ExternalLink, Crown,
  Building2, Code, GraduationCap, UserCheck, Activity,
  Gift, Tag, BadgePercent, CreditCard
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import api from '@/services/http/api'
import { Navbar } from '@/components/layout/Navbar/Navbar'
import { Footer } from '@/components/layout/Footer'
import { teamMembersService } from '@/services/team.service'
import { formationsService } from '@/services/formations.service'
import { dashboardService } from '@/services/dashboard.service'
import type { TeamMember } from '@/types/team.types'
import type { Formation } from '@/types/formation.types'

/* ══════════════════════════════════════════════════════════
   TYPES
══════════════════════════════════════════════════════════ */
interface Stat {
  icon: any
  value: number
  label: string
  description: string
  trend?: number
  accent: string
}

interface Partner {
  id: string
  name: string
  logo: string
  description: string
  website?: string
  type: 'principal' | 'technique' | 'financier'
}

interface DashboardStats {
  totalMembers: number
  totalCourses: number
  totalBeneficiaries: number
  totalEvents: number
  satisfactionRate: number
}

/* ══════════════════════════════════════════════════════════
   CONSTANTES - COULEURS (THÈME CLAIR)
   Le rouge de marque (#F13544) est conservé comme accent.
   Les fonds sombres deviennent blancs / gris très clair,
   et les textes passent du blanc au bleu marine foncé.
   Le Hero et le CTA gardent volontairement un bandeau sombre
   indépendant (scrim sur photo) pour rester lisibles et
   garder un point de contraste fort sur la page.
══════════════════════════════════════════════════════════ */
const C = {
  bg:      '#FFFFFF',
  bgLight: '#F4F6FC',
  panel:   '#FFFFFF',
  panelAlt:'#F6F7FC',
  primary: '#0B1130',
  accent:  '#F13544',
  text:    '#0B1130',
  muted:   '#5B6690',
  faint:   '#C7CCE3',
  border:  'rgba(241,53,68,0.18)',
  gradient: 'linear-gradient(135deg, #0B1130, #F13544)',
}

// Bandeau sombre indépendant du thème, utilisé sur les sections avec photo
// (Hero, CTA) pour garder le texte blanc lisible.
const SCRIM = 'rgba(9,14,38,0.92)'
const SCRIM_SOFT = 'rgba(9,14,38,0.55)'

const FALLBACK_STATS: Stat[] = [
  { icon: Users,    value: 19,   label: 'Membres actifs',  description: 'Communauté dynamique',    trend: 32, accent: C.accent },
  { icon: BookOpen, value: 50,   label: 'Formations',       description: 'Programmes certifiants',  trend: 15, accent: C.accent },
  { icon: Award,    value: 1000, label: 'Bénéficiaires',   description: 'Vies transformées',       trend: 28, accent: C.accent },
  { icon: Calendar, value: 30,   label: 'Événements',      description: 'Rencontres & ateliers',   trend: 12, accent: C.accent },
]

const FALLBACK_PARTNERS: Partner[] = [
  { id: '1', name: 'UNESCO', logo: '🏛️', description: 'Partenaire éducatif', type: 'principal', website: 'https://www.unesco.org' },
  { id: '2', name: 'Orange', logo: '🧡', description: 'Partenaire technologique', type: 'technique', website: 'https://www.orange.mg' },
  { id: '3', name: 'USAID', logo: '🇺🇸', description: 'Partenaire institutionnel', type: 'financier', website: 'https://www.usaid.gov' },
  { id: '4', name: 'Telma', logo: '📱', description: 'Infrastructure réseau', type: 'technique', website: 'https://www.telma.mg' },
  { id: '5', name: 'BNI', logo: '🏦', description: 'Partenaire financier', type: 'financier', website: 'https://www.bni.mg' },
  { id: '6', name: 'GIZ', logo: '🇩🇪', description: 'Coopération technique', type: 'principal', website: 'https://www.giz.de' },
]

const VALUES = [
  { title: 'Inclusion numérique', desc: "Rendre le numérique accessible à tous — sans distinction d'âge, de genre ou de niveau d'étude.", icon: Globe, accent: C.accent },
  { title: 'Innovation & excellence', desc: 'Former aux technologies les plus récentes pour rester à la pointe du marché mondial.', icon: Lightbulb, accent: C.accent },
  { title: 'Solidarité & entraide', desc: 'Bâtir une communauté de partage où chacun contribue et grandit ensemble.', icon: Heart, accent: C.accent },
]

/* ══════════════════════════════════════════════════════════
   HELPERS POUR LES PRIX
══════════════════════════════════════════════════════════ */

const formatPrice = (price: number | undefined, currency?: string): string => {
  if (!price || price === 0) return 'Gratuit'
  const curr = currency?.toUpperCase() || 'MGA'
  switch(curr) {
    case 'MGA':
    case 'AR':
      return `${price.toLocaleString('fr-MG')} Ar`
    case 'EUR':
      return `${price.toLocaleString('fr-FR')} €`
    case 'USD':
      return `$${price.toLocaleString('en-US')}`
    default:
      return `${price.toLocaleString()} ${curr}`
  }
}

const getFormationPrice = (formation: Formation): { price: number; currency: string; isFree: boolean; discount?: number } => {
  if (!formation) return { price: 0, currency: 'MGA', isFree: true }

  // Structure avec price.amount
  if (formation.price && typeof formation.price === 'object') {
    const price = formation.price.amount || 0
    const currency = formation.price.currency || 'MGA'
    const isFree = formation.price.isFree || price === 0
    const discount = formation.price.discountedPrice
    return { price, currency, isFree, discount }
  }

  // Structure directe
  const price = typeof formation.price === 'number' ? formation.price : 0
  const currency = formation.currency || 'MGA'
  const isFree = price === 0
  const discount = formation.discountedPrice
  return { price, currency, isFree, discount }
}

/* ══════════════════════════════════════════════════════════
   COMPOSANTS
══════════════════════════════════════════════════════════ */

// ── CountUp ──
function CountUp({ to, duration = 2 }: { to: number; duration?: number }) {
  const [n, setN] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })

  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = to / (duration * 60)
    const interval = setInterval(() => {
      start += step
      if (start >= to) {
        setN(to)
        clearInterval(interval)
      } else {
        setN(Math.floor(start))
      }
    }, 1000 / 60)
    return () => clearInterval(interval)
  }, [inView, to, duration])

  return <span ref={ref}>{n.toLocaleString()}</span>
}

// ── Loading Screen ──
const LoadingScreen = () => (
  <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ textAlign: 'center' }}>
      <div style={{ position: 'relative', width: 64, height: 64, margin: '0 auto 20px' }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${C.faint}` }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          border: `3px solid transparent`,
          borderTopColor: C.accent,
          borderRightColor: C.accent,
          animation: 'spin 1s linear infinite'
        }} />
      </div>
      <p style={{ color: C.muted, fontSize: 14 }}>Chargement…</p>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  </div>
)

// ── Error Screen ──
const ErrorScreen = ({ msg, onRetry }: { msg: string; onRetry: () => void }) => (
  <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <div style={{ textAlign: 'center', maxWidth: 360 }}>
      <AlertCircle size={48} color={C.accent} style={{ margin: '0 auto 16px' }} />
      <h3 style={{ color: C.text, marginBottom: 8 }}>Erreur de chargement</h3>
      <p style={{ color: C.muted, fontSize: 14, marginBottom: 20 }}>{msg}</p>
      <button
        onClick={onRetry}
        style={{
          background: C.accent,
          color: '#fff',
          border: 'none',
          borderRadius: 10,
          padding: '10px 24px',
          cursor: 'pointer',
          fontWeight: 600
        }}
      >
        <RefreshCw size={14} style={{ marginRight: 6, verticalAlign: 'middle' }} />
        Réessayer
      </button>
    </div>
  </div>
)

// ── Hero Section ──
// Garde un bandeau sombre (scrim) sur la photo pour la lisibilité du texte
// blanc, même si le reste du site est désormais en thème clair.
function Hero({ stats }: { stats: Stat[] }) {
  const { scrollYProgress } = useScroll()
  const y = useTransform(scrollYProgress, [0, 0.4], [0, -120])
  const imgScale = useTransform(scrollYProgress, [0, 0.4], [1, 1.12])

  return (
    <section style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', background: C.bg }}>
      <motion.div style={{ position: 'absolute', inset: 0, scale: imgScale }}>
        <img
          src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=1800&q=80&auto=format"
          alt="Étudiants Youth Computing"
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 20%' }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(100deg, ${SCRIM} 32%, ${SCRIM_SOFT} 60%, rgba(9,14,38,0.08) 100%)`
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(0deg, ${C.bg} 0%, transparent 16%)`
        }} />
        <div style={{
          position: 'absolute',
          left: -200,
          top: '20%',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${C.accent}22 0%, transparent 70%)`,
          pointerEvents: 'none'
        }} />
      </motion.div>

      <motion.div
        style={{
          y,
          position: 'relative',
          zIndex: 2,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          padding: '100px max(1.5rem, calc((100vw - 1280px)/2)) 60px'
        }}
      >
        <div style={{ maxWidth: 680 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              marginBottom: 28,
              padding: '8px 16px',
              background: 'rgba(241,53,68,0.18)',
              border: `1px solid rgba(241,53,68,0.35)`,
              borderRadius: 999,
              backdropFilter: 'blur(10px)'
            }}
          >
            <div style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: C.accent,
              animation: 'pulse 2s infinite'
            }} />
            <span style={{ color: '#FF6B78', fontSize: 12, fontWeight: 700, letterSpacing: 1 }}>
              PROGRAMME CERTIFIÉ UNESCO
            </span>
            <Sparkles size={12} color="#FF6B78" />
            <style>{`@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.5;transform:scale(1.4)}}`}</style>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            style={{
              fontSize: 'clamp(2.8rem, 5.5vw, 5rem)',
              fontWeight: 900,
              lineHeight: 1.05,
              marginBottom: 24,
              letterSpacing: -1
            }}
          >
            <span style={{ color: '#FFFFFF' }}>Promouvoir</span>
            <br />
            <span style={{
              background: `linear-gradient(135deg, ${C.accent}, #FF8A65)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              l'inclusion numérique
            </span>
            <br />
            <span style={{ color: '#FFFFFF' }}>à Madagascar</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            style={{
              fontSize: 'clamp(1rem, 1.8vw, 1.2rem)',
              color: 'rgba(255,255,255,0.82)',
              lineHeight: 1.75,
              maxWidth: 520,
              marginBottom: 40
            }}
          >
            Youth Computing forme et accompagne les jeunes, les femmes et les personnes vulnérables
            dans l'utilisation des technologies numériques — pour un avenir inclusif et durable.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 56 }}
          >
            <Link href="/formations" style={{ textDecoration: 'none' }}>
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: `0 12px 40px ${C.accent}55` }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  background: C.accent,
                  color: '#fff',
                  border: 'none',
                  borderRadius: 14,
                  padding: '15px 30px',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: `0 6px 28px ${C.accent}44`,
                }}
              >
                Découvrir nos formations
                <ArrowRight size={18} />
              </motion.button>
            </Link>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => document.getElementById('programs')?.scrollIntoView({ behavior: 'smooth' })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'rgba(255,255,255,0.10)',
                backdropFilter: 'blur(10px)',
                color: '#FFFFFF',
                border: `1px solid rgba(255,255,255,0.25)`,
                borderRadius: 14,
                padding: '15px 28px',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Play size={16} style={{ fill: '#FFFFFF' }} />
              Voir nos programmes
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.75 }}
            style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}
          >
            {stats.map(s => (
              <div key={s.label}>
                <div style={{ fontSize: '1.75rem', fontWeight: 900, color: '#fff' }}>
                  <CountUp to={s.value} />+
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 10, 0] }}
        transition={{ duration: 1.8, repeat: Infinity }}
        style={{
          position: 'absolute',
          bottom: 32,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
          cursor: 'pointer'
        }}
        onClick={() => document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' })}
      >
        <div style={{
          width: 28,
          height: 44,
          border: `1.5px solid rgba(255,255,255,0.35)`,
          borderRadius: 14,
          display: 'flex',
          justifyContent: 'center',
          paddingTop: 6
        }}>
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
            style={{ width: 3, height: 8, background: 'rgba(255,255,255,0.7)', borderRadius: 2 }}
          />
        </div>
      </motion.div>
    </section>
  )
}

// ── Stats Section ──
function StatsSection({ stats, dashStats, members }: { stats: Stat[]; dashStats: DashboardStats | null; members: TeamMember[] }) {
  const activeMembers = members.filter(m => m.isActive).length

  return (
    <section
      id="stats"
      style={{
        padding: '80px max(1.5rem, calc((100vw - 1280px)/2))',
        background: `linear-gradient(180deg, ${C.bg}, ${C.bgLight})`
      }}
    >
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px,1fr))',
        gap: 20,
        maxWidth: 1280,
        margin: '0 auto'
      }}>
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            whileHover={{ y: -6, transition: { duration: 0.25 } }}
            style={{
              background: C.panelAlt,
              border: `1px solid ${C.border}`,
              borderRadius: 20,
              padding: '28px 24px',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(11,17,48,0.05)'
            }}
          >
            <div style={{
              position: 'absolute',
              top: -20,
              right: -20,
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: `${C.accent}12`,
              pointerEvents: 'none'
            }} />
            <div style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              marginBottom: 20,
              background: `${C.accent}18`,
              border: `1px solid ${C.accent}33`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <s.icon size={24} color={C.accent} />
            </div>
            <div style={{ fontSize: '2.4rem', fontWeight: 900, color: C.text, lineHeight: 1 }}>
              <CountUp to={s.value} />+
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.text, marginTop: 6 }}>{s.label}</div>
            <div style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>{s.description}</div>
            {s.trend && (
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                marginTop: 12,
                padding: '3px 10px',
                background: `${C.accent}15`,
                border: `1px solid ${C.accent}30`,
                borderRadius: 999
              }}>
                <TrendingUp size={11} color={C.accent} />
                <span style={{ fontSize: 11, color: C.accent, fontWeight: 700 }}>+{s.trend}% cette année</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Membres actifs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{
          maxWidth: 420,
          margin: '40px auto 0',
          background: C.panelAlt,
          border: `1px solid ${C.border}`,
          borderRadius: 16,
          padding: 24,
          boxShadow: '0 4px 20px rgba(11,17,48,0.05)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
          <span style={{ fontSize: 13, color: C.muted, fontWeight: 600 }}>Membres actifs Y2C</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: C.accent }}>{activeMembers} / {members.length}</span>
        </div>
        <div style={{ height: 6, borderRadius: 999, background: C.faint, overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${members.length > 0 ? (activeMembers / members.length) * 100 : 0}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.3 }}
            style={{
              height: '100%',
              borderRadius: 999,
              background: `linear-gradient(90deg, ${C.accent}, ${C.accent})`
            }}
          />
        </div>
        <div style={{ fontSize: 11, color: C.muted, marginTop: 8, textAlign: 'center' }}>
          {activeMembers} membres actifs sur {members.length} au total
        </div>
      </motion.div>
    </section>
  )
}

// ── About Section ──
function AboutSection() {
  const milestones = [
    { year: '2016', label: 'Fondation de Youth Computing', icon: Sparkles },
    { year: '2018', label: 'Partenariat UNESCO signé', icon: Shield },
    { year: '2021', label: '1 000e bénéficiaire formé', icon: Award },
    { year: '2024', label: 'Expansion nationale (12 villes)', icon: Globe },
  ]

  return (
    <section
      id="about"
      style={{
        padding: '100px max(1.5rem, calc((100vw - 1280px)/2))',
        background: C.panel,
        overflow: 'hidden'
      }}
    >
      <div style={{
        maxWidth: 1280,
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 80,
        alignItems: 'center'
      }}>
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          style={{ position: 'relative', minHeight: 520 }}
        >
          <div style={{ borderRadius: 24, overflow: 'hidden', boxShadow: `0 24px 48px rgba(11,17,48,0.14)` }}>
            <img
              src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&q=80&auto=format"
              alt="Formation informatique à Madagascar"
              style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block' }}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            style={{
              position: 'absolute',
              bottom: -30,
              right: -30,
              width: 200,
              height: 150,
              borderRadius: 16,
              overflow: 'hidden',
              border: `3px solid ${C.panel}`,
              boxShadow: `0 16px 32px rgba(11,17,48,0.16)`
            }}
          >
            <img
              src="https://images.unsplash.com/photo-1581092795360-fd1ca04f0952?w=400&q=80&auto=format"
              alt="Apprenants en action"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.5 }}
            animate={{ y: [0, -6, 0] }}
            style={{
              position: 'absolute',
              top: 24,
              left: -20,
              background: C.panelAlt,
              border: `1px solid ${C.border}`,
              borderRadius: 16,
              padding: '14px 20px',
              backdropFilter: 'blur(10px)',
              boxShadow: `0 8px 24px rgba(11,17,48,0.12)`
            }}
          >
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 4, fontWeight: 600 }}>CERTIFIÉ PAR</div>
            <div style={{ fontSize: 16, fontWeight: 900, color: C.text }}>UNESCO</div>
            <div style={{ fontSize: 11, color: C.accent, marginTop: 2 }}>Programme officiel</div>
          </motion.div>

          <div style={{
            position: 'absolute',
            left: 0,
            top: '20%',
            width: 4,
            height: '60%',
            background: `linear-gradient(180deg, transparent, ${C.accent}, ${C.accent}, transparent)`,
            borderRadius: 4
          }} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.1 }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 20,
            padding: '5px 14px',
            background: `${C.accent}18`,
            border: `1px solid ${C.accent}33`,
            borderRadius: 999
          }}>
            <span style={{ fontSize: 11, color: C.accent, fontWeight: 700, letterSpacing: 1 }}>À PROPOS</span>
          </div>

          <h2 style={{
            fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)',
            fontWeight: 900,
            lineHeight: 1.15,
            marginBottom: 20,
            color: C.text,
            letterSpacing: -0.5
          }}>
            Une mission,<br />
            <span style={{
              background: `linear-gradient(135deg, ${C.accent}, ${C.accent})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              un impact réel
            </span>
          </h2>

          <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.8, marginBottom: 32 }}>
            Youth Computing est une association malgache fondée en 2016, dédiée à la promotion
            de la culture numérique et au renforcement des capacités technologiques des populations
            les plus vulnérables — jeunes déscolarisés, femmes en milieu rural, personnes handicapées.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 36 }}>
            {VALUES.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  background: `${v.accent}18`,
                  border: `1px solid ${v.accent}33`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <v.icon size={20} color={v.accent} />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.text, marginBottom: 4 }}>{v.title}</div>
                  <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>{v.desc}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 28 }}>
            <div style={{ fontSize: 12, color: C.muted, fontWeight: 700, marginBottom: 16, letterSpacing: 0.8 }}>
              NOS JALONS
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {milestones.map((m, i) => (
                <motion.div
                  key={m.year}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  style={{ display: 'flex', alignItems: 'center', gap: 14 }}
                >
                  <div style={{ width: 52, flexShrink: 0 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, color: C.accent }}>{m.year}</span>
                  </div>
                  <div style={{ width: 1, height: 16, background: C.border }} />
                  <m.icon size={14} color={C.muted} style={{ flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: C.muted }}>{m.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

// ── Programs Section avec prix corrigés ──
function ProgramsSection({ programs }: { programs: Formation[] }) {
  return (
    <section
      id="programs"
      style={{
        padding: '100px max(1.5rem, calc((100vw - 1280px)/2))',
        background: C.bg
      }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 60 }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 16,
            padding: '5px 14px',
            background: `${C.accent}18`,
            border: `1px solid ${C.accent}33`,
            borderRadius: 999
          }}>
            <span style={{ fontSize: 11, color: C.accent, fontWeight: 700, letterSpacing: 1 }}>NOS FORMATIONS</span>
          </div>
          <h2 style={{
            fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)',
            fontWeight: 900,
            color: C.text,
            marginBottom: 16,
            letterSpacing: -0.5
          }}>
            Des programmes conçus<br />
            <span style={{
              background: `linear-gradient(135deg, ${C.accent}, ${C.accent})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              pour le marché réel
            </span>
          </h2>
          <p style={{ fontSize: 15, color: C.muted, maxWidth: 520, margin: '0 auto', lineHeight: 1.7 }}>
            Chaque formation est co-construite avec des entreprises partenaires pour garantir une insertion professionnelle rapide.
          </p>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))',
          gap: 24
        }}>
          {programs.slice(0, 4).map((p, i) => {
            const { price, currency, isFree, discount } = getFormationPrice(p)
            const hasDiscount = discount && discount < price && discount > 0 && !isFree
            const displayPrice = hasDiscount ? discount : price
            const studentsCount = p.stats?.students || p.studentsCount || 0
            const duration = p.duration || '6 mois'
            const level = p.level || 'Débutant'

            return (
              <motion.div
                key={p._id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -8, transition: { duration: 0.25 } }}
              >
                <Link href={`/formations/${p.slug || p._id}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: C.panelAlt,
                    border: `1px solid ${C.border}`,
                    borderRadius: 22,
                    padding: 28,
                    height: '100%',
                    position: 'relative',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'border-color 0.3s, box-shadow 0.3s',
                    boxShadow: '0 4px 20px rgba(11,17,48,0.05)'
                  }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = C.accent + '55')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}
                  >
                    <div style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 3,
                      background: `linear-gradient(90deg, transparent, ${C.accent}, transparent)`,
                      opacity: 0.6
                    }} />

                    {/* Badge PROMO */}
                    {hasDiscount && (
                      <div style={{
                        position: 'absolute',
                        top: 16,
                        right: 16,
                        zIndex: 10
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '4px 12px',
                          background: C.accent,
                          color: '#fff',
                          borderRadius: 999,
                          fontSize: 11,
                          fontWeight: 700
                        }}>
                          <BadgePercent size={14} />
                          -{Math.round((1 - (displayPrice || 0) / price) * 100)}%
                        </div>
                      </div>
                    )}

                    <div style={{ fontSize: 40, marginBottom: 20 }}>💻</div>
                    <h3 style={{ fontSize: 18, fontWeight: 800, color: C.text, marginBottom: 8 }}>{p.title}</h3>
                    <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, marginBottom: 20, minHeight: 52 }}>
                      {p.shortDescription || p.description?.substring(0, 120) || 'Formation certifiante'}
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Clock size={13} color={C.muted} />
                        <span style={{ fontSize: 12, color: C.muted }}>{duration}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <TrendingUp size={13} color={C.muted} />
                        <span style={{ fontSize: 12, color: C.muted }}>{level}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Users size={13} color={C.muted} />
                        <span style={{ fontSize: 12, color: C.muted }}>{studentsCount} étudiants inscrits</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{
                        padding: '5px 12px',
                        background: `${C.accent}18`,
                        border: `1px solid ${C.accent}33`,
                        borderRadius: 8
                      }}>
                        <span style={{ fontSize: 13, fontWeight: 800, color: C.accent }}>
                          {isFree ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Gift size={14} /> Gratuit
                            </span>
                          ) : (
                            formatPrice(displayPrice, currency)
                          )}
                        </span>
                        {hasDiscount && (
                          <span style={{
                            display: 'block',
                            fontSize: 11,
                            color: C.faint,
                            textDecoration: 'line-through'
                          }}>
                            {formatPrice(price, currency)}
                          </span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: C.accent, fontSize: 12, fontWeight: 700 }}>
                        En savoir plus <ArrowRight size={13} />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginTop: 44 }}
        >
          <Link href="/formations" style={{ textDecoration: 'none' }}>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'transparent',
                border: `1px solid ${C.border}`,
                color: C.text,
                borderRadius: 12,
                padding: '13px 28px',
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={e => (e.currentTarget.style.borderColor = C.accent + '88')}
              onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}
            >
              Voir toutes les formations <ChevronRight size={16} />
            </motion.button>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

// ── Partners Section ──
function PartnersSection({ partners }: { partners: Partner[] }) {
  const typeLabel: Record<string, string> = {
    principal: 'Partenaire principal',
    technique: 'Partenaire technologique',
    financier: 'Partenaire financier'
  }

  return (
    <section style={{
      padding: '80px max(1.5rem, calc((100vw - 1280px)/2))',
      background: C.bg
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 52 }}
        >
          <h3 style={{
            fontSize: 'clamp(1.4rem, 2.5vw, 2rem)',
            fontWeight: 900,
            color: C.text,
            marginBottom: 10
          }}>
            Nos partenaires
          </h3>
          <p style={{ fontSize: 14, color: C.muted }}>
            Ils nous accompagnent et nous font confiance depuis des années
          </p>
        </motion.div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 20 }}>
          {partners.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.85 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.08, y: -4, transition: { duration: 0.2 } }}
              onClick={() => p.website && window.open(p.website, '_blank')}
              style={{ cursor: p.website ? 'pointer' : 'default', textAlign: 'center' }}
            >
              <div style={{
                width: 130,
                height: 72,
                borderRadius: 14,
                overflow: 'hidden',
                background: C.panelAlt,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid rgba(11,17,48,0.08)`,
                boxShadow: '0 4px 16px rgba(11,17,48,0.08)',
                fontSize: 32,
              }}>
                {p.logo}
              </div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 8, maxWidth: 130 }}>
                {typeLabel[p.type]}
              </div>
            </motion.div>
          ))}
        </div>

        <div style={{
          height: 1,
          background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`,
          marginTop: 60
        }} />
      </div>
    </section>
  )
}

// ── CTA Section ──
// Bandeau volontairement saturé/sombre (accent) qui reste le point de
// contraste fort de la page, indépendant du fond blanc du reste du site.
function CTASection() {
  return (
    <section style={{
      position: 'relative',
      overflow: 'hidden',
      padding: '120px max(1.5rem, calc((100vw - 1280px)/2))'
    }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        <img
          src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=1600&q=60&auto=format"
          alt=""
          aria-hidden
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 40%' }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: `linear-gradient(135deg, ${SCRIM} 0%, ${C.accent}dd 100%)`
        }} />
      </div>

      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.06,
        backgroundImage: `radial-gradient(circle, #fff 1px, transparent 1px)`,
        backgroundSize: '32px 32px'
      }} />

      <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', textAlign: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 24,
            padding: '7px 18px',
            background: 'rgba(255,255,255,0.15)',
            borderRadius: 999,
            backdropFilter: 'blur(10px)'
          }}>
            <Zap size={14} color="#fff" />
            <span style={{ fontSize: 12, color: '#fff', fontWeight: 700, letterSpacing: 0.8 }}>
              REJOIGNEZ NOTRE COMMUNAUTÉ
            </span>
          </div>

          <h2 style={{
            fontSize: 'clamp(2rem, 4.5vw, 3.5rem)',
            fontWeight: 900,
            color: '#fff',
            lineHeight: 1.1,
            marginBottom: 20,
            letterSpacing: -0.8
          }}>
            Prêt à démarrer votre<br />voyage numérique ?
          </h2>

          <p style={{
            fontSize: 'clamp(0.95rem, 1.8vw, 1.15rem)',
            color: 'rgba(255,255,255,0.85)',
            maxWidth: 520,
            margin: '0 auto 40px',
            lineHeight: 1.7
          }}>
            Rejoignez Youth Computing dès aujourd'hui et transformez votre avenir grâce à nos formations certifiantes — accessibles à tous, gratuitement.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/communaute" style={{ textDecoration: 'none' }}>
              <motion.button
                whileHover={{ scale: 1.04, boxShadow: '0 12px 40px rgba(255,255,255,0.3)' }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  background: '#fff',
                  color: C.text,
                  border: 'none',
                  borderRadius: 14,
                  padding: '15px 32px',
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: 'pointer',
                }}
              >
                Devenir membre gratuitement <ArrowRight size={18} />
              </motion.button>
            </Link>
            <Link href="/contact" style={{ textDecoration: 'none' }}>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  background: 'transparent',
                  border: '2px solid rgba(255,255,255,0.4)',
                  color: '#fff',
                  borderRadius: 14,
                  padding: '15px 28px',
                  fontSize: 15,
                  fontWeight: 700,
                  cursor: 'pointer',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <Mail size={16} /> Nous contacter
              </motion.button>
            </Link>
          </div>

          <div style={{ display: 'flex', gap: 28, justifyContent: 'center', marginTop: 48, flexWrap: 'wrap' }}>
            {[
              { icon: Shield, label: 'Programme certifié UNESCO' },
              { icon: Users, label: '19+ membres actifs' },
              { icon: CheckCircle, label: '100% gratuit pour tous' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon size={15} color="rgba(255,255,255,0.85)" />
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{label}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ══════════════════════════════════════════════════════════
   PAGE PRINCIPALE
══════════════════════════════════════════════════════════ */
export default function HomePage() {
  const [scrolled, setScrolled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<Stat[]>(FALLBACK_STATS)
  const [programs, setPrograms] = useState<Formation[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [partners, setPartners] = useState<Partner[]>(FALLBACK_PARTNERS)
  const [dashStats, setDashStats] = useState<DashboardStats | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      // Charger les membres Y2C
      let membersData: TeamMember[] = []
      try {
        const membersResponse = await teamMembersService.getTeamMembers({ limit: 100 })
        membersData = membersResponse.data || []
        setMembers(membersData)
      } catch (e) {
        console.warn('Erreur chargement membres:', e)
      }

      // Charger les formations
      let programsData: Formation[] = []
      try {
        const programsResponse = await formationsService.getFormations({ limit: 4, isPublished: true })
        programsData = programsResponse.data || []
        setPrograms(programsData)
      } catch (e) {
        console.warn('Erreur chargement formations:', e)
      }

      // Charger les stats du dashboard
      let dashboardStats: DashboardStats | null = null
      try {
        const statsData = await dashboardService.getStats()
        dashboardStats = statsData
        setDashStats(statsData)
      } catch (e) {
        console.warn('Erreur chargement stats:', e)
      }

      // Mettre à jour les statistiques avec les données réelles
      const activeMembers = membersData.filter(m => m.isActive).length
      const totalMembers = membersData.length || 19
      const totalCourses = programsData.length || 50
      const totalBeneficiaries = dashboardStats?.totalBeneficiaries || 1000
      const totalEvents = dashboardStats?.totalEvents || 30

      setStats([
        { icon: Users, value: totalMembers, label: 'Membres actifs', description: `${activeMembers} actifs sur ${totalMembers}`, trend: 32, accent: C.accent },
        { icon: BookOpen, value: totalCourses, label: 'Formations', description: 'Programmes certifiants', trend: 15, accent: C.accent },
        { icon: Award, value: totalBeneficiaries, label: 'Bénéficiaires', description: 'Vies transformées', trend: 28, accent: C.accent },
        { icon: Calendar, value: totalEvents, label: 'Événements', description: 'Rencontres & ateliers', trend: 12, accent: C.accent },
      ])

    } catch (error) {
      console.error('Erreur chargement données:', error)
      setError('Impossible de charger les données')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  if (loading) return <LoadingScreen />
  if (error) return <ErrorScreen msg={error} onRetry={loadData} />

  return (
    <div style={{
      background: C.bg,
      minHeight: '100vh',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif'
    }}>
      <Navbar scrolled={scrolled} />
      <Hero stats={stats} />
      <StatsSection stats={stats} dashStats={dashStats} members={members} />
      <AboutSection />
      <ProgramsSection programs={programs} />
      <PartnersSection partners={partners} />
      <CTASection />
      <Footer />
    </div>
  )
}