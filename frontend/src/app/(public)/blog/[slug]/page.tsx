'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Calendar, Eye, Tag, ArrowLeft, Share2, Heart,
    Clock, MessageCircle, Sparkles, BookOpen,
    TrendingUp, Twitter, Linkedin, Facebook, Copy, Check,
    Send, Loader2, Reply,
    ChevronDown, ChevronUp, Link2, AlertCircle, X,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { articlesService } from '@/services/articles.service'
import type { Article } from '@/types/article.types'
import { formatDate, formatReadTime } from '@/lib/utils'
import toast from 'react-hot-toast'

// ─── DESIGN TOKENS (same system as BlogPage) ─────────────────────────────────
const T = {
    crimson:    '#D92B3A',
    crimsonDim: '#B02230',
    navy:       '#05103A',
    navyMid:    '#0C1E5B',
    slate:      '#F1F4FB',
    bone:       '#FAFBFE',
    ink:        '#0F1521',
    muted:      '#6B7A99',
    line:       '#E4E9F4',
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

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const mockArticle: Article = {
    _id: '1',
    title: 'Comment réussir sa reconversion dans le numérique',
    slug: 'reussir-reconversion-numerique',
    content: `
        <h2>Pourquoi se reconvertir dans le numérique ?</h2>
        <p>Le secteur du numérique est en pleine expansion et offre de nombreuses opportunités d'emploi. Que vous soyez en reconversion professionnelle ou jeune diplômé, les métiers du numérique sont accessibles à tous avec de la motivation et de la formation adaptée.</p>
        <h3>Les métiers qui recrutent</h3>
        <ul>
            <li><strong>Développeur web / mobile</strong> — Un des métiers les plus recherchés du moment</li>
            <li><strong>Chef de projet digital</strong> — Pour piloter des projets innovants</li>
            <li><strong>Data Analyst</strong> — Analyser et interpréter les données</li>
            <li><strong>UI/UX Designer</strong> — Créer des interfaces intuitives</li>
        </ul>
        <h3>Les formations disponibles</h3>
        <p>Youth Computing propose des formations adaptées à tous les niveaux :</p>
        <ul>
            <li>Développement Web Full-Stack (6 mois)</li>
            <li>Data Science & IA (8 mois)</li>
            <li>Cybersécurité (4 mois)</li>
        </ul>
        <h3>Les étapes clés de la reconversion</h3>
        <ol>
            <li>Définir votre projet professionnel</li>
            <li>Choisir la formation adaptée</li>
            <li>Se former intensivement</li>
            <li>Réaliser des projets concrets</li>
            <li>Intégrer le marché du travail</li>
        </ol>
        <blockquote>
            "Après 10 ans dans la restauration, j'ai suivi la formation développeur web chez Youth Computing. Aujourd'hui, je travaille comme freelance et je n'ai jamais été aussi épanoui !"
            <br/>— Jean R., ancien étudiant
        </blockquote>
        <p>N'attendez plus pour vous lancer dans l'aventure du numérique !</p>
    `,
    excerpt: 'Découvrez les étapes clés pour réussir votre transition vers les métiers du numérique. Un guide complet pour les professionnels en reconversion.',
    category: 'Conseils',
    tags: ['Reconversion', 'Carrière', 'Formation', 'Numérique'],
    isPublished: true,
    isFeatured: true,
    stats: { views: 1245, shares: 89, likes: 234, comments: 12 },
    readTime: 5,
    author: {
        _id: '1',
        firstName: 'Andry',
        lastName: 'Rakoto',
        email: 'andry@youthcomputing.mg',
        role: 'admin',
    },
    createdAt: '2024-12-15T10:00:00Z',
    updatedAt: '2024-12-15T10:00:00Z',
    publishedAt: '2024-12-15T10:00:00Z',
}

// ─── TYPES ────────────────────────────────────────────────────────────────────
interface Comment {
    id: string
    author: string
    avatar: string
    content: string
    date: string
    likes: number
    liked: boolean
    replies?: Comment[]
}

const MOCK_COMMENTS: Comment[] = [
    {
        id: '1',
        author: 'Marie Dupont',
        avatar: 'MD',
        content: "Excellent article ! J'ai justement commencé ma reconversion il y a 3 mois. Ces conseils me semblent très pertinents, notamment la partie sur les projets concrets.",
        date: '2024-12-18T09:00:00Z',
        likes: 12,
        liked: false,
        replies: [
            {
                id: '1-1',
                author: 'Andry Rakoto',
                avatar: 'AR',
                content: 'Merci Marie ! Bonne chance pour votre reconversion 🚀',
                date: '2024-12-18T11:00:00Z',
                likes: 5,
                liked: false,
            },
        ],
    },
    {
        id: '2',
        author: 'Jean Raveloson',
        avatar: 'JR',
        content: "Je suis en train de suivre la formation Full-Stack chez Youth Computing. Tout ce qui est décrit ici correspond exactement à mon expérience. Je recommande vivement !",
        date: '2024-12-17T14:30:00Z',
        likes: 8,
        liked: false,
        replies: [],
    },
    {
        id: '3',
        author: 'Hanta Ramaroson',
        avatar: 'HR',
        content: "Merci pour cet article très complet. Une question : est-ce qu'il y a des bourses disponibles pour les formations ?",
        date: '2024-12-16T08:15:00Z',
        likes: 3,
        liked: false,
        replies: [],
    },
]

// ─── HELPERS ──────────────────────────────────────────────────────────────────
function timeAgo(dateStr: string): string {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
    if (diff < 60)      return "À l'instant"
    if (diff < 3600)    return `Il y a ${Math.floor(diff / 60)} min`
    if (diff < 86400)   return `Il y a ${Math.floor(diff / 3600)}h`
    if (diff < 2592000) return `Il y a ${Math.floor(diff / 86400)} j`
    return formatDate(dateStr)
}

// ─── READING PROGRESS ─────────────────────────────────────────────────────────
function ReadingProgress() {
    const [progress, setProgress] = useState(0)
    useEffect(() => {
        const onScroll = () => {
            const el = document.documentElement
            setProgress(Math.min((el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100, 100))
        }
        window.addEventListener('scroll', onScroll, { passive: true })
        return () => window.removeEventListener('scroll', onScroll)
    }, [])
    return (
        <div className="fixed top-0 left-0 right-0 z-50 h-[3px]" style={{ backgroundColor: T.line }}>
            <div
                className="h-full transition-[width] duration-75"
                style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${T.crimson}, ${T.navyMid})` }}
            />
        </div>
    )
}

// ─── FLOATING ACTIONS ─────────────────────────────────────────────────────────
function FloatingActions({ liked, likesCount, commentsCount, onLike, onScrollToComments }: {
    liked: boolean; likesCount: number; commentsCount: number
    onLike: () => void; onScrollToComments: () => void
}) {
    const actions = [
        {
            icon: <Heart className={`w-5 h-5 transition-all ${liked ? 'fill-[#D92B3A] text-[#D92B3A]' : 'text-[#6B7A99]'}`} />,
            label: likesCount.toLocaleString(),
            active: liked,
            onClick: onLike,
        },
        {
            icon: <MessageCircle className="w-5 h-5 text-[#6B7A99]" />,
            label: commentsCount.toString(),
            active: false,
            onClick: onScrollToComments,
        },
        {
            icon: <Link2 className="w-5 h-5 text-[#6B7A99]" />,
            label: '',
            active: false,
            onClick: () => {
                navigator.clipboard.writeText(window.location.href)
                toast.success('Lien copié !')
            },
        },
    ]
    return (
        <div className="fixed left-5 top-1/2 -translate-y-1/2 z-30 hidden xl:flex flex-col gap-2.5">
            {actions.map((a, i) => (
                <button
                    key={i}
                    onClick={a.onClick}
                    className="flex flex-col items-center gap-1 p-3 rounded-2xl bg-white border transition-all duration-200 hover:shadow-md active:scale-95"
                    style={{
                        borderColor: a.active ? '#fca5a5' : T.line,
                        backgroundColor: a.active ? '#FFF1F2' : 'white',
                        boxShadow: '0 2px 12px rgba(5,16,58,0.07)',
                    }}
                >
                    {a.icon}
                    {a.label && (
                        <span className="text-[11px] font-bold" style={{ color: a.active ? T.crimson : T.muted }}>
                            {a.label}
                        </span>
                    )}
                </button>
            ))}
        </div>
    )
}

// ─── SHARE MENU ───────────────────────────────────────────────────────────────
function ShareMenu({ article }: { article: Article }) {
    const [open, setOpen] = useState(false)
    const [copied, setCopied] = useState(false)
    const url = typeof window !== 'undefined' ? window.location.href : ''
    const text = encodeURIComponent(article.title)
    const enc = encodeURIComponent(url)

    const copyLink = async () => {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        toast.success('Lien copié !')
        setTimeout(() => setCopied(false), 2500)
    }

    const socials = [
        { icon: Twitter,  label: 'Twitter / X', color: '#000000', href: `https://twitter.com/intent/tweet?text=${text}&url=${enc}` },
        { icon: Linkedin, label: 'LinkedIn',     color: '#0077B5', href: `https://www.linkedin.com/shareArticle?mini=true&url=${enc}&title=${text}` },
        { icon: Facebook, label: 'Facebook',     color: '#1877F2', href: `https://www.facebook.com/sharer/sharer.php?u=${enc}` },
    ]

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(o => !o)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all hover:shadow-sm active:scale-95"
                style={{ borderColor: T.line, color: T.muted, backgroundColor: 'white' }}
            >
                <Share2 className="w-4 h-4" />
                Partager
            </button>
            <AnimatePresence>
                {open && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 6 }}
                            transition={{ duration: 0.18 }}
                            className="absolute bottom-full left-0 mb-2 z-20 bg-white rounded-2xl overflow-hidden w-52 border"
                            style={{ borderColor: T.line, boxShadow: '0 12px 40px rgba(5,16,58,0.12)' }}
                        >
                            {socials.map(({ icon: Icon, label, color, href }) => (
                                <a key={label} href={href} target="_blank" rel="noopener noreferrer"
                                    className="flex items-center gap-3 px-4 py-3 text-[13px] font-medium transition-colors hover:bg-[#F1F4FB]"
                                    style={{ color: T.ink }}
                                    onClick={() => setOpen(false)}>
                                    <Icon className="w-4 h-4" style={{ color }} />
                                    {label}
                                </a>
                            ))}
                            <div className="border-t" style={{ borderColor: T.line }}>
                                <button onClick={copyLink}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-[13px] font-medium transition-colors hover:bg-[#F1F4FB]"
                                    style={{ color: T.ink }}>
                                    {copied
                                        ? <><Check className="w-4 h-4 text-emerald-500" /> Copié !</>
                                        : <><Copy className="w-4 h-4" style={{ color: T.muted }} /> Copier le lien</>
                                    }
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    )
}

