'use client'

import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useRef, useEffect } from 'react'
import { Users, BookOpen, Award, Calendar, TrendingUp, Heart, Zap, Target, Globe } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
const stats = [
    { 
        icon: Users, 
        value: 19, 
        suffix: '+', 
        label: 'Membres Actifs', 
        color: '#010B40',
        description: 'Engagés quotidiennement',
        gradient: 'from-[#010B40] to-[#010B40]/80'
    },
    { 
        icon: BookOpen, 
        value: 50, 
        suffix: '+', 
        label: 'Formations', 
        color: '#F13544',
        description: 'Programmes certifiants',
        gradient: 'from-[#F13544] to-[#F13544]/80'
    },
    { 
        icon: Award, 
        value: 1000, 
        suffix: '+', 
        label: 'Bénéficiaires', 
        color: '#010B40',
        description: 'Jeunes & femmes formés',
        gradient: 'from-[#010B40] to-[#F13544]/20'
    },
    { 
        icon: Calendar, 
        value: 30, 
        suffix: '+', 
        label: 'Événements', 
        color: '#F13544',
        description: 'Ateliers & conférences',
        gradient: 'from-[#F13544] to-[#010B40]/20'
    },
    { 
        icon: TrendingUp, 
        value: 95, 
        suffix: '%', 
        label: 'Satisfaction', 
        color: '#010B40',
        description: 'Taux de recommandation',
        gradient: 'from-[#010B40] to-[#010B40]/60'
    },
    { 
        icon: Heart, 
        value: 20, 
        suffix: '+', 
        label: 'Partenaires', 
        color: '#F13544',
        description: 'Collaborations actives',
        gradient: 'from-[#F13544] to-[#F13544]/60'
    },
]

// Composant Counter amélioré avec animation fluide
function Counter({ value, suffix, isInView }: { value: number; suffix: string; isInView: boolean }) {
    const count = useMotionValue(0)
    const rounded = useTransform(count, (latest) => Math.floor(latest))
    const springCount = useSpring(count, { stiffness: 100, damping: 30 })

    useEffect(() => {
        if (isInView) {
            count.set(value)
        } else {
            count.set(0)
        }
    }, [isInView, value, count])

    return (
        <motion.span>
            <motion.span>{rounded}</motion.span>
            {suffix}
        </motion.span>
    )
}

