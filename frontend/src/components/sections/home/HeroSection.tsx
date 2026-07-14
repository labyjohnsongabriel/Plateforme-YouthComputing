'use client'

import { motion, useScroll, useTransform, useMotionValue, useSpring } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, Play, ChevronDown, Sparkles, Shield, Users, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useEffect, useState } from 'react'
import Image from 'next/image'

// Composant d'animation de lettres professionnel
const AnimatedLetters = ({ text, className }: { text: string; className?: string }) => {
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        setIsVisible(true)
    }, [])

    const letters = text.split('')

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.03,
                delayChildren: 0.2
            }
        }
    }

    const letterVariants = {
        hidden: {
            opacity: 0,
            y: 50,
            rotateX: -90
        },
        visible: {
            opacity: 1,
            y: 0,
            rotateX: 0,
            transition: {
                type: "spring",
                damping: 12,
                stiffness: 200
            }
        }
    }

    return (
        <motion.div
            className={className}
            variants={containerVariants}
            initial="hidden"
            animate={isVisible ? "visible" : "hidden"}
        >
            {letters.map((letter, index) => (
                <motion.span
                    key={index}
                    variants={letterVariants}
                    className="inline-block"
                    style={{
                        textShadow: "0 2px 10px rgba(0,0,0,0.1)"
                    }}
                    whileHover={{
                        scale: 1.1,
                        color: "#F13544",
                        transition: { type: "spring", stiffness: 300 }
                    }}
                >
                    {letter === " " ? "\u00A0" : letter}
                </motion.span>
            ))}
        </motion.div>
    )
}