// ─── LIKE BUTTON ──────────────────────────────────────────────────────────────
function LikeButton({ count, liked, onToggle }: { count: number; liked: boolean; onToggle: () => void }) {
    return (
        <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={onToggle}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all duration-200"
            style={
                liked
                    ? { backgroundColor: '#FFF1F2', borderColor: '#fca5a5', color: T.crimson, boxShadow: `0 4px 16px ${T.crimson}22` }
                    : { backgroundColor: 'white', borderColor: T.line, color: T.muted }
            }
        >
            <motion.span animate={liked ? { scale: [1, 1.5, 1] } : {}} transition={{ duration: 0.3 }}>
                <Heart className={`w-4 h-4 transition-all ${liked ? 'fill-[#D92B3A]' : ''}`} />
            </motion.span>
            <span>{count.toLocaleString()}</span>
            <span className="opacity-60 text-[12px]">j'aime</span>
        </motion.button>
    )
}

// ─── TABLE OF CONTENTS ────────────────────────────────────────────────────────
function TableOfContents({ content }: { content: string }) {
    const headings: { id: string; text: string; level: number }[] = []
    const regex = /<h([2-3])[^>]*>(.*?)<\/h[2-3]>/gi
    let match
    while ((match = regex.exec(content)) !== null) {
        const text = match[2].replace(/<[^>]+>/g, '')
        const id = text.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
        headings.push({ id, text, level: parseInt(match[1]) })
    }
    if (headings.length === 0) return null

    return (
        <div className="rounded-2xl bg-white border p-5" style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.05)' }}>
            <h3 className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: T.muted }}>
                <BookOpen className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                Sommaire
            </h3>
            <nav className="space-y-0.5">
                {headings.map((h, i) => (
                    <a
                        key={i}
                        href={`#${h.id}`}
                        className="flex items-center gap-2 py-1.5 text-[13px] font-medium transition-colors rounded-lg px-2 hover:bg-[#F1F4FB] group"
                        style={{ color: T.muted, paddingLeft: h.level === 3 ? '1.25rem' : undefined }}
                    >
                        <span className="w-1 h-1 rounded-full flex-shrink-0 transition-colors group-hover:bg-[#D92B3A]"
                            style={{ backgroundColor: h.level === 2 ? T.navyMid : T.line }} />
                        <span className="group-hover:text-[#D92B3A] transition-colors line-clamp-1">{h.text}</span>
                    </a>
                ))}
            </nav>
        </div>
    )
}

