// src/app/(public)/contact/page.tsx
'use client'

import { useState, FormEvent } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    Mail,
    Phone,
    MapPin,
    Send,
    Facebook,
    Twitter,
    Linkedin,
    Instagram,
    CheckCircle,
    Clock,
    MessageCircle,
    Globe,
    Building,
    ChevronRight,
    User,
    AlertCircle,
    Loader2,
    Calendar,
    Award,
    Users,
    ArrowRight
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import toast from 'react-hot-toast'
import { contactService } from '@/services/contact.service'

// Couleurs du thème
const COLORS = {
    primary: '#010B40',      // Bleu Marine
    secondary: '#F13544',    // Fuchsia
    primaryLight: '#E8ECF5',
    secondaryLight: '#FDE8EA',
    primaryGradient: 'from-[#010B40] to-[#0A1A6B]',
    secondaryGradient: 'from-[#F13544] to-[#F15662]',
}

// Informations de contact
const contactInfo = [
    {
        icon: Mail,
        title: 'Email',
        value: 'contact@youthcomputing.mg',
        href: 'mailto:contact@youthcomputing.mg',
        description: 'Réponse sous 24h',
        color: COLORS.primary
    },
    {
        icon: Phone,
        title: 'Téléphone',
        value: '+261 34 00 000 00',
        href: 'tel:+2613400000000',
        description: 'Lun-Ven, 9h-17h',
        color: COLORS.secondary
    },
    {
        icon: MapPin,
        title: 'Adresse',
        value: 'Antananarivo, Madagascar',
        href: 'https://maps.google.com',
        description: 'Venez nous rencontrer',
        color: COLORS.primary
    },
]

// Liens sociaux
const socialLinks = [
    { icon: Facebook, name: 'Facebook', url: 'https://facebook.com/youthcomputing', color: '#1877f2' },
    { icon: Twitter, name: 'Twitter', url: 'https://twitter.com/youthcomputing', color: '#1da1f2' },
    { icon: Linkedin, name: 'LinkedIn', url: 'https://linkedin.com/company/youthcomputing', color: '#0a66c2' },
    { icon: Instagram, name: 'Instagram', url: 'https://instagram.com/youthcomputing', color: '#e4405f' },
]

// Catégories de message
const messageCategories = [
    { value: 'general', label: 'Demande générale' },
    { value: 'formation', label: 'Inscription formation' },
    { value: 'partenariat', label: 'Proposition partenariat' },
    { value: 'presse', label: 'Presse & Médias' },
    { value: 'technique', label: 'Support technique' },
    { value: 'autre', label: 'Autre demande' },
]

// FAQ
const faqs = [
    {
        question: 'Comment puis-je m\'inscrire à une formation ?',
        answer: 'Vous pouvez vous inscrire directement en ligne via notre plateforme. Créez un compte, choisissez votre formation et suivez les étapes d\'inscription.'
    },
    {
        question: 'Les formations sont-elles certifiantes ?',
        answer: 'Oui, toutes nos formations sont certifiantes et reconnues par nos partenaires professionnels.'
    },
    {
        question: 'Y a-t-il des frais d\'inscription ?',
        answer: 'Les frais varient selon les formations. Consultez la page de chaque formation pour plus de détails.'
    },
    {
        question: 'Proposez-vous des formations en ligne ?',
        answer: 'Oui, nous proposons des formations en présentiel et à distance selon les programmes.'
    },
]

// Statistiques
const stats = [
    { icon: Users, value: '500+', label: 'Étudiants formés' },
    { icon: Award, value: '98%', label: 'Taux de satisfaction' },
    { icon: Calendar, value: '50+', label: 'Formations proposées' },
]

