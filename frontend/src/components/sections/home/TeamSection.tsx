'use client'

import { motion, useInView } from 'framer-motion'
import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Linkedin, Mail, Twitter, Github, Users, Award, Heart, Calendar, ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { Card, CardContent } from './../../../components/ui/card'
import { Button } from './../../../components/ui/button'

interface TeamMember {
    id: number
    name: string
    role: string
    bio: string
    image: string
    socials: {
        linkedin?: string
        twitter?: string
        github?: string
        email?: string
    }
    skills: string[]
    joinedDate: string
    achievements: string[]
}

const teamMembers: TeamMember[] = [
    {
        id: 1,
        name: "Rakotoarisoa Marie",
        role: "Fondatrice & Directrice Exécutive",
        bio: "Experte en inclusion numérique avec plus de 10 ans d'expérience dans le domaine des NTIC à Madagascar.",
        image: "/images/team/marie-rakotoarisoa.jpg",
        socials: {
            linkedin: "https://linkedin.com/in/marie-rakotoarisoa",
            twitter: "https://twitter.com/marie_rakoto",
            email: "marie@youthcomputing.org"
        },
        skills: ["Leadership", "Stratégie Numérique", "Gestion de Projet"],
        joinedDate: "2021",
        achievements: ["Pionnière de l'inclusion numérique", "Conférencière internationale"]
    },
    {
        id: 2,
        name: "Andrianarisoa Jean",
        role: "Directeur Pédagogique",
        bio: "Formateur certifié et développeur full-stack passionné par la transmission des compétences numériques.",
        image: "/images/team/jean-andrianarisoa.jpg",
        socials: {
            linkedin: "https://linkedin.com/in/jean-andrianarisoa",
            github: "https://github.com/jean-andri",
            email: "jean@youthcomputing.org"
        },
        skills: ["Développement Web", "Pédagogie", "Cloud Computing"],
        joinedDate: "2021",
        achievements: ["Top 10 développeur Madagascar", "Mentor programme Google"]
    },
    {
        id: 3,
        name: "Razafindrakoto Sarah",
        role: "Responsable Partenariats",
        bio: "Spécialiste en développement organisationnel et gestion de projets collaboratifs.",
        image: "/images/team/sarah-razafindrakoto.jpg",
        socials: {
            linkedin: "https://linkedin.com/in/sarah-razafindrakoto",
            twitter: "https://twitter.com/sarah_raza",
            email: "sarah@youthcomputing.org"
        },
        skills: ["Gestion de Projet", "Négociation", "Communication"],
        joinedDate: "2022",
        achievements: ["30+ partenariats établis", "Prix de l'innovation sociale"]
    },
    {
        id: 4,
        name: "Randrianasolo Michael",
        role: "Lead Formateur Technique",
        bio: "Expert en cybersécurité et intelligence artificielle pour le développement local.",
        image: "/images/team/michael-randrianasolo.jpg",
        socials: {
            linkedin: "https://linkedin.com/in/michael-randrianasolo",
            github: "https://github.com/michael-randria",
            email: "michael@youthcomputing.org"
        },
        skills: ["Cybersécurité", "IA", "DevOps"],
        joinedDate: "2022",
        achievements: ["Certifié CISSP", "Formateur Microsoft"]
    }
]