// Composant de texte avec effet de machine à écrire professionnel
const TypewriterText = ({ texts, className }: { texts: string[]; className?: string }) => {
    const [currentIndex, setCurrentIndex] = useState(0)
    const [currentText, setCurrentText] = useState("")
    const [isDeleting, setIsDeleting] = useState(false)

    useEffect(() => {
        const timeout = setTimeout(() => {
            if (!isDeleting && currentText === texts[currentIndex]) {
                setIsDeleting(true)
            } else if (isDeleting && currentText === "") {
                setIsDeleting(false)
                setCurrentIndex((prev) => (prev + 1) % texts.length)
            } else {
                setCurrentText(prev =>
                    isDeleting
                        ? prev.slice(0, -1)
                        : texts[currentIndex].slice(0, prev.length + 1)
                )
            }
        }, isDeleting ? 50 : 100)

        return () => clearTimeout(timeout)
    }, [currentText, isDeleting, currentIndex, texts])

    return (
        <motion.span className={className}>
            {currentText}
            <motion.span
                animate={{ opacity: [1, 0] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="inline-block w-0.5 h-8 bg-[#F13544] ml-1"
            />
        </motion.span>
    )
}

export function HeroSection() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
    const { scrollYProgress } = useScroll()

    // Parallax effects professionnels
    const y = useTransform(scrollYProgress, [0, 1], [0, 200])
    const opacity = useTransform(scrollYProgress, [0, 0.3], [1, 0])
    const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95])

    // Mouse follow avec easing professionnel
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({ x: e.clientX, y: e.clientY })
        }
        window.addEventListener('mousemove', handleMouseMove)
        return () => window.removeEventListener('mousemove', handleMouseMove)
    }, [])

    // Animation variants professionnels
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3,
                ease: "easeOut"
            }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 100,
                damping: 20,
                duration: 0.6
            }
        }
    }

    const floatingVariants = {
        animate: {
            y: [0, -30, 0],
            rotate: [0, 10, -10, 0],
            transition: {
                duration: 10,
                repeat: Infinity,
                ease: "easeInOut"
            }
        }
    }

    const pulseVariants = {
        animate: {
            scale: [1, 1.1, 1],
            opacity: [0.3, 0.6, 0.3],
            transition: {
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
            }
        }
    }

    return (
        <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#010B40] via-[#010B40]/98 to-[#F13544]/30">
            {/* Background professionnel avec effet 3D */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Gradient orbs animés */}
                <motion.div
                    className="absolute w-[50rem] h-[50rem] rounded-full bg-gradient-to-r from-[#F13544]/20 via-[#F13544]/10 to-transparent blur-3xl"
                    animate={{
                        x: mousePosition.x * 0.02,
                        y: mousePosition.y * 0.02,
                        scale: [1, 1.2, 1]
                    }}
                    transition={{ type: "spring", damping: 30 }}
                    style={{ top: '-25%', right: '-25%' }}
                />
                <motion.div
                    className="absolute w-[40rem] h-[40rem] rounded-full bg-gradient-to-l from-blue-500/20 via-purple-500/10 to-transparent blur-3xl"
                    animate={{
                        x: mousePosition.x * -0.015,
                        y: mousePosition.y * -0.015,
                        scale: [1, 1.1, 1]
                    }}
                    transition={{ type: "spring", damping: 30, delay: 0.5 }}
                    style={{ bottom: '-20%', left: '-20%' }}
                />

                {/* Éléments flottants professionnels */}
                <motion.div
                    className="absolute top-1/4 left-1/4"
                    variants={floatingVariants}
                    animate="animate"
                >
                    <div className="relative">
                        <motion.div
                            animate={pulseVariants.animate}
                            className="absolute inset-0 rounded-full bg-[#F13544]/20 blur-xl"
                        />
                        <Sparkles className="relative h-10 w-10 text-[#F13544]/40" />
                    </div>
                </motion.div>

                <motion.div
                    className="absolute bottom-1/3 right-1/4"
                    variants={floatingVariants}
                    animate="animate"
                    transition={{ delay: 2 }}
                >
                    <div className="relative">
                        <motion.div
                            animate={pulseVariants.animate}
                            className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl"
                        />
                        <Zap className="relative h-8 w-8 text-blue-400/40" />
                    </div>
                </motion.div>

                {/* Particules animées */}
                {[...Array(20)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 rounded-full bg-white/20"
                        initial={{
                            x: Math.random() * window.innerWidth,
                            y: Math.random() * window.innerHeight,
                        }}
                        animate={{
                            y: [null, -100, -200],
                            opacity: [0, 1, 0],
                        }}
                        transition={{
                            duration: Math.random() * 5 + 5,
                            repeat: Infinity,
                            delay: Math.random() * 5,
                        }}
                    />
                ))}

                {/* Grille professionnelle */}
                <div className="absolute inset-0" style={{
                    backgroundImage: `linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px),
                                      linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)`,
                    backgroundSize: '50px 50px'
                }} />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-screen flex items-center">
                <motion.div
                    className="max-w-5xl"
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    style={{ opacity, y, scale }}
                >
                    {/* Badge professionnel animé */}
                    <motion.div variants={itemVariants}>
                        <motion.div
                            className="inline-flex items-center space-x-3 rounded-full bg-white/10 backdrop-blur-md px-5 py-2.5 mb-8 border border-white/20 shadow-xl"
                            whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.15)" }}
                            transition={{ type: "spring", stiffness: 400 }}
                        >
                            <motion.div
                                animate={{
                                    scale: [1, 1.2, 1],
                                    rotate: [0, 360]
                                }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Sparkles className="h-5 w-5 text-[#F13544]" />
                            </motion.div>
                            <span className="text-sm font-ubuntu text-white tracking-wide">
                                Certification ISO 9001 • Association depuis 2021
                            </span>
                        </motion.div>
                    </motion.div>

                    {/* Titre principal avec animation de lettres professionnelle */}
                    <motion.div variants={itemVariants} className="mb-8">
                        <AnimatedLetters
                            text="Promouvoir l'inclusion numérique"
                            className="text-6xl font-bold leading-tight md:text-8xl lg:text-9xl font-ubuntu text-white mb-4"
                        />
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8, duration: 0.6 }}
                        >
                            <span className="bg-gradient-to-r from-[#F13544] via-[#F13544]/90 to-[#F13544]/70 bg-clip-text text-transparent text-6xl font-bold leading-tight md:text-8xl lg:text-9xl font-ubuntu">
                                à Madagascar
                            </span>
                        </motion.div>
                    </motion.div>

                    {/* Description avec effet typewriter */}
                    <motion.div variants={itemVariants} className="mb-10">
                        <p className="text-xl text-gray-200 md:text-2xl lg:text-3xl font-century-gothic leading-relaxed max-w-3xl">
                            Youth Computing forme et accompagne
                            <br />
                            <TypewriterText
                                texts={[
                                    "les jeunes",
                                    "les femmes",
                                    "les personnes vulnérables"
                                ]}
                                className="text-[#F13544] font-bold"
                            />
                            <br />
                            dans l'utilisation des NTIC pour un avenir numérique inclusif.
                        </p>
                    </motion.div>

                    {/* Statistiques professionnelles */}
                    <motion.div
                        variants={itemVariants}
                        className="flex flex-wrap gap-8 mb-12"
                    >
                        {[
                            { value: "500+", label: "Étudiants formés", icon: Users, color: "#F13544" },
                            { value: "15+", label: "Formations certifiantes", icon: Zap, color: "#F13544" },
                            { value: "100%", label: "Gratuit & Accessible", icon: Sparkles, color: "#F13544" },
                            { value: "95%", label: "Taux de satisfaction", icon: Shield, color: "#F13544" }
                        ].map((stat, index) => (
                            <motion.div
                                key={index}
                                className="group relative"
                                whileHover={{ scale: 1.05, y: -5 }}
                                transition={{ type: "spring", stiffness: 400 }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-[#F13544]/20 to-transparent rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <div className="relative flex items-center space-x-4 bg-white/10 backdrop-blur-md rounded-xl px-6 py-4 border border-white/20 shadow-lg">
                                    <div className="p-2 rounded-lg bg-[#F13544]/20">
                                        <stat.icon className="h-6 w-6 text-[#F13544]" />
                                    </div>
                                    <div>
                                        <motion.div
                                            className="text-3xl font-bold text-white"
                                            initial={{ opacity: 0, scale: 0.5 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: index * 0.1 }}
                                        >
                                            {stat.value}
                                        </motion.div>
                                        <div className="text-sm text-gray-300 font-medium">{stat.label}</div>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>

                    {/* Boutons CTA professionnels */}
                    <motion.div
                        variants={itemVariants}
                        className="flex flex-col space-y-5 sm:flex-row sm:space-x-8 sm:space-y-0"
                    >
                        <Link href="/formations">
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: "spring", stiffness: 400 }}
                            >
                                <Button size="xl" className="group relative overflow-hidden bg-gradient-to-r from-[#F13544] to-[#F13544]/80 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 px-8 py-4 text-lg font-semibold rounded-xl">
                                    <span className="relative z-10 flex items-center">
                                        Découvrir nos formations
                                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform duration-300" />
                                    </span>
                                    <motion.div
                                        className="absolute inset-0 bg-gradient-to-r from-[#F13544]/80 to-[#F13544]"
                                        initial={{ x: "100%" }}
                                        whileHover={{ x: 0 }}
                                        transition={{ duration: 0.3 }}
                                    />
                                </Button>
                            </motion.div>
                        </Link>

                        <Link href="/communaute">
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                transition={{ type: "spring", stiffness: 400 }}
                            >
                                <Button size="xl" variant="outline" className="group border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all duration-300 px-8 py-4 text-lg font-semibold rounded-xl backdrop-blur-sm">
                                    <Play className="mr-2 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                                    Rejoindre la communauté
                                </Button>
                            </motion.div>
                        </Link>
                    </motion.div>

                    {/* Témoignages professionnels */}
                    <motion.div
                        variants={itemVariants}
                        className="mt-12 flex items-center space-x-6 text-white/70"
                    >
                        <div className="flex -space-x-3">
                            {[1, 2, 3, 4].map((i) => (
                                <motion.div
                                    key={i}
                                    className="h-10 w-10 rounded-full border-3 border-[#010B40] overflow-hidden shadow-lg"
                                    whileHover={{ scale: 1.1, zIndex: 10 }}
                                    transition={{ type: "spring", stiffness: 400 }}
                                >
                                    <Image
                                        src={`/images/avatar-${i}.jpg`}
                                        alt={`Étudiant ${i}`}
                                        width={40}
                                        height={40}
                                        className="object-cover"
                                    />
                                </motion.div>
                            ))}
                        </div>
                        <div className="text-sm">
                            <span className="font-semibold text-white">+500 étudiants</span>
                            <span className="ml-2">nous font confiance</span>
                            <div className="flex items-center mt-1">
                                {[...Array(5)].map((_, i) => (
                                    <motion.svg
                                        key={i}
                                        className="w-4 h-4 text-yellow-400 fill-current"
                                        viewBox="0 0 20 20"
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                    >
                                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                    </motion.svg>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            </div>

            {/* Scroll Indicator professionnel */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5, duration: 1 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 cursor-pointer z-20"
                onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
            >
                <motion.div
                    animate={{ y: [0, 15, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                    className="flex flex-col items-center space-y-3 text-white/60 hover:text-white transition-colors group"
                >
                    <span className="text-sm font-ubuntu tracking-wider uppercase group-hover:tracking-widest transition-all duration-300">
                        Scroll
                    </span>
                    <div className="relative h-12 w-6 rounded-full border-2 border-white/40 group-hover:border-white/80 transition-colors duration-300">
                        <motion.div
                            className="absolute top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-white"
                            animate={{
                                top: ["0.25rem", "1.75rem", "0.25rem"],
                                opacity: [1, 0.3, 1]
                            }}
                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                        />
                    </div>
                    <ChevronDown className="h-5 w-5 group-hover:translate-y-1 transition-transform duration-300" />
                </motion.div>
            </motion.div>
        </section>
    )
}