export default function ContactPage() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formSubmitted, setFormSubmitted] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        category: 'general',
        message: '',
    })
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [touched, setTouched] = useState<Record<string, boolean>>({})

    const validateField = (field: string, value: string): string => {
        switch (field) {
            case 'name':
                if (!value.trim()) return 'Le nom est requis'
                if (value.length < 2) return 'Minimum 2 caractères'
                return ''
            case 'email':
                if (!value.trim()) return 'L\'email est requis'
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Email invalide'
                return ''
            case 'subject':
                if (!value.trim()) return 'Le sujet est requis'
                return ''
            case 'message':
                if (!value.trim()) return 'Le message est requis'
                if (value.length < 10) return 'Minimum 10 caractères'
                if (value.length > 2000) return 'Maximum 2000 caractères'
                return ''
            case 'phone':
                if (value && !/^[0-9+\s-]{8,}$/.test(value)) return 'Numéro invalide'
                return ''
            default:
                return ''
        }
    }

    const validateForm = (): boolean => {
        const newErrors: Record<string, string> = {}
        const fields = ['name', 'email', 'subject', 'message', 'phone']
        
        fields.forEach(field => {
            const error = validateField(field, formData[field as keyof typeof formData])
            if (error) newErrors[field] = error
        })

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleBlur = (field: string) => {
        setTouched({ ...touched, [field]: true })
        const error = validateField(field, formData[field as keyof typeof formData])
        if (error) {
            setErrors({ ...errors, [field]: error })
        } else {
            const newErrors = { ...errors }
            delete newErrors[field]
            setErrors(newErrors)
        }
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()

        const allTouched = ['name', 'email', 'subject', 'message', 'phone'].reduce((acc, field) => {
            acc[field] = true
            return acc
        }, {} as Record<string, boolean>)
        setTouched(allTouched)

        if (!validateForm()) {
            toast.error('Veuillez corriger les erreurs dans le formulaire')
            return
        }

        setIsSubmitting(true)

        try {
            await contactService.sendMessage(formData)
            toast.success('Message envoyé avec succès !')
            setFormSubmitted(true)
            setFormData({
                name: '',
                email: '',
                phone: '',
                subject: '',
                category: 'general',
                message: ''
            })
            setTouched({})

            setTimeout(() => setFormSubmitted(false), 5000)
        } catch (error: any) {
            console.error('Error sending message:', error)
            toast.error(error?.response?.data?.message || 'Erreur lors de l\'envoi')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target
        setFormData({ ...formData, [id]: value })
        
        if (touched[id]) {
            const error = validateField(id, value)
            if (error) {
                setErrors({ ...errors, [id]: error })
            } else {
                const newErrors = { ...errors }
                delete newErrors[id]
                setErrors(newErrors)
            }
        }
    }

    const handleCategoryChange = (value: string) => {
        setFormData({ ...formData, category: value })
    }

    return (
        <>
            {/* Hero Section */}
            <section 
                className="relative py-24 overflow-hidden"
                style={{ 
                    background: `linear-gradient(135deg, ${COLORS.primary} 0%, #0A1A6B 50%, ${COLORS.primary} 100%)` 
                }}
            >
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-[#F13544] rounded-full filter blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#010B40] rounded-full filter blur-3xl" />
                </div>
                <div className="relative z-10 container-custom">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center text-white"
                    >
                        <span 
                            className="inline-block px-4 py-1.5 mb-6 text-sm font-medium rounded-full"
                            style={{ backgroundColor: 'rgba(241, 53, 68, 0.2)', color: '#F13544' }}
                        >
                            Contactez-nous
                        </span>
                        <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                            Nous sommes là pour <br />
                            <span style={{ color: '#F13544' }}>vous accompagner</span>
                        </h1>
                        <p className="max-w-2xl mx-auto text-lg text-blue-100">
                            Une question, un projet ou une collaboration ? Notre équipe est à votre écoute
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-white border-b border-gray-100">
                <div className="container-custom">
                    <div className="grid grid-cols-2 gap-8 md:grid-cols-3">
                        {stats.map((stat, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="text-center"
                            >
                                <div className="flex justify-center mb-2">
                                    <stat.icon className="w-6 h-6" style={{ color: COLORS.primary }} />
                                </div>
                                <div className="text-2xl font-bold" style={{ color: COLORS.primary }}>{stat.value}</div>
                                <div className="text-sm text-gray-500">{stat.label}</div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Info Cards */}
            <section className="py-12 bg-gray-50">
                <div className="container-custom">
                    <div className="grid gap-6 md:grid-cols-3">
                        {contactInfo.map((info, index) => (
                            <motion.div
                                key={info.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card className="transition-all duration-300 border border-gray-100 hover:shadow-lg hover:-translate-y-1">
                                    <CardContent className="p-6 text-center">
                                        <div 
                                            className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4 transition-transform group-hover:scale-110"
                                            style={{ backgroundColor: info.color + '15' }}
                                        >
                                            <info.icon className="w-6 h-6" style={{ color: info.color }} />
                                        </div>
                                        <h3 className="mb-1 font-semibold" style={{ color: COLORS.primary }}>{info.title}</h3>
                                        <a
                                            href={info.href}
                                            target={info.title === 'Adresse' ? '_blank' : undefined}
                                            rel={info.title === 'Adresse' ? 'noopener noreferrer' : undefined}
                                            className="block mb-1 text-gray-600 transition-colors hover:text-[#F13544]"
                                        >
                                            {info.value}
                                        </a>
                                        <p className="text-sm text-gray-400">{info.description}</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Form Section */}
            <section className="py-16 bg-white">
                <div className="container-custom">
                    <div className="grid gap-12 lg:grid-cols-5">
                        {/* Contact Form */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="lg:col-span-3"
                        >
                            <Card className="border-0 shadow-lg">
                                <CardContent className="p-6 md:p-8">
                                    <div className="mb-8">
                                        <h2 className="mb-2 text-2xl font-bold" style={{ color: COLORS.primary }}>
                                            Envoyez-nous un message
                                        </h2>
                                        <p className="text-gray-500">
                                            Remplissez le formulaire ci-dessous, nous vous répondrons sous 24h
                                        </p>
                                    </div>

                                    {formSubmitted ? (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="p-8 text-center rounded-xl"
                                            style={{ backgroundColor: '#FDE8EA' }}
                                        >
                                            <div 
                                                className="w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center"
                                                style={{ backgroundColor: 'rgba(241, 53, 68, 0.1)' }}
                                            >
                                                <CheckCircle className="w-8 h-8" style={{ color: COLORS.secondary }} />
                                            </div>
                                            <h3 className="text-xl font-semibold" style={{ color: COLORS.primary }}>Message envoyé !</h3>
                                            <p className="mt-2" style={{ color: COLORS.secondary }}>
                                                Merci de nous avoir contactés. Nous vous répondrons rapidement.
                                            </p>
                                        </motion.div>
                                    ) : (
                                        <form onSubmit={handleSubmit} className="space-y-5">
                                            <div className="grid gap-5 md:grid-cols-2">
                                                <div>
                                                    <Label htmlFor="name" className="text-sm font-medium" style={{ color: COLORS.primary }}>
                                                        Nom complet <span className="text-red-500">*</span>
                                                    </Label>
                                                    <div className="relative mt-1">
                                                        <User className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                                                        <Input
                                                            id="name"
                                                            type="text"
                                                            placeholder="Jean Rakoto"
                                                            value={formData.name}
                                                            onChange={handleChange}
                                                            onBlur={() => handleBlur('name')}
                                                            className={`pl-10 ${errors.name && touched.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                                                            style={{ 
                                                                borderColor: errors.name && touched.name ? COLORS.secondary : undefined,
                                                                focusRing: COLORS.secondary
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.name && touched.name && (
                                                        <p className="mt-1 text-sm" style={{ color: COLORS.secondary }}>{errors.name}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <Label htmlFor="email" className="text-sm font-medium" style={{ color: COLORS.primary }}>
                                                        Email <span className="text-red-500">*</span>
                                                    </Label>
                                                    <div className="relative mt-1">
                                                        <Mail className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                                                        <Input
                                                            id="email"
                                                            type="email"
                                                            placeholder="votre@email.com"
                                                            value={formData.email}
                                                            onChange={handleChange}
                                                            onBlur={() => handleBlur('email')}
                                                            className={`pl-10 ${errors.email && touched.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                                                            style={{ 
                                                                borderColor: errors.email && touched.email ? COLORS.secondary : undefined
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.email && touched.email && (
                                                        <p className="mt-1 text-sm" style={{ color: COLORS.secondary }}>{errors.email}</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid gap-5 md:grid-cols-2">
                                                <div>
                                                    <Label htmlFor="phone" className="text-sm font-medium" style={{ color: COLORS.primary }}>
                                                        Téléphone
                                                    </Label>
                                                    <div className="relative mt-1">
                                                        <Phone className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                                                        <Input
                                                            id="phone"
                                                            type="tel"
                                                            placeholder="+261 34 00 000 00"
                                                            value={formData.phone}
                                                            onChange={handleChange}
                                                            onBlur={() => handleBlur('phone')}
                                                            className={`pl-10 ${errors.phone && touched.phone ? 'border-red-500 focus:ring-red-500' : ''}`}
                                                            style={{ 
                                                                borderColor: errors.phone && touched.phone ? COLORS.secondary : undefined
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.phone && touched.phone && (
                                                        <p className="mt-1 text-sm" style={{ color: COLORS.secondary }}>{errors.phone}</p>
                                                    )}
                                                </div>
                                                <div>
                                                    <Label htmlFor="category" className="text-sm font-medium" style={{ color: COLORS.primary }}>
                                                        Catégorie
                                                    </Label>
                                                    <Select value={formData.category} onValueChange={handleCategoryChange}>
                                                        <SelectTrigger className="mt-1">
                                                            <SelectValue placeholder="Sélectionnez" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {messageCategories.map((cat) => (
                                                                <SelectItem key={cat.value} value={cat.value}>
                                                                    {cat.label}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                            </div>

                                            <div>
                                                <Label htmlFor="subject" className="text-sm font-medium" style={{ color: COLORS.primary }}>
                                                    Sujet <span className="text-red-500">*</span>
                                                </Label>
                                                <div className="relative mt-1">
                                                    <MessageCircle className="absolute w-4 h-4 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                                                    <Input
                                                        id="subject"
                                                        type="text"
                                                        placeholder="Sujet de votre message"
                                                        value={formData.subject}
                                                        onChange={handleChange}
                                                        onBlur={() => handleBlur('subject')}
                                                        className={`pl-10 ${errors.subject && touched.subject ? 'border-red-500 focus:ring-red-500' : ''}`}
                                                        style={{ 
                                                            borderColor: errors.subject && touched.subject ? COLORS.secondary : undefined
                                                        }}
                                                    />
                                                </div>
                                                {errors.subject && touched.subject && (
                                                    <p className="mt-1 text-sm" style={{ color: COLORS.secondary }}>{errors.subject}</p>
                                                )}
                                            </div>

                                            <div>
                                                <Label htmlFor="message" className="text-sm font-medium" style={{ color: COLORS.primary }}>
                                                    Message <span className="text-red-500">*</span>
                                                </Label>
                                                <Textarea
                                                    id="message"
                                                    rows={5}
                                                    placeholder="Décrivez votre demande en détail..."
                                                    value={formData.message}
                                                    onChange={handleChange}
                                                    onBlur={() => handleBlur('message')}
                                                    className={`mt-1 resize-none ${errors.message && touched.message ? 'border-red-500 focus:ring-red-500' : ''}`}
                                                    style={{ 
                                                        borderColor: errors.message && touched.message ? COLORS.secondary : undefined
                                                    }}
                                                />
                                                {errors.message && touched.message && (
                                                    <p className="mt-1 text-sm" style={{ color: COLORS.secondary }}>{errors.message}</p>
                                                )}
                                                <p className="mt-1 text-xs text-gray-400">
                                                    {formData.message.length}/2000 caractères
                                                </p>
                                            </div>

                                            <Button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="w-full text-white"
                                                style={{ 
                                                    backgroundColor: COLORS.primary,
                                                    hover: { backgroundColor: '#0A1A6B' }
                                                }}
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                        Envoi en cours...
                                                    </>
                                                ) : (
                                                    <>
                                                        Envoyer le message
                                                        <Send className="w-4 h-4 ml-2" />
                                                    </>
                                                )}
                                            </Button>

                                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                                <AlertCircle className="w-4 h-4" />
                                                <span>Nous répondons sous 24h ouvrées</span>
                                            </div>
                                        </form>
                                    )}
                                </CardContent>
                            </Card>
                        </motion.div>

                        {/* Sidebar */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="lg:col-span-2 space-y-6"
                        >
                            {/* Social Media */}
                            <Card className="border-0 shadow-lg">
                                <CardContent className="p-6">
                                    <h3 className="flex items-center gap-2 mb-4 font-semibold" style={{ color: COLORS.primary }}>
                                        <Globe className="w-5 h-5" style={{ color: COLORS.secondary }} />
                                        Suivez-nous
                                    </h3>
                                    <div className="flex gap-3">
                                        {socialLinks.map((social) => (
                                            <a
                                                key={social.name}
                                                href={social.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-center w-11 h-11 rounded-full transition-all hover:scale-110 hover:shadow-md"
                                                style={{ backgroundColor: social.color }}
                                                aria-label={social.name}
                                            >
                                                <social.icon className="w-5 h-5 text-white" />
                                            </a>
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Hours */}
                            <Card className="border-0 shadow-lg">
                                <CardContent className="p-6">
                                    <h3 className="flex items-center gap-2 mb-4 font-semibold" style={{ color: COLORS.primary }}>
                                        <Clock className="w-5 h-5" style={{ color: COLORS.secondary }} />
                                        Horaires d'ouverture
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <span className="text-gray-600">Lundi - Vendredi</span>
                                            <span className="font-semibold" style={{ color: COLORS.primary }}>09:00 - 17:00</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <span className="text-gray-600">Samedi</span>
                                            <span className="font-semibold" style={{ color: COLORS.primary }}>09:00 - 13:00</span>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <span className="text-gray-600">Dimanche</span>
                                            <span className="font-semibold text-gray-400">Fermé</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Response Guarantee */}
                            <div className="p-4 rounded-xl" style={{ backgroundColor: '#FDE8EA', border: `1px solid ${COLORS.secondary}20` }}>
                                <div className="flex items-start gap-3">
                                    <div 
                                        className="p-1.5 rounded-full"
                                        style={{ backgroundColor: 'rgba(241, 53, 68, 0.1)' }}
                                    >
                                        <CheckCircle className="w-4 h-4" style={{ color: COLORS.secondary }} />
                                    </div>
                                    <div>
                                        <p className="font-semibold" style={{ color: COLORS.primary }}>Réponse garantie sous 24h</p>
                                        <p className="mt-0.5 text-sm" style={{ color: COLORS.secondary }}>
                                            Nous nous engageons à répondre à tous vos messages
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Links */}
                            <Card className="border-0 shadow-lg">
                                <CardContent className="p-6">
                                    <h3 className="font-semibold mb-3" style={{ color: COLORS.primary }}>Liens utiles</h3>
                                    <div className="space-y-2">
                                        <Link href="/formations" className="flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-[#F13544]">
                                            <ArrowRight className="w-4 h-4" style={{ color: COLORS.secondary }} />
                                            Nos formations
                                        </Link>
                                        <Link href="/a-propos" className="flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-[#F13544]">
                                            <ArrowRight className="w-4 h-4" style={{ color: COLORS.secondary }} />
                                            À propos de nous
                                        </Link>
                                        <Link href="/faq" className="flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-[#F13544]">
                                            <ArrowRight className="w-4 h-4" style={{ color: COLORS.secondary }} />
                                            FAQ
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-16 bg-gray-50">
                <div className="container-custom">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <span 
                            className="inline-block px-4 py-1.5 mb-4 text-sm font-medium rounded-full"
                            style={{ backgroundColor: '#FDE8EA', color: COLORS.secondary }}
                        >
                            FAQ
                        </span>
                        <h2 className="text-3xl font-bold" style={{ color: COLORS.primary }}>Questions fréquentes</h2>
                        <p className="mt-2 text-gray-500">Trouvez rapidement une réponse à vos questions</p>
                    </div>

                    <div className="grid max-w-4xl gap-4 mx-auto md:grid-cols-2">
                        {faqs.map((faq, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 10 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                viewport={{ once: true }}
                            >
                                <Card className="h-full border border-gray-100 hover:shadow-md transition-shadow">
                                    <CardContent className="p-5">
                                        <h3 className="flex items-start gap-2 mb-2 font-semibold" style={{ color: COLORS.primary }}>
                                            <MessageCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: COLORS.secondary }} />
                                            {faq.question}
                                        </h3>
                                        <p className="text-sm text-gray-600 pl-7">{faq.answer}</p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>

                    <div className="mt-8 text-center">
                        <Link href="/faq" className="inline-flex items-center gap-1 font-medium transition-colors hover:text-[#F13544]" style={{ color: COLORS.primary }}>
                            Voir toutes les FAQ
                            <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section 
                className="py-16"
                style={{ 
                    background: `linear-gradient(135deg, ${COLORS.primary} 0%, #0A1A6B 50%, ${COLORS.primary} 100%)` 
                }}
            >
                <div className="text-center text-white container-custom">
                    <h2 className="mb-4 text-3xl font-bold">
                        Prêt à collaborer avec nous ?
                    </h2>
                    <p className="max-w-xl mx-auto mb-8 text-lg text-blue-100">
                        Que vous soyez partenaire, formateur ou bénévole, rejoignez notre communauté
                    </p>
                    <div className="flex flex-col justify-center gap-4 sm:flex-row">
                        <Link href="/partenariat">
                            <Button 
                                className="px-8 hover:shadow-lg"
                                style={{ 
                                    backgroundColor: COLORS.secondary,
                                    color: 'white',
                                    hover: { backgroundColor: '#D12E3B' }
                                }}
                            >
                                Devenir partenaire
                            </Button>
                        </Link>
                        <Link href="/recrutement">
                            <Button 
                                variant="outline" 
                                className="px-8 border-2 text-white hover:text-[#010B40]"
                                style={{ 
                                    borderColor: 'white',
                                    hover: { backgroundColor: 'white' }
                                }}
                            >
                                Rejoindre l'équipe
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </>
    )
}