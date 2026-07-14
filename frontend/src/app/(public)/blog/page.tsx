'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
    Search,
    Tag,
    Clock,
    Heart,
    MessageCircle,
    Sparkles,
    TrendingUp,
    BookOpen,
    X,
    Loader2,
    Eye,
    ArrowRight,
    Flame,
    Rss,
    ChevronRight,
} from 'lucide-react'
import { articlesService } from '@/services/articles.service'
import type { Article } from '@/types/article.types'
import { formatDate, formatReadTime } from '@/lib/utils'
import toast from 'react-hot-toast'

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const T = {
    // Brand palette
    crimson:    '#D92B3A',
    crimsonDim: '#B02230',
    navy:       '#05103A',
    navyMid:    '#0C1E5B',
    slate:      '#F1F4FB',
    bone:       '#FAFBFE',
    // Neutrals
    ink:        '#0F1521',
    muted:      '#6B7A99',
    line:       '#E4E9F4',
    // Category map
    categories: {
        actualite:  { label: 'Actualité',   fg: '#0369A1', bg: '#E0F2FE' },
        evenement:  { label: 'Événement',   fg: '#6D28D9', bg: '#EDE9FE' },
        ressource:  { label: 'Ressource',   fg: '#047857', bg: '#D1FAE5' },
        tutoriel:   { label: 'Tutoriel',    fg: '#B45309', bg: '#FEF3C7' },
        annonce:    { label: 'Annonce',     fg: '#BE185D', bg: '#FCE7F3' },
        formation:  { label: 'Formation',   fg: '#1D4ED8', bg: '#DBEAFE' },
        communaute: { label: 'Communauté',  fg: '#15803D', bg: '#DCFCE7' },
        Conseils:   { label: 'Conseils',    fg: '#1D4ED8', bg: '#DBEAFE' },
        Tech:       { label: 'Tech',        fg: '#6D28D9', bg: '#EDE9FE' },
        Témoignage: { label: 'Témoignage',  fg: '#047857', bg: '#D1FAE5' },
        Carrière:   { label: 'Carrière',    fg: '#B45309', bg: '#FEF3C7' },
        autre:      { label: 'Autre',       fg: '#4B5563', bg: '#F3F4F6' },
    } as Record<string, { label: string; fg: string; bg: string }>,
}

const getCat = (key: string) =>
    T.categories[key] ?? { label: key, fg: '#4B5563', bg: '#F3F4F6' }

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const getCategoriesWithCount = (articles: Article[]) => {
    const counts = articles.reduce((acc, a) => {
        acc[a.category] = (acc[a.category] || 0) + 1
        return acc
    }, {} as Record<string, number>)
    return [
        { key: 'all', label: 'Tous', count: articles.length },
        ...Object.entries(counts).map(([key, count]) => ({
            key,
            label: getCat(key).label,
            count,
        })),
    ]
}

const getPopularTags = (articles: Article[], limit = 12) => {
    const counts = articles.reduce((acc, a) => {
        a.tags?.forEach(t => { acc[t] = (acc[t] || 0) + 1 })
        return acc
    }, {} as Record<string, number>)
    return Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([tag, count]) => ({ tag, count }))
}

// ─── ANIMATIONS ───────────────────────────────────────────────────────────────
const fadeUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}
const stagger = { animate: { transition: { staggerChildren: 0.07 } } }

// ─── CATEGORY BADGE ───────────────────────────────────────────────────────────
function CategoryBadge({ category }: { category: string }) {
    const { label, fg, bg } = getCat(category)
    return (
        <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold tracking-wide uppercase"
            style={{ color: fg, backgroundColor: bg, letterSpacing: '0.06em' }}
        >
            {label}
        </span>
    )
}