export function StatsSection() {
    const sectionRef = useRef(null)
    const isSectionInView = useInView(sectionRef, { once: true, amount: 0.2 })

    // Animation variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.3
            }
        }
    }

    const itemVariants = {
        hidden: { opacity: 0, y: 50, scale: 0.9 },
        visible: { 
            opacity: 1, 
            y: 0, 
            scale: 1,
            transition: { 
                type: "spring", 
                stiffness: 100, 
                damping: 15,
                duration: 0.6
            }
        }
    }

    const titleVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: { 
            opacity: 1, 
            y: 0,
            transition: { 
                type: "spring", 
                stiffness: 100,
                damping: 20,
                duration: 0.8
            }
        }
    }

    return (
        <section ref={sectionRef} className="relative py-24 overflow-hidden bg-gradient-to-b from-gray-50 via-white to-gray-50">
            {/* Éléments de fond décoratifs */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div 
                    className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-[#F13544]/5 blur-3xl"
                    animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 90, 0]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                />
                <motion.div 
                    className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-[#010B40]/5 blur-3xl"
                    animate={{ 
                        scale: [1, 1.3, 1],
                        rotate: [0, -90, 0]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* En-tête de section */}
                <motion.div 
                    className="mb-16 text-center"
                    variants={titleVariants}
                    initial="hidden"
                    animate={isSectionInView ? "visible" : "hidden"}
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={isSectionInView ? { scale: 1 } : { scale: 0 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="inline-flex items-center justify-center mb-4"
                    >
                        <div className="h-12 w-12 rounded-full bg-gradient-to-r from-[#F13544]/10 to-[#010B40]/10 flex items-center justify-center">
                            <Target className="h-6 w-6 text-[#F13544]" />
                        </div>
                    </motion.div>
                    
                    <motion.h2
                        variants={titleVariants}
                        className="mb-4 text-4xl font-bold md:text-5xl font-ubuntu bg-gradient-to-r from-[#010B40] to-[#010B40]/80 bg-clip-text text-transparent"
                    >
                        Notre Impact en Chiffres
                    </motion.h2>
                    
                    <motion.div
                        variants={titleVariants}
                        className="mx-auto h-1 w-20 bg-gradient-to-r from-[#F13544] to-[#010B40] rounded-full mb-6"
                    />
                    
                    <motion.p
                        variants={titleVariants}
                        className="mx-auto max-w-2xl text-lg text-gray-600 font-century-gothic"
                    >
                        Découvrez comment nous transformons la vie des jeunes et des femmes à Madagascar
                    </motion.p>
                </motion.div>

                {/* Grille de statistiques */}
                <motion.div 
                    className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
                    variants={containerVariants}
                    initial="hidden"
                    animate={isSectionInView ? "visible" : "hidden"}
                >
                    {stats.map((stat, index) => {
                        const cardRef = useRef(null)
                        const isCardInView = useInView(cardRef, { once: true, amount: 0.5 })
                        
                        return (
                            <motion.div
                                key={stat.label}
                                ref={cardRef}
                                variants={itemVariants}
                                custom={index}
                                whileHover={{ y: -8 }}
                                transition={{ type: "spring", stiffness: 300 }}
                            >
                                <Card className="group relative overflow-hidden border-0 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white">
                                    {/* Dégradé de fond au hover */}
                                    <motion.div 
                                        className="absolute inset-0 bg-gradient-to-br from-[#010B40]/5 to-[#F13544]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                    />
                                    
                                    {/* Ligne décorative en haut */}
                                    <motion.div 
                                        className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F13544] to-[#010B40]"
                                        initial={{ scaleX: 0 }}
                                        whileInView={{ scaleX: 1 }}
                                        transition={{ delay: index * 0.1, duration: 0.8 }}
                                        viewport={{ once: true }}
                                    />
                                    
                                    <CardContent className="relative p-8 text-center">
                                        {/* Icône avec animation de rotation */}
                                        <motion.div 
                                            className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-r ${stat.gradient} text-white shadow-xl group-hover:shadow-2xl transition-all duration-300`}
                                            whileHover={{ rotate: 360, scale: 1.1 }}
                                            transition={{ type: "spring", stiffness: 200, damping: 15 }}
                                        >
                                            <stat.icon className="h-10 w-10" />
                                        </motion.div>

                                        {/* Valeur compteur */}
                                        <motion.h3 
                                            className="mb-3 text-5xl font-bold font-ubuntu"
                                            style={{ color: stat.color }}
                                        >
                                            <Counter 
                                                value={stat.value} 
                                                suffix={stat.suffix} 
                                                isInView={isCardInView}
                                            />
                                        </motion.h3>

                                        {/* Label */}
                                        <p className="mb-2 text-xl font-semibold text-gray-800 font-ubuntu">
                                            {stat.label}
                                        </p>

                                        {/* Description */}
                                        <p className="text-sm text-gray-500 font-century-gothic">
                                            {stat.description}
                                        </p>

                                        {/* Indicateur de progression circulaire */}
                                        <motion.div 
                                            className="absolute bottom-4 right-4 h-8 w-8"
                                            initial={{ opacity: 0, scale: 0 }}
                                            whileInView={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: index * 0.1 + 0.5 }}
                                            viewport={{ once: true }}
                                        >
                                            <svg className="h-full w-full" viewBox="0 0 32 32">
                                                <circle
                                                    cx="16"
                                                    cy="16"
                                                    r="14"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    className="text-gray-200"
                                                />
                                                <motion.circle
                                                    cx="16"
                                                    cy="16"
                                                    r="14"
                                                    fill="none"
                                                    stroke={stat.color}
                                                    strokeWidth="2"
                                                    strokeDasharray="88"
                                                    initial={{ strokeDashoffset: 88 }}
                                                    animate={{ strokeDashoffset: 0 }}
                                                    transition={{ delay: index * 0.1 + 0.8, duration: 1 }}
                                                />
                                            </svg>
                                        </motion.div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        )
                    })}
                </motion.div>

                {/* Badge de confiance supplémentaire */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={isSectionInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
                    transition={{ delay: 1, duration: 0.8 }}
                    className="mt-16 text-center"
                >
                    <div className="inline-flex items-center space-x-2 rounded-full bg-white px-6 py-3 shadow-md border border-gray-100">
                        <Globe className="h-5 w-5 text-[#F13544]" />
                        <span className="text-sm font-medium text-gray-700 font-ubuntu">
                            Impact vérifié • {new Date().getFullYear()} - Youth Computing
                        </span>
                    </div>
                </motion.div>
            </div>
        </section>
    )
}