function TeamCard({ member, index }: { member: TeamMember; index: number }) {
    const cardRef = useRef(null)
    const isInView = useInView(cardRef, { once: true, amount: 0.3 })
    const [isFlipped, setIsFlipped] = useState(false)

    return (
        <motion.div
            ref={cardRef}
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{
                duration: 0.6,
                delay: index * 0.1,
                type: "spring",
                stiffness: 100
            }}
            whileHover={{ y: -8 }}
            className="relative"
        >
            <div
                className="relative cursor-pointer"
                onMouseEnter={() => setIsFlipped(true)}
                onMouseLeave={() => setIsFlipped(false)}
            >
                {/* Front Card */}
                <motion.div
                    animate={{
                        rotateY: isFlipped ? 180 : 0,
                        opacity: isFlipped ? 0 : 1
                    }}
                    transition={{ duration: 0.6, type: "spring" }}
                    className="backface-hidden"
                    style={{ position: 'relative', zIndex: isFlipped ? 0 : 1 }}
                >
                    <Card className="overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 bg-white">
                        {/* Badge d'ancienneté */}
                        <div className="absolute top-4 left-4 z-10">
                            <motion.div
                                className="bg-gradient-to-r from-[#F13544] to-[#010B40] text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: index * 0.1 + 0.3 }}
                            >
                                Depuis {member.joinedDate}
                            </motion.div>
                        </div>

                        {/* Image avec overlay gradient */}
                        <div className="relative h-64 overflow-hidden bg-gradient-to-br from-[#010B40] to-[#F13544]">
                            <motion.div
                                whileHover={{ scale: 1.1 }}
                                transition={{ duration: 0.4 }}
                                className="relative h-full w-full"
                            >
                                <Image
                                    src={member.image}
                                    alt={member.name}
                                    fill
                                    className="object-cover"
                                />
                            </motion.div>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                        </div>

                        <CardContent className="p-6">
                            {/* Nom et rôle */}
                            <motion.h3
                                className="mb-2 text-xl font-bold text-[#010B40] font-ubuntu"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.1 + 0.2 }}
                            >
                                {member.name}
                            </motion.h3>

                            <motion.p
                                className="mb-4 text-sm font-semibold text-[#F13544] font-ubuntu"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.1 + 0.3 }}
                            >
                                {member.role}
                            </motion.p>

                            {/* Skills tags */}
                            <div className="mb-4 flex flex-wrap gap-2">
                                {member.skills.map((skill, i) => (
                                    <motion.span
                                        key={skill}
                                        initial={{ opacity: 0, scale: 0 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: index * 0.1 + 0.4 + i * 0.05 }}
                                        className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600 font-century-gothic"
                                    >
                                        {skill}
                                    </motion.span>
                                ))}
                            </div>

                            {/* Indicateur de survol */}
                            <motion.div
                                className="text-center text-xs text-gray-400 font-century-gothic"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: index * 0.1 + 0.5 }}
                            >
                                Survolez pour plus d'infos
                            </motion.div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Back Card */}
                <motion.div
                    animate={{
                        rotateY: isFlipped ? 0 : -180,
                        opacity: isFlipped ? 1 : 0
                    }}
                    transition={{ duration: 0.6, type: "spring" }}
                    className="absolute inset-0 backface-hidden"
                    style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: isFlipped ? 1 : 0 }}
                >
                    <Card className="h-full overflow-hidden shadow-lg bg-gradient-to-br from-[#010B40] to-[#010B40]/95">
                        <CardContent className="flex h-full flex-col justify-between p-6">
                            <div>
                                <div className="mb-4 flex justify-center">
                                    <Quote className="h-8 w-8 text-[#F13544] opacity-50" />
                                </div>
                                <p className="mb-6 text-sm text-gray-200 leading-relaxed font-century-gothic">
                                    {member.bio}
                                </p>

                                <div className="mb-6 space-y-2">
                                    <h4 className="text-xs font-semibold text-[#F13544] font-ubuntu">Réalisations</h4>
                                    {member.achievements.map((achievement, i) => (
                                        <div key={i} className="flex items-center space-x-2 text-xs text-gray-300">
                                            <Award className="h-3 w-3 text-[#F13544]" />
                                            <span>{achievement}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Social Links */}
                            <div className="flex justify-center space-x-3 pt-4 border-t border-white/10">
                                {member.socials.linkedin && (
                                    <motion.a
                                        href={member.socials.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        whileHover={{ scale: 1.1, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="rounded-full bg-white/10 p-2 text-white hover:bg-[#F13544] transition-colors"
                                    >
                                        <Linkedin className="h-4 w-4" />
                                    </motion.a>
                                )}
                                {member.socials.twitter && (
                                    <motion.a
                                        href={member.socials.twitter}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        whileHover={{ scale: 1.1, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="rounded-full bg-white/10 p-2 text-white hover:bg-[#F13544] transition-colors"
                                    >
                                        <Twitter className="h-4 w-4" />
                                    </motion.a>
                                )}
                                {member.socials.github && (
                                    <motion.a
                                        href={member.socials.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        whileHover={{ scale: 1.1, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="rounded-full bg-white/10 p-2 text-white hover:bg-[#F13544] transition-colors"
                                    >
                                        <Github className="h-4 w-4" />
                                    </motion.a>
                                )}
                                {member.socials.email && (
                                    <motion.a
                                        href={`mailto:${member.socials.email}`}
                                        whileHover={{ scale: 1.1, y: -2 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="rounded-full bg-white/10 p-2 text-white hover:bg-[#F13544] transition-colors"
                                    >
                                        <Mail className="h-4 w-4" />
                                    </motion.a>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            </div>
        </motion.div>
    )
}

export function TeamSection() {
    const sectionRef = useRef(null)
    const isInView = useInView(sectionRef, { once: true, amount: 0.2 })
    const [visibleMembers, setVisibleMembers] = useState(4)

    const loadMore = () => {
        setVisibleMembers(prev => Math.min(prev + 2, teamMembers.length))
    }

    return (
        <section ref={sectionRef} className="relative py-24 overflow-hidden bg-gradient-to-b from-gray-50 to-white">
            {/* Éléments décoratifs */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div
                    className="absolute top-0 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-[#F13544]/5 blur-3xl"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 10, repeat: Infinity }}
                />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* En-tête de section */}
                <motion.div
                    className="mb-16 text-center"
                    initial={{ opacity: 0, y: 30 }}
                    animate={isInView ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 0.6 }}
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={isInView ? { scale: 1 } : { scale: 0 }}
                        transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                        className="inline-flex items-center justify-center mb-4"
                    >
                        <div className="h-12 w-12 rounded-full bg-gradient-to-r from-[#F13544]/10 to-[#010B40]/10 flex items-center justify-center">
                            <Users className="h-6 w-6 text-[#F13544]" />
                        </div>
                    </motion.div>

                    <motion.h2
                        className="mb-4 text-4xl font-bold md:text-5xl font-ubuntu bg-gradient-to-r from-[#010B40] to-[#010B40]/80 bg-clip-text text-transparent"
                    >
                        Notre Équipe Passionnée
                    </motion.h2>

                    <motion.div className="mx-auto h-1 w-20 bg-gradient-to-r from-[#F13544] to-[#010B40] rounded-full mb-6" />

                    <motion.p
                        className="mx-auto max-w-2xl text-lg text-gray-600 font-century-gothic"
                    >
                        Des experts dédiés à la transformation numérique de Madagascar
                    </motion.p>
                </motion.div>

                {/* Grille des membres */}
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {teamMembers.slice(0, visibleMembers).map((member, index) => (
                        <TeamCard key={member.id} member={member} index={index} />
                    ))}
                </div>

                {/* Bouton Voir plus */}
                {visibleMembers < teamMembers.length && (
                    <motion.div
                        className="mt-12 text-center"
                        initial={{ opacity: 0, y: 30 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ delay: 0.5 }}
                    >
                        <Button
                            onClick={loadMore}
                            className="bg-gradient-to-r from-[#010B40] to-[#010B40]/90 hover:shadow-xl transition-all duration-300"
                        >
                            Voir plus de membres
                        </Button>
                    </motion.div>
                )}

                {/* CTA Rejoindre l'équipe */}
                <motion.div
                    className="mt-20 rounded-2xl bg-gradient-to-r from-[#010B40] to-[#010B40]/95 p-8 text-center text-white shadow-xl"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={isInView ? { opacity: 1, scale: 1 } : {}}
                    transition={{ delay: 0.6, type: "spring" }}
                >
                    <h3 className="mb-4 text-2xl font-bold font-ubuntu">
                        Vous voulez rejoindre notre équipe ?
                    </h3>
                    <p className="mb-6 text-gray-300 font-century-gothic">
                        Nous sommes toujours à la recherche de talents passionnés par l'inclusion numérique.
                    </p>
                    <Link href="/contact">
                        <Button
                            variant="outline"
                            className="border-white text-white hover:bg-white hover:text-[#010B40] transition-all duration-300"
                        >
                            Postuler maintenant
                            <Heart className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </motion.div>
            </div>
        </section>
    )
}