// ─── ARTICLE CARD ─────────────────────────────────────────────────────────────
function ArticleCard({ article }: { article: Article }) {
    const cat = getCat(article.category)
    const initials = `${article.author?.firstName?.charAt(0) ?? ''}${article.author?.lastName?.charAt(0) ?? ''}`

    return (
        <motion.article variants={fadeUp} className="h-full">
            <Link href={`/blog/${article.slug}`} className="group flex flex-col h-full">
                <div className="flex flex-col h-full bg-white rounded-2xl overflow-hidden border border-[#E4E9F4] hover:border-[#C5CDE6] hover:shadow-[0_8px_40px_rgba(5,16,58,0.10)] transition-all duration-300">

                    {/* ── Thumbnail ── */}
                    <div
                        className="relative h-[188px] flex-shrink-0 flex items-end justify-between overflow-hidden px-5 pb-4"
                        style={{ background: `linear-gradient(145deg, ${T.navyMid} 0%, ${T.navy} 55%, ${cat.fg}22 100%)` }}
                    >
                        {/* Subtle grid texture */}
                        <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                                <pattern id={`grid-${article._id}`} x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
                                    <path d="M 28 0 L 0 0 0 28" fill="none" stroke="white" strokeWidth="0.5" />
                                </pattern>
                            </defs>
                            <rect width="100%" height="100%" fill={`url(#grid-${article._id})`} />
                        </svg>

                        {/* Accent orb */}
                        <div className="absolute -top-8 -right-8 w-36 h-36 rounded-full opacity-20 blur-2xl"
                            style={{ backgroundColor: cat.fg }} />

                        {/* Icon */}
                        <div className="absolute top-5 left-5">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/10"
                                style={{ backgroundColor: `${cat.fg}22` }}>
                                <BookOpen className="w-5 h-5" style={{ color: cat.fg === '#4B5563' ? '#9CA3AF' : cat.fg }} />
                            </div>
                        </div>

                        {/* Category */}
                        <div className="absolute top-5 right-5">
                            <CategoryBadge category={article.category} />
                        </div>

                        {/* Stats */}
                        <div className="relative z-10 flex items-center gap-2 mt-auto">
                            <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 backdrop-blur-sm text-white/80 text-[11px] font-medium">
                                <Heart className="w-3 h-3" /> {article.stats?.likes || 0}
                            </span>
                            <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 backdrop-blur-sm text-white/80 text-[11px] font-medium">
                                <Eye className="w-3 h-3" /> {(article.stats?.views || 0).toLocaleString()}
                            </span>
                            <span className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 backdrop-blur-sm text-white/80 text-[11px] font-medium">
                                <MessageCircle className="w-3 h-3" /> {article.stats?.comments || 0}
                            </span>
                        </div>
                    </div>

                    {/* ── Body ── */}
                    <div className="flex flex-col flex-1 p-5 gap-3">
                        <div className="flex items-center gap-1.5 text-[11px] text-[#6B7A99]">
                            <Clock className="w-3 h-3" />
                            <span>{formatReadTime(article.readTime || 5)}</span>
                            <span className="mx-1 text-[#C5CDE6]">·</span>
                            <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                        </div>

                        <h2 className="text-[15px] font-bold leading-snug text-[#0F1521] group-hover:text-[#D92B3A] transition-colors line-clamp-2">
                            {article.title}
                        </h2>

                        <p className="text-[13px] text-[#6B7A99] line-clamp-2 leading-relaxed flex-1">
                            {article.excerpt}
                        </p>

                        {/* Tags */}
                        {article.tags && article.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                                {article.tags.slice(0, 2).map(tag => (
                                    <span key={tag} className="text-[11px] px-2 py-0.5 rounded-md bg-[#F1F4FB] text-[#6B7A99] font-medium">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Footer */}
                        <div className="pt-3 mt-auto border-t border-[#F1F4FB] flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                                    style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                                    {initials}
                                </div>
                                <span className="text-[12px] font-semibold text-[#0F1521] truncate max-w-[100px]">
                                    {article.author?.firstName} {article.author?.lastName}
                                </span>
                            </div>
                            <span className="text-[11px] font-semibold text-[#D92B3A] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                Lire <ArrowRight className="w-3 h-3" />
                            </span>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.article>
    )
}

// ─── FEATURED CARD ────────────────────────────────────────────────────────────
function FeaturedCard({ article }: { article: Article }) {
    const initials = `${article.author?.firstName?.charAt(0) ?? ''}${article.author?.lastName?.charAt(0) ?? ''}`

    return (
        <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
            <Link href={`/blog/${article.slug}`}>
                <div className="group relative overflow-hidden rounded-3xl bg-white border border-[#E4E9F4] hover:shadow-[0_20px_80px_rgba(5,16,58,0.12)] transition-all duration-500">
                    <div className="grid md:grid-cols-5 min-h-[300px]">

                        {/* ── Visual panel ── */}
                        <div
                            className="relative md:col-span-2 h-64 md:h-auto flex items-center justify-center overflow-hidden"
                            style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 45%, #1a0c3a 100%)` }}
                        >
                            {/* Animated rings */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                {[200, 280, 360].map((s, i) => (
                                    <div key={i} className="absolute rounded-full border border-white/[0.06]"
                                        style={{ width: s, height: s }} />
                                ))}
                            </div>
                            {/* Crimson glow */}
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-48 h-24 rounded-full opacity-30 blur-3xl"
                                style={{ backgroundColor: T.crimson }} />

                            {/* Center icon */}
                            <div className="relative z-10 text-center">
                                <div className="w-20 h-20 rounded-2xl border border-white/15 bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 shadow-xl">
                                    <Sparkles className="w-9 h-9 text-white" />
                                </div>
                                <CategoryBadge category={article.category} />
                            </div>

                            {/* À la une badge */}
                            <div className="absolute top-5 left-5 z-20">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold text-white"
                                    style={{ backgroundColor: T.crimson, boxShadow: `0 4px 16px ${T.crimson}55` }}>
                                    <Flame className="w-3 h-3" />
                                    À la une
                                </span>
                            </div>

                            {/* Stats bar */}
                            <div className="absolute bottom-5 left-5 right-5 flex gap-2 z-10">
                                {[
                                    { icon: <Heart className="w-3 h-3" />, val: article.stats?.likes || 0 },
                                    { icon: <MessageCircle className="w-3 h-3" />, val: article.stats?.comments || 0 },
                                    { icon: <Eye className="w-3 h-3" />, val: (article.stats?.views || 0).toLocaleString() },
                                ].map((s, i) => (
                                    <span key={i} className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 backdrop-blur-sm text-white/80 text-[11px] font-medium">
                                        {s.icon} {s.val}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* ── Content panel ── */}
                        <div className="md:col-span-3 p-8 md:p-10 flex flex-col justify-center gap-4">
                            <div className="flex items-center gap-3 text-[12px] text-[#6B7A99]">
                                <span className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    {formatReadTime(article.readTime || 5)}
                                </span>
                                <span className="text-[#C5CDE6]">·</span>
                                <span>{formatDate(article.publishedAt || article.createdAt)}</span>
                            </div>

                            <h2 className="text-2xl md:text-[28px] font-bold leading-tight group-hover:text-[#D92B3A] transition-colors"
                                style={{ color: T.ink }}>
                                {article.title}
                            </h2>

                            <p className="text-[14px] text-[#6B7A99] leading-relaxed line-clamp-3">
                                {article.excerpt}
                            </p>

                            {article.tags && article.tags.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                    {article.tags.slice(0, 4).map(tag => (
                                        <span key={tag} className="text-[12px] px-2.5 py-1 rounded-lg bg-[#F1F4FB] text-[#6B7A99] font-medium">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            )}

                            <div className="pt-4 border-t border-[#F1F4FB] flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                                        style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                                        {initials}
                                    </div>
                                    <div>
                                        <p className="text-[13px] font-semibold" style={{ color: T.ink }}>
                                            {article.author?.firstName} {article.author?.lastName}
                                        </p>
                                        <p className="text-[11px] text-[#6B7A99]">Auteur</p>
                                    </div>
                                </div>
                                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold group-hover:gap-3 transition-all"
                                    style={{ color: T.crimson }}>
                                    Lire l'article
                                    <ArrowRight className="w-4 h-4" />
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </motion.div>
    )
}

// ─── TRENDING ITEM ────────────────────────────────────────────────────────────
function TrendingItem({ article, rank }: { article: Article; rank: number }) {
    return (
        <Link href={`/blog/${article.slug}`}>
            <div className="group flex items-start gap-3 py-3 border-b border-[#F1F4FB] last:border-0 cursor-pointer">
                <span className="text-[22px] font-black leading-none mt-0.5 w-8 text-center flex-shrink-0"
                    style={{ color: rank === 1 ? T.crimson : '#D1D8EE' }}>
                    {String(rank).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-[#0F1521] group-hover:text-[#D92B3A] transition-colors line-clamp-2 leading-snug">
                        {article.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-[#6B7A99]">
                        <Eye className="w-3 h-3" />
                        <span>{(article.stats?.views || 0).toLocaleString()} vues</span>
                    </div>
                </div>
            </div>
        </Link>
    )
}

// ─── NEWSLETTER ───────────────────────────────────────────────────────────────
function NewsletterCard() {
    const [email, setEmail] = useState('')
    const [sent, setSent] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (!email.includes('@')) return toast.error('Email invalide')
        setSent(true)
        toast.success('Inscription réussie !')
    }

    return (
        <div className="rounded-2xl overflow-hidden relative"
            style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 55%, #2a0e50 100%)` }}>
            {/* Glow */}
            <div className="absolute bottom-0 right-0 w-40 h-40 rounded-full opacity-25 blur-3xl pointer-events-none"
                style={{ backgroundColor: T.crimson }} />

            <div className="relative z-10 p-6">
                <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-4">
                    <Rss className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-[16px] font-bold text-white mb-1">Newsletter hebdo</h3>
                <p className="text-[13px] text-white/55 mb-5 leading-relaxed">
                    Les meilleurs articles du numérique à Madagascar, chaque lundi matin.
                </p>
                {sent ? (
                    <div className="flex items-center gap-2 bg-white/10 rounded-xl p-4 border border-white/15">
                        <div className="w-6 h-6 rounded-full bg-emerald-400 flex items-center justify-center flex-shrink-0">
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <p className="text-[13px] font-semibold text-white">Vous êtes inscrit !</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-2.5">
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="votre@email.com"
                            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-white/35 text-[13px] focus:outline-none focus:ring-2 focus:ring-white/25 transition"
                        />
                        <button
                            type="submit"
                            className="w-full py-3 rounded-xl font-bold text-[13px] transition-all hover:opacity-90 active:scale-95"
                            style={{ backgroundColor: T.crimson, color: 'white', boxShadow: `0 4px 20px ${T.crimson}44` }}
                        >
                            S'abonner gratuitement
                        </button>
                    </form>
                )}
                <p className="text-[11px] text-white/30 mt-3 text-center">Pas de spam · Désinscription en un clic</p>
            </div>
        </div>
    )
}

// ─── SIDEBAR ABOUT ────────────────────────────────────────────────────────────
function AboutCard() {
    return (
        <div className="rounded-2xl overflow-hidden bg-white border border-[#E4E9F4] shadow-sm">
            <div className="h-[72px] relative overflow-hidden"
                style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10" />
                <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-black/10" />
            </div>
            <div className="px-5 pb-5 -mt-7 text-center">
                <div className="w-14 h-14 rounded-2xl mx-auto mb-3 flex items-center justify-center border-4 border-white shadow-lg"
                    style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-[14px] font-bold mb-1" style={{ color: T.navy }}>Youth Computing</h3>
                <p className="text-[12px] text-[#6B7A99] leading-relaxed mb-4">
                    Depuis 2021, nous formons la prochaine génération de talents numériques à Madagascar.
                </p>
                <Link href="/a-propos"
                    className="inline-flex items-center gap-1 text-[13px] font-semibold transition-colors group"
                    style={{ color: T.crimson }}>
                    En savoir plus
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
            </div>
        </div>
    )
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function BlogPage() {
    const [articles, setArticles] = useState<Article[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [selectedCategory, setSelectedCategory] = useState('Tous')
    const [searchTerm, setSearchTerm] = useState('')
    const [isSearchFocused, setIsSearchFocused] = useState(false)

    useEffect(() => {
        const load = async () => {
            try {
                const response = await articlesService.getArticles({ limit: 50 })
                setArticles(response.data.filter((a: Article) => a.isPublished))
            } catch (e) {
                console.error(e)
            } finally {
                setIsLoading(false)
            }
        }
        load()
    }, [])

    const categories = useMemo(() => getCategoriesWithCount(articles), [articles])
    const popularTags = useMemo(() => getPopularTags(articles), [articles])
    const featuredArticle = articles.find(a => a.isFeatured)

    const filteredArticles = useMemo(() => {
        return articles.filter(a => {
            const info = getCat(a.category)
            const matchesCat =
                selectedCategory === 'Tous' ||
                info.label === selectedCategory ||
                a.category === selectedCategory
            const q = searchTerm.toLowerCase()
            const matchesSearch =
                !q ||
                a.title.toLowerCase().includes(q) ||
                a.excerpt?.toLowerCase().includes(q) ||
                a.tags?.some(t => t.toLowerCase().includes(q))
            return matchesCat && matchesSearch
        })
    }, [articles, selectedCategory, searchTerm])

    const trendingArticles = useMemo(() =>
        [...articles].sort((a, b) => (b.stats?.views || 0) - (a.stats?.views || 0)).slice(0, 5),
        [articles]
    )

    // ── Loading ──
    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: T.bone }}>
                <div className="text-center space-y-3">
                    <Loader2 className="h-7 w-7 animate-spin mx-auto" style={{ color: T.crimson }} />
                    <p className="text-[13px]" style={{ color: T.muted }}>Chargement des articles…</p>
                </div>
            </div>
        )
    }

    return (
        <main className="min-h-screen" style={{ backgroundColor: T.bone }}>

            {/* ══════════════════════════════════════════════════════
                HERO
            ══════════════════════════════════════════════════════ */}
            <section className="relative overflow-hidden"
                style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 50%, #180830 100%)` }}>

                {/* Decorative blobs */}
                <div className="absolute top-0 right-0 w-[700px] h-[700px] rounded-full pointer-events-none opacity-[0.08]"
                    style={{ background: T.crimson, filter: 'blur(140px)', transform: 'translate(40%, -40%)' }} />
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full pointer-events-none opacity-[0.07]"
                    style={{ background: '#4B6BDB', filter: 'blur(100px)', transform: 'translate(-40%, 40%)' }} />

                {/* Dot matrix */}
                <svg className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none">
                    <defs>
                        <pattern id="dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                            <circle cx="1" cy="1" r="1" fill="white" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#dots)" />
                </svg>

                <div className="relative z-10 px-4 pt-28 pb-20">
                    <div className="container mx-auto max-w-3xl text-center text-white">

                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-4 py-1.5 mb-7 rounded-full border border-white/15 bg-white/8 backdrop-blur-sm text-[12px] font-medium text-white/70"
                        >
                            <Sparkles className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                            Ressources &amp; Actualités numériques
                        </motion.div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1, duration: 0.6 }}
                            className="font-extrabold tracking-tight mb-4"
                            style={{ fontSize: 'clamp(2.6rem, 6vw, 4.5rem)', lineHeight: 1.1 }}
                        >
                            Le Blog{' '}
                            <span style={{ color: T.crimson }}>Youth</span>
                            <br />Computing
                        </motion.h1>

                        <motion.p
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-[15px] leading-relaxed mb-9 max-w-md mx-auto"
                            style={{ color: 'rgba(255,255,255,0.5)' }}
                        >
                            Actualités, conseils et retours d'expérience sur le numérique à Madagascar.
                        </motion.p>

                        {/* Search */}
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="relative max-w-md mx-auto"
                            style={{ transform: isSearchFocused ? 'scale(1.03)' : 'scale(1)', transition: 'transform 0.25s ease' }}
                        >
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-white/40 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Rechercher un article…"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => setIsSearchFocused(false)}
                                className="w-full pl-11 pr-10 py-3.5 rounded-2xl text-white placeholder:text-white/35 text-[14px] focus:outline-none border border-white/15 focus:border-white/30 transition"
                                style={{ backgroundColor: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(16px)' }}
                            />
                            {searchTerm && (
                                <button onClick={() => setSearchTerm('')}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-white transition-colors">
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </motion.div>

                        {/* Meta stats */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="flex justify-center gap-7 mt-9 text-[13px]"
                            style={{ color: 'rgba(255,255,255,0.4)' }}
                        >
                            {[
                                { val: articles.length, label: 'articles' },
                                { val: categories.length - 1, label: 'catégories' },
                                { val: popularTags.length, label: 'tags' },
                            ].map(s => (
                                <span key={s.label}>
                                    <b className="text-white font-bold">{s.val}</b> {s.label}
                                </span>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ══════════════════════════════════════════════════════
                FEATURED
            ══════════════════════════════════════════════════════ */}
            {featuredArticle && !searchTerm && selectedCategory === 'Tous' && (
                <section className="px-4 -mt-8 relative z-10">
                    <div className="container mx-auto max-w-6xl">
                        <FeaturedCard article={featuredArticle} />
                    </div>
                </section>
            )}

            {/* ══════════════════════════════════════════════════════
                CATEGORY FILTER BAR
            ══════════════════════════════════════════════════════ */}
            <div className="sticky top-0 z-20 backdrop-blur-xl border-b"
                style={{ backgroundColor: 'rgba(250,251,254,0.92)', borderColor: T.line }}>
                <div className="container mx-auto max-w-6xl px-4 py-3.5">
                    <div className="flex flex-wrap gap-2 justify-center">
                        {categories.map(cat => {
                            const isActive = cat.label === selectedCategory || (cat.label === 'Tous' && selectedCategory === 'Tous')
                            const info = getCat(cat.key)
                            return (
                                <button
                                    key={cat.key}
                                    onClick={() => setSelectedCategory(cat.label)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] font-semibold transition-all duration-200"
                                    style={
                                        isActive
                                            ? {
                                                backgroundColor: cat.label === 'Tous' ? T.navy : info.fg,
                                                color: 'white',
                                                boxShadow: `0 4px 14px ${cat.label === 'Tous' ? T.navy : info.fg}44`,
                                            }
                                            : {
                                                backgroundColor: 'white',
                                                color: T.muted,
                                                border: `1px solid ${T.line}`,
                                            }
                                    }
                                >
                                    {cat.label}
                                    <span className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-[#F1F4FB] text-[#9BA8C3]'}`}>
                                        {cat.count}
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            {/* ══════════════════════════════════════════════════════
                MAIN CONTENT
            ══════════════════════════════════════════════════════ */}
            <section className="px-4 py-10">
                <div className="container mx-auto max-w-6xl">
                    <AnimatePresence mode="wait">
                        {filteredArticles.length === 0 ? (
                            <motion.div
                                key="empty"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="py-24 text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-[#F1F4FB] flex items-center justify-center mx-auto mb-4">
                                    <Search className="w-7 h-7 text-[#C5CDE6]" />
                                </div>
                                <h3 className="text-[16px] font-bold mb-1" style={{ color: T.ink }}>Aucun résultat</h3>
                                <p className="text-[13px] mb-5" style={{ color: T.muted }}>Modifiez vos critères de recherche</p>
                                <button
                                    onClick={() => { setSearchTerm(''); setSelectedCategory('Tous') }}
                                    className="text-[13px] font-semibold underline underline-offset-2"
                                    style={{ color: T.crimson }}
                                >
                                    Réinitialiser les filtres
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="content"
                                variants={stagger}
                                initial="initial"
                                animate="animate"
                                className="grid lg:grid-cols-3 gap-8 items-start"
                            >
                                {/* ── Articles grid ── */}
                                <div className="lg:col-span-2">
                                    {searchTerm && (
                                        <motion.p variants={fadeUp} className="text-[13px] mb-5" style={{ color: T.muted }}>
                                            <b style={{ color: T.ink }}>{filteredArticles.length}</b> résultat{filteredArticles.length > 1 ? 's' : ''} pour « {searchTerm} »
                                        </motion.p>
                                    )}
                                    <motion.div
                                        variants={stagger}
                                        className="grid sm:grid-cols-2 gap-5"
                                    >
                                        {filteredArticles.map(article => (
                                            <ArticleCard key={article._id} article={article} />
                                        ))}
                                    </motion.div>
                                </div>

                                {/* ── Sidebar ── */}
                                <aside className="lg:col-span-1 space-y-5 lg:sticky lg:top-[72px]">

                                    {/* About */}
                                    <motion.div variants={fadeUp}>
                                        <AboutCard />
                                    </motion.div>

                                    {/* Trending */}
                                    {trendingArticles.length > 0 && (
                                        <motion.div variants={fadeUp}
                                            className="rounded-2xl bg-white border border-[#E4E9F4] shadow-sm p-5">
                                            <h3 className="text-[11px] font-bold uppercase tracking-widest mb-1 flex items-center gap-2"
                                                style={{ color: T.muted }}>
                                                <TrendingUp className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                                                Tendances
                                            </h3>
                                            <div>
                                                {trendingArticles.map((a, i) => (
                                                    <TrendingItem key={a._id} article={a} rank={i + 1} />
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Popular tags */}
                                    {popularTags.length > 0 && (
                                        <motion.div variants={fadeUp}
                                            className="rounded-2xl bg-white border border-[#E4E9F4] shadow-sm p-5">
                                            <h3 className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2"
                                                style={{ color: T.muted }}>
                                                <Tag className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                                                Tags populaires
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {popularTags.map(({ tag, count }) => (
                                                    <button
                                                        key={tag}
                                                        onClick={() => setSearchTerm(tag)}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[12px] font-medium bg-[#F1F4FB] text-[#6B7A99] hover:text-white transition-all duration-200"
                                                        style={{ ['--hover-bg' as string]: T.crimson }}
                                                        onMouseEnter={e => {
                                                            ;(e.currentTarget as HTMLElement).style.backgroundColor = T.crimson
                                                            ;(e.currentTarget as HTMLElement).style.color = 'white'
                                                        }}
                                                        onMouseLeave={e => {
                                                            ;(e.currentTarget as HTMLElement).style.backgroundColor = '#F1F4FB'
                                                            ;(e.currentTarget as HTMLElement).style.color = '#6B7A99'
                                                        }}
                                                    >
                                                        #{tag}
                                                        <span className="opacity-50 text-[10px]">{count}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Newsletter */}
                                    <motion.div variants={fadeUp}>
                                        <NewsletterCard />
                                    </motion.div>
                                </aside>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </section>
        </main>
    )
}