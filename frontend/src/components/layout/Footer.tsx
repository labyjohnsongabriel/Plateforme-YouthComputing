'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import {
    Facebook,
    Instagram,
    Linkedin,
    Twitter,
    Mail,
    Phone,
    MapPin,
    ChevronRight,
    Sparkles,
    Heart,
    Globe,
    Shield,
} from 'lucide-react'
import { Button } from '../ui/button'
import { useState } from 'react'
import toast from 'react-hot-toast'

const quickLinks = [
    { href: '/a-propos', label: 'À Propos' },
    { href: '/formations', label: 'Formations' },
    { href: '/communaute', label: 'Communauté Y2C' },
    { href: '/projets', label: 'Projets' },
    { href: '/blog', label: 'Blog' },
    { href: '/contact', label: 'Contact' },
]

const legalLinks = [
    { href: '/mentions-legales', label: 'Mentions Légales' },
    { href: '/confidentialite', label: 'Politique de Confidentialité' },
    { href: '/cgv', label: 'CGV' },
]

const socialLinks = [
    { icon: Facebook, href: 'https://facebook.com', label: 'Facebook', color: '#1877F2' },
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram', color: '#E4405F' },
    { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn', color: '#0A66C2' },
    { icon: Twitter, href: 'https://twitter.com', label: 'Twitter', color: '#1DA1F2' },
]

const features = [
    { icon: Shield, label: 'Association certifiée' },
    { icon: Heart, label: 'Engagement social' },
    { icon: Globe, label: 'Impact national' },
]

export function Footer() {
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubscribe = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!email) {
            toast.error('Veuillez entrer votre email')
            return
        }
        
        setIsLoading(true)
        try {
            // Simuler l'envoi
            await new Promise(resolve => setTimeout(resolve, 1000))
            toast.success('Inscription à la newsletter réussie !')
            setEmail('')
        } catch (error) {
            toast.error('Une erreur est survenue')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <footer className="relative overflow-hidden" style={{ background: '#010B40' }}>
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#F13544] rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#F13544] rounded-full blur-3xl" />
            </div>

            {/* Gradient Line */}
            <div className="absolute top-0 left-0 right-0 h-1" style={{ 
                background: 'linear-gradient(90deg, #010B40, #F13544, #010B40)' 
            }} />

            <div className="relative px-4 mx-auto container-custom section-padding max-w-7xl">
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {/* About Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="flex items-center gap-2 mb-4">
                            <Sparkles className="w-6 h-6" style={{ color: '#F13544' }} />
                            <h3 className="text-xl font-bold text-white">Youth Computing</h3>
                        </div>
                        <p className="mb-4 leading-relaxed text-gray-300">
                            Association dédiée à la promotion de l'inclusion numérique et l'utilisation des NTIC pour tous à Madagascar.
                        </p>
                        
                        {/* Trust Badges */}
                        <div className="flex flex-wrap gap-3 mb-4">
                            {features.map((feature, index) => (
                                <div key={index} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full" style={{ 
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.1)'
                                }}>
                                    <feature.icon className="w-3.5 h-3.5" style={{ color: '#F13544' }} />
                                    <span className="text-xs text-gray-300">{feature.label}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex space-x-3">
                            {socialLinks.map((social) => (
                                <motion.a
                                    key={social.label}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    whileHover={{ scale: 1.1, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    className="rounded-full p-2.5 transition-all duration-300 hover:shadow-lg"
                                    style={{ 
                                        background: 'rgba(255,255,255,0.08)',
                                        border: '1px solid rgba(255,255,255,0.1)'
                                    }}
                                    aria-label={social.label}
                                >
                                    <social.icon className="w-5 h-5 text-gray-300 transition-colors hover:text-white" />
                                </motion.a>
                            ))}
                        </div>
                    </motion.div>

                    {/* Quick Links */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                    >
                        <h3 className="mb-4 text-xl font-bold text-white">Liens Rapides</h3>
                        <ul className="space-y-2.5">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="flex items-center text-gray-300 transition-all duration-300 group hover:text-white"
                                    >
                                        <ChevronRight className="w-4 h-4 mr-2 transition-all duration-300 group-hover:translate-x-1" style={{ color: '#F13544' }} />
                                        <span className="group-hover:translate-x-0.5 transition-transform">{link.label}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </motion.div>

                    {/* Contact Info */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                    >
                        <h3 className="mb-4 text-xl font-bold text-white">Contact</h3>
                        <ul className="space-y-3.5">
                            <li className="flex items-start space-x-3 group">
                                <MapPin className="mt-1 h-5 w-5 transition-colors group-hover:text-[#F13544]" style={{ color: '#F13544' }} />
                                <span className="text-gray-300 transition-colors group-hover:text-white">
                                    Fianarantsoa, Madagascar
                                </span>
                            </li>
                            <li className="flex items-center space-x-3 group">
                                <Phone className="h-5 w-5 transition-colors group-hover:text-[#F13544]" style={{ color: '#F13544' }} />
                                <span className="text-gray-300 transition-colors group-hover:text-white">+261 34 00 000 00</span>
                            </li>
                            <li className="flex items-center space-x-3 group">
                                <Mail className="h-5 w-5 transition-colors group-hover:text-[#F13544]" style={{ color: '#F13544' }} />
                                <span className="text-gray-300 transition-colors group-hover:text-white">contact@youthcomputing.mg</span>
                            </li>
                        </ul>

                        {/* Legal Links */}
                        <div className="pt-6 mt-6 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                            <ul className="space-y-1.5">
                                {legalLinks.map((link) => (
                                    <li key={link.href}>
                                        <Link
                                            href={link.href}
                                            className="text-xs text-gray-400 transition-colors hover:text-white"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>

                    {/* Newsletter */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                    >
                        <h3 className="mb-4 text-xl font-bold text-white">Newsletter</h3>
                        <p className="mb-4 text-sm leading-relaxed text-gray-300">
                            Recevez nos actualités et les dernières opportunités de formation.
                        </p>
                        <form onSubmit={handleSubscribe} className="flex flex-col space-y-3">
                            <div className="relative">
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Votre email"
                                    className="w-full px-4 py-3 text-white transition-all duration-300 rounded-xl bg-white/5 placeholder:text-gray-400 focus:outline-none focus:ring-2"
                                    style={{ 
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        focus: {
                                            borderColor: '#F13544'
                                        }
                                    }}
                                    required
                                />
                            </div>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full font-semibold transition-all duration-300 rounded-xl hover:shadow-lg"
                                style={{ 
                                    background: '#F13544',
                                    color: 'white'
                                }}
                            >
                                {isLoading ? (
                                    <span className="flex items-center gap-2">
                                        <span className="w-4 h-4 border-2 rounded-full border-white/30 border-t-white animate-spin" />
                                        Envoi...
                                    </span>
                                ) : (
                                    "S'abonner"
                                )}
                            </Button>
                        </form>
                    </motion.div>
                </div>

                {/* Bottom Bar */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="pt-8 mt-12 text-center border-t"
                    style={{ borderColor: 'rgba(255,255,255,0.08)' }}
                >
                    <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                        <p className="text-sm text-gray-400">
                            &copy; {new Date().getFullYear()} Youth Computing. Tous droits réservés.
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>Fait avec</span>
                            <Heart className="w-3.5 h-3.5" style={{ color: '#F13544' }} />
                            <span>à Madagascar</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </footer>
    )
}