// ─── COMMENT ITEM ─────────────────────────────────────────────────────────────
function CommentItem({
    comment, onLike, onReply, depth = 0
}: {
    comment: Comment; onLike: (id: string) => void; onReply: (id: string, name: string) => void; depth?: number
}) {
    const [showReplies, setShowReplies] = useState(false)
    const hasReplies = (comment.replies?.length ?? 0) > 0

    return (
        <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={depth > 0 ? 'ml-10 pl-4 border-l-2' : ''}
            style={depth > 0 ? { borderColor: T.line } : {}}
        >
            <div className="flex gap-3">
                {/* Avatar */}
                <div
                    className="flex-shrink-0 flex items-center justify-center rounded-full text-[11px] font-bold text-white"
                    style={{
                        width: depth > 0 ? 32 : 40,
                        height: depth > 0 ? 32 : 40,
                        background: depth > 0
                            ? `linear-gradient(135deg, ${T.crimson}, #f87171)`
                            : `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})`,
                    }}
                >
                    {comment.avatar}
                </div>

                <div className="flex-1 min-w-0">
                    {/* Bubble */}
                    <div className="rounded-2xl rounded-tl-sm px-4 py-3" style={{ backgroundColor: T.slate }}>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[13px] font-bold" style={{ color: T.ink }}>{comment.author}</span>
                            <span className="text-[11px] flex-shrink-0" style={{ color: T.muted }}>{timeAgo(comment.date)}</span>
                        </div>
                        <p className="text-[13px] leading-relaxed" style={{ color: '#374151' }}>{comment.content}</p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4 mt-2 ml-1">
                        <button
                            onClick={() => onLike(comment.id)}
                            className="inline-flex items-center gap-1.5 text-[12px] font-semibold transition-colors"
                            style={{ color: comment.liked ? T.crimson : T.muted }}
                        >
                            <Heart className={`w-3.5 h-3.5 ${comment.liked ? 'fill-[#D92B3A]' : ''}`} />
                            {comment.likes > 0 && <span>{comment.likes}</span>}
                            <span>{comment.liked ? 'Aimé' : "J'aime"}</span>
                        </button>

                        {depth === 0 && (
                            <button
                                onClick={() => onReply(comment.id, comment.author)}
                                className="inline-flex items-center gap-1.5 text-[12px] font-semibold transition-colors"
                                style={{ color: T.muted }}
                                onMouseEnter={e => (e.currentTarget.style.color = T.ink)}
                                onMouseLeave={e => (e.currentTarget.style.color = T.muted)}
                            >
                                <Reply className="w-3.5 h-3.5" />
                                Répondre
                            </button>
                        )}

                        {hasReplies && depth === 0 && (
                            <button
                                onClick={() => setShowReplies(s => !s)}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold transition-colors"
                                style={{ color: T.navyMid }}
                            >
                                {showReplies
                                    ? <><ChevronUp className="w-3 h-3" /> Masquer</>
                                    : <><ChevronDown className="w-3 h-3" /> {comment.replies!.length} réponse{comment.replies!.length > 1 ? 's' : ''}</>
                                }
                            </button>
                        )}
                    </div>

                    {/* Replies */}
                    <AnimatePresence>
                        {showReplies && hasReplies && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-3 space-y-3 overflow-hidden"
                            >
                                {comment.replies!.map(reply => (
                                    <CommentItem key={reply.id} comment={reply} onLike={onLike} onReply={onReply} depth={depth + 1} />
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </motion.div>
    )
}

// ─── COMMENTS SECTION ─────────────────────────────────────────────────────────
function CommentsSection({ articleId }: { articleId: string }) {
    const [comments, setComments] = useState<Comment[]>(MOCK_COMMENTS)
    const [newComment, setNewComment] = useState('')
    const [authorName, setAuthorName] = useState('')
    const [authorEmail, setAuthorEmail] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [replyTo, setReplyTo] = useState<{ id: string; name: string } | null>(null)
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const totalComments = comments.reduce((acc, c) => acc + 1 + (c.replies?.length || 0), 0)

    const handleLike = (id: string) => {
        const toggle = (c: Comment): Comment =>
            c.id === id
                ? { ...c, liked: !c.liked, likes: c.liked ? c.likes - 1 : c.likes + 1 }
                : { ...c, replies: c.replies?.map(toggle) }
        setComments(prev => prev.map(toggle))
    }

    const handleReply = (id: string, name: string) => {
        setReplyTo({ id, name })
        setNewComment(`@${name} `)
        textareaRef.current?.focus()
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newComment.trim()) return toast.error('Veuillez écrire un commentaire')
        if (!authorName.trim()) return toast.error('Veuillez indiquer votre nom')

        setIsSending(true)
        await new Promise(r => setTimeout(r, 800))

        const newC: Comment = {
            id: Date.now().toString(),
            author: authorName.trim(),
            avatar: authorName.trim().slice(0, 2).toUpperCase(),
            content: newComment.trim(),
            date: new Date().toISOString(),
            likes: 0,
            liked: false,
            replies: [],
        }

        if (replyTo) {
            setComments(prev => prev.map(c =>
                c.id === replyTo.id ? { ...c, replies: [...(c.replies || []), newC] } : c
            ))
        } else {
            setComments(prev => [newC, ...prev])
        }

        setNewComment('')
        setReplyTo(null)
        setIsSending(false)
        toast.success('Commentaire publié !')
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFF1F2' }}>
                    <MessageCircle className="w-4 h-4" style={{ color: T.crimson }} />
                </div>
                <div>
                    <h2 className="text-[16px] font-bold" style={{ color: T.navy }}>Commentaires</h2>
                    <p className="text-[11px]" style={{ color: T.muted }}>
                        {totalComments} commentaire{totalComments > 1 ? 's' : ''}
                    </p>
                </div>
            </div>

            {/* Form */}
            <div className="rounded-2xl border p-5 mb-7" style={{ borderColor: T.line, backgroundColor: T.bone }}>
                <p className="text-[12px] font-bold uppercase tracking-widest mb-4 flex items-center gap-2" style={{ color: T.muted }}>
                    {replyTo
                        ? <><Reply className="w-3.5 h-3.5" style={{ color: T.crimson }} /> Répondre à {replyTo.name}</>
                        : <><MessageCircle className="w-3.5 h-3.5" style={{ color: T.crimson }} /> Laisser un commentaire</>
                    }
                    {replyTo && (
                        <button onClick={() => { setReplyTo(null); setNewComment('') }} className="ml-auto">
                            <X className="w-3.5 h-3.5" style={{ color: T.muted }} />
                        </button>
                    )}
                </p>

                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <input
                            type="text"
                            value={authorName}
                            onChange={e => setAuthorName(e.target.value)}
                            placeholder="Votre nom *"
                            required
                            className="w-full px-3.5 py-2.5 text-[13px] rounded-xl border bg-white placeholder:text-[#9BA8C3] focus:outline-none focus:ring-2 transition"
                            style={{ borderColor: T.line, '--tw-ring-color': T.crimson } as React.CSSProperties}
                        />
                        <input
                            type="email"
                            value={authorEmail}
                            onChange={e => setAuthorEmail(e.target.value)}
                            placeholder="Email (non publié)"
                            className="w-full px-3.5 py-2.5 text-[13px] rounded-xl border bg-white placeholder:text-[#9BA8C3] focus:outline-none focus:ring-2 transition"
                            style={{ borderColor: T.line, '--tw-ring-color': T.crimson } as React.CSSProperties}
                        />
                    </div>

                    <div className="relative">
                        <textarea
                            ref={textareaRef}
                            rows={4}
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            maxLength={500}
                            placeholder="Partagez votre avis sur cet article…"
                            className="w-full px-3.5 py-3 text-[13px] rounded-xl border bg-white placeholder:text-[#9BA8C3] focus:outline-none focus:ring-2 resize-none transition"
                            style={{ borderColor: T.line, '--tw-ring-color': T.crimson } as React.CSSProperties}
                        />
                        <span className="absolute bottom-3 right-3 text-[11px]" style={{ color: T.line }}>
                            {newComment.length}/500
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <p className="text-[11px] flex items-center gap-1" style={{ color: T.muted }}>
                            <AlertCircle className="w-3 h-3" />
                            Votre email ne sera pas publié
                        </p>
                        <button
                            type="submit"
                            disabled={isSending || !newComment.trim()}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[13px] font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-95"
                            style={{ backgroundColor: T.crimson, boxShadow: `0 4px 16px ${T.crimson}33` }}
                        >
                            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                            {replyTo ? 'Répondre' : 'Publier'}
                        </button>
                    </div>
                </form>
            </div>

            {/* List */}
            {comments.length === 0 ? (
                <div className="text-center py-10">
                    <MessageCircle className="w-10 h-10 mx-auto mb-3" style={{ color: T.line }} />
                    <p className="text-[13px]" style={{ color: T.muted }}>Soyez le premier à commenter !</p>
                </div>
            ) : (
                <div className="space-y-5">
                    {comments.map(c => (
                        <CommentItem key={c.id} comment={c} onLike={handleLike} onReply={handleReply} />
                    ))}
                </div>
            )}
        </div>
    )
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function ArticleDetailPage() {
    const params = useParams()
    const router = useRouter()
    const slug = params.slug as string
    const commentsRef = useRef<HTMLDivElement>(null)

    const [article, setArticle] = useState<Article | null>(null)
    const [relatedArticles, setRelatedArticles] = useState<Article[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isLiked, setIsLiked] = useState(false)
    const [likesCount, setLikesCount] = useState(0)

    useEffect(() => {
        const load = async () => {
            if (!slug) return
            setIsLoading(true)
            try {
                let data: Article
                try {
                    data = await articlesService.getArticleBySlug(slug)
                } catch {
                    data = { ...mockArticle, slug }
                }
                setArticle(data)
                setLikesCount(data.stats?.likes || 0)
                setRelatedArticles([
                    { ...mockArticle, _id: '2', title: 'Les tendances tech à suivre en 2025', slug: 'tendances-tech-2025' },
                    { ...mockArticle, _id: '3', title: 'Témoignage : Mon parcours chez Youth Computing', slug: 'temoignage-parcours' },
                    { ...mockArticle, _id: '4', title: 'Introduction à la cybersécurité pour débutants', slug: 'intro-cybersecurite' },
                ])
            } catch {
                toast.error('Article non trouvé')
                router.push('/blog')
            } finally {
                setIsLoading(false)
            }
        }
        load()
    }, [slug, router])

    const toggleLike = () => {
        if (isLiked) { setLikesCount(p => p - 1); setIsLiked(false) }
        else { setLikesCount(p => p + 1); setIsLiked(true); toast.success('❤️ Merci pour votre soutien !') }
    }

    const scrollToComments = () => commentsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

    // ── Loading ──
    if (isLoading) {
        return (
            <div className="min-h-screen pt-20" style={{ backgroundColor: T.bone }}>
                <div className="container mx-auto max-w-4xl px-4 space-y-4">
                    <Skeleton className="h-5 w-20" />
                    <Skeleton className="h-12 w-3/4" />
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-72 w-full rounded-2xl" />
                    {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-4 w-full" />)}
                </div>
            </div>
        )
    }

    if (!article) return null

    const cat = getCat(article.category)
    const authorInitials = `${article.author?.firstName?.charAt(0) ?? ''}${article.author?.lastName?.charAt(0) ?? ''}`

    return (
        <>
            <ReadingProgress />
            <FloatingActions
                liked={isLiked}
                likesCount={likesCount}
                commentsCount={MOCK_COMMENTS.length}
                onLike={toggleLike}
                onScrollToComments={scrollToComments}
            />

            <main className="min-h-screen" style={{ backgroundColor: T.bone }}>

                {/* ══════════════════════════════════════════════════════
                    HERO
                ══════════════════════════════════════════════════════ */}
                <section
                    className="relative overflow-hidden"
                    style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 50%, #180830 100%)` }}
                >
                    {/* Dot matrix */}
                    <svg className="absolute inset-0 w-full h-full opacity-[0.035] pointer-events-none">
                        <defs>
                            <pattern id="hero-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
                                <circle cx="1" cy="1" r="1" fill="white" />
                            </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#hero-dots)" />
                    </svg>

                    {/* Glow */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none opacity-[0.08]"
                        style={{ background: T.crimson, filter: 'blur(120px)', transform: 'translate(30%, -30%)' }} />
                    <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full pointer-events-none opacity-[0.06]"
                        style={{ background: '#3b6bd8', filter: 'blur(80px)', transform: 'translate(-30%, 30%)' }} />

                    <div className="relative z-10 px-4 py-16 lg:py-24">
                        <div className="container mx-auto max-w-4xl">

                            {/* Back */}
                            <Link href="/blog"
                                className="inline-flex items-center gap-2 text-[13px] font-medium mb-8 transition-colors group"
                                style={{ color: 'rgba(255,255,255,0.45)' }}
                                onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.85)')}
                                onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.45)')}
                            >
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                                Retour au blog
                            </Link>

                            {/* Category badge */}
                            <div className="mb-4">
                                <span className="inline-flex items-center px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wide"
                                    style={{ color: cat.fg, backgroundColor: cat.bg }}>
                                    {cat.label}
                                </span>
                            </div>

                            {/* Title */}
                            <h1
                                className="font-extrabold text-white leading-tight tracking-tight mb-6"
                                style={{ fontSize: 'clamp(1.8rem, 5vw, 3.5rem)' }}
                            >
                                {article.title}
                            </h1>

                            {/* Meta */}
                            <div className="flex flex-wrap items-center gap-4 mb-7 text-[13px]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                                <div className="flex items-center gap-2.5">
                                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-bold text-white border-2 border-white/20"
                                        style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                                        {authorInitials}
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-[13px] leading-none">
                                            {article.author?.firstName} {article.author?.lastName}
                                        </p>
                                        <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Auteur</p>
                                    </div>
                                </div>
                                <span style={{ color: 'rgba(255,255,255,0.2)' }}>·</span>
                                <span className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    {formatDate(article.publishedAt || article.createdAt)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    {formatReadTime(article.readTime || 5)}
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <Eye className="w-3.5 h-3.5" />
                                    {(article.stats?.views || 0).toLocaleString()} vues
                                </span>
                            </div>

                            {/* Quick-action bar */}
                            <div className="flex items-center gap-5 pt-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                                <button onClick={toggleLike}
                                    className="flex items-center gap-2 text-[13px] font-medium transition-colors"
                                    style={{ color: isLiked ? '#f87171' : 'rgba(255,255,255,0.45)' }}>
                                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-400' : ''}`} />
                                    <b className="text-white">{likesCount}</b> j'aime
                                </button>
                                <button onClick={scrollToComments}
                                    className="flex items-center gap-2 text-[13px] font-medium transition-colors"
                                    style={{ color: 'rgba(255,255,255,0.45)' }}
                                    onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}
                                    onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.45)')}
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    <b className="text-white">{MOCK_COMMENTS.length}</b> commentaires
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ══════════════════════════════════════════════════════
                    CONTENT + SIDEBAR
                ══════════════════════════════════════════════════════ */}
                <div className="px-4 py-10">
                    <div className="container mx-auto max-w-6xl">
                        <div className="grid lg:grid-cols-3 gap-8 items-start">

                            {/* ── Article ── */}
                            <div className="lg:col-span-2 space-y-5">

                                {/* Main content card */}
                                <div className="bg-white rounded-3xl border overflow-hidden" style={{ borderColor: T.line, boxShadow: '0 4px 24px rgba(5,16,58,0.06)' }}>

                                    {/* Excerpt */}
                                    <div className="px-7 pt-7">
                                        <div className="rounded-xl px-5 py-4 border-l-4" style={{ backgroundColor: '#FFF1F2', borderColor: T.crimson }}>
                                            <p className="text-[13px] font-medium italic leading-relaxed" style={{ color: T.navy }}>
                                                {article.excerpt}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Article HTML */}
                                    <div className="px-7 pb-7 pt-6">
                                        <div
                                            className="prose prose-base max-w-none
                                                prose-headings:font-extrabold prose-headings:tracking-tight
                                                prose-h2:text-[20px] prose-h2:mt-10 prose-h2:mb-4 prose-h2:pb-3 prose-h2:border-b
                                                prose-h3:text-[17px] prose-h3:mt-7 prose-h3:mb-3
                                                prose-p:text-[14px] prose-p:leading-[1.9] prose-p:text-[#374151]
                                                prose-li:text-[14px] prose-li:text-[#374151]
                                                prose-strong:font-bold
                                                prose-a:no-underline prose-a:font-semibold
                                                prose-blockquote:not-italic prose-blockquote:rounded-r-2xl prose-blockquote:px-6 prose-blockquote:py-4 prose-blockquote:my-8
                                                prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:text-[13px]
                                                prose-pre:rounded-2xl"
                                            style={{
                                                '--tw-prose-headings': T.ink,
                                                '--tw-prose-links': T.crimson,
                                                '--tw-prose-bold': T.ink,
                                                '--tw-prose-bullets': T.crimson,
                                                '--tw-prose-counters': T.crimson,
                                                '--tw-prose-quote-borders': T.crimson,
                                                '--tw-prose-quotes': '#374151',
                                                '--tw-prose-hr': T.line,
                                                '--tw-prose-code': T.crimson,
                                                '--tw-prose-pre-bg': T.navy,
                                            } as React.CSSProperties}
                                            dangerouslySetInnerHTML={{ __html: article.content }}
                                        />
                                    </div>
                                </div>

                                {/* Tags */}
                                {article.tags && article.tags.length > 0 && (
                                    <div className="bg-white rounded-2xl border px-5 py-4" style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.04)' }}>
                                        <div className="flex items-center gap-2 mb-3">
                                            <Tag className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                                            <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: T.muted }}>Tags associés</span>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {article.tags.map(tag => (
                                                <Link key={tag} href={`/blog/tag/${tag.toLowerCase()}`}>
                                                    <span
                                                        className="inline-flex items-center px-3 py-1.5 rounded-lg text-[12px] font-medium cursor-pointer transition-all duration-200"
                                                        style={{ backgroundColor: T.slate, color: T.muted }}
                                                        onMouseEnter={e => {
                                                            ;(e.currentTarget as HTMLElement).style.backgroundColor = T.crimson
                                                            ;(e.currentTarget as HTMLElement).style.color = 'white'
                                                        }}
                                                        onMouseLeave={e => {
                                                            ;(e.currentTarget as HTMLElement).style.backgroundColor = T.slate
                                                            ;(e.currentTarget as HTMLElement).style.color = T.muted
                                                        }}
                                                    >
                                                        #{tag}
                                                    </span>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Engagement bar */}
                                <div className="bg-white rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-between gap-3"
                                    style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.04)' }}>
                                    <div className="flex items-center gap-2.5">
                                        <LikeButton count={likesCount} liked={isLiked} onToggle={toggleLike} />
                                        <button
                                            onClick={scrollToComments}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[13px] font-semibold border transition-all hover:shadow-sm"
                                            style={{ borderColor: T.line, color: T.muted, backgroundColor: 'white' }}
                                        >
                                            <MessageCircle className="w-4 h-4" />
                                            {MOCK_COMMENTS.length} commentaires
                                        </button>
                                    </div>
                                    <ShareMenu article={article} />
                                </div>

                                {/* Comments */}
                                <div
                                    ref={commentsRef}
                                    className="bg-white rounded-3xl border p-6 lg:p-8"
                                    style={{ borderColor: T.line, boxShadow: '0 4px 24px rgba(5,16,58,0.06)' }}
                                >
                                    <CommentsSection articleId={article._id} />
                                </div>
                            </div>

                            {/* ── Sidebar ── */}
                            <aside className="lg:col-span-1 space-y-5 lg:sticky lg:top-[72px]">

                                {/* Author card */}
                                <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.05)' }}>
                                    <div className="h-16 relative overflow-hidden"
                                        style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                                        <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10" />
                                        <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-black/10" />
                                    </div>
                                    <div className="px-5 pb-5 -mt-7 text-center">
                                        <div className="w-14 h-14 rounded-2xl border-4 border-white shadow-md mx-auto mb-3 flex items-center justify-center text-[15px] font-extrabold text-white"
                                            style={{ background: `linear-gradient(135deg, ${T.navyMid}, ${T.crimson})` }}>
                                            {authorInitials}
                                        </div>
                                        <h3 className="text-[14px] font-bold" style={{ color: T.navy }}>
                                            {article.author?.firstName} {article.author?.lastName}
                                        </h3>
                                        <p className="text-[12px] font-semibold mb-2" style={{ color: T.crimson }}>
                                            Auteur &amp; Formateur
                                        </p>
                                        <p className="text-[12px] leading-relaxed mb-4" style={{ color: T.muted }}>
                                            Passionné par les nouvelles technologies, il partage son expertise pour aider les jeunes à réussir leur reconversion.
                                        </p>
                                        <div className="grid grid-cols-3 gap-2 pt-4 border-t" style={{ borderColor: T.line }}>
                                            {[
                                                { val: '15+',  label: 'Articles' },
                                                { val: '1.2k', label: 'Lecteurs' },
                                                { val: '3 ans', label: 'Expérience' },
                                            ].map(s => (
                                                <div key={s.label} className="text-center">
                                                    <p className="text-[13px] font-bold" style={{ color: T.navy }}>{s.val}</p>
                                                    <p className="text-[11px]" style={{ color: T.muted }}>{s.label}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* TOC */}
                                <TableOfContents content={article.content} />

                                {/* Related articles */}
                                {relatedArticles.length > 0 && (
                                    <div className="bg-white rounded-2xl border p-5" style={{ borderColor: T.line, boxShadow: '0 2px 12px rgba(5,16,58,0.05)' }}>
                                        <h3 className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: T.muted }}>
                                            <TrendingUp className="w-3.5 h-3.5" style={{ color: T.crimson }} />
                                            Articles similaires
                                        </h3>
                                        <div className="space-y-1">
                                            {relatedArticles.map(r => (
                                                <Link key={r._id} href={`/blog/${r.slug}`}>
                                                    <div className="group flex items-start gap-3 p-3 rounded-xl transition-colors"
                                                        style={{ cursor: 'pointer' }}
                                                        onMouseEnter={e => (e.currentTarget.style.backgroundColor = T.slate)}
                                                        onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                    >
                                                        <div className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center"
                                                            style={{ backgroundColor: T.slate }}>
                                                            <BookOpen className="w-4 h-4" style={{ color: T.navyMid }} />
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-[12px] font-semibold leading-snug line-clamp-2 transition-colors group-hover:text-[#D92B3A]"
                                                                style={{ color: T.ink }}>
                                                                {r.title}
                                                            </p>
                                                            <p className="text-[11px] mt-1 flex items-center gap-1" style={{ color: T.muted }}>
                                                                <Calendar className="w-3 h-3" />
                                                                {formatDate(r.createdAt)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Newsletter */}
                                <div className="rounded-2xl overflow-hidden relative"
                                    style={{ background: `linear-gradient(155deg, ${T.navy} 0%, ${T.navyMid} 55%, #2a0e50 100%)` }}>
                                    <div className="absolute bottom-0 right-0 w-32 h-32 rounded-full opacity-25 blur-3xl pointer-events-none"
                                        style={{ backgroundColor: T.crimson }} />
                                    <div className="relative z-10 p-5">
                                        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-4">
                                            <Sparkles className="w-5 h-5 text-white" />
                                        </div>
                                        <h3 className="text-[15px] font-bold text-white mb-1">Newsletter hebdo</h3>
                                        <p className="text-[12px] leading-relaxed mb-4" style={{ color: 'rgba(255,255,255,0.5)' }}>
                                            Les meilleurs articles du numérique à Madagascar, chaque lundi.
                                        </p>
                                        <form onSubmit={(e) => { e.preventDefault(); toast.success('Inscrit !') }} className="space-y-2.5">
                                            <input
                                                type="email"
                                                placeholder="votre@email.com"
                                                className="w-full px-3.5 py-2.5 rounded-xl border text-white text-[13px] focus:outline-none focus:ring-2 transition"
                                                style={{ backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(255,255,255,0.15)', '--tw-ring-color': 'rgba(255,255,255,0.25)' } as React.CSSProperties}
                                            />
                                            <button
                                                type="submit"
                                                className="w-full py-2.5 rounded-xl text-[13px] font-bold transition-all hover:opacity-90 active:scale-95"
                                                style={{ backgroundColor: T.crimson, color: 'white', boxShadow: `0 4px 16px ${T.crimson}44` }}
                                            >
                                                S'abonner gratuitement
                                            </button>
                                        </form>
                                        <p className="text-[11px] mt-2 text-center" style={{ color: 'rgba(255,255,255,0.3)' }}>
                                            Pas de spam · Désinscription en un clic
                                        </p>
                                    </div>
                                </div>

                            </aside>
                        </div>
                    </div>
                </div>
            </main>
        </>
    )
}