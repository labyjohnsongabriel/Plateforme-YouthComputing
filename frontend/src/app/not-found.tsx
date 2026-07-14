'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-marine to-secondary-fuchsia">
            <div className="container-custom text-center text-white">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <h1 className="text-9xl font-bold mb-4">404</h1>
                    <h2 className="text-3xl font-bold mb-4">Page non trouvée</h2>
                    <p className="text-gray-200 mb-8 max-w-md mx-auto">
                        Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Link href="/">
                            <Button variant="secondary" className="bg-white text-primary-marine hover:bg-gray-100">
                                <Home className="mr-2 h-4 w-4" />
                                Accueil
                            </Button>
                        </Link>
                        <Button variant="outline" className="border-white text-white hover:bg-white/10" onClick={() => window.history.back()}>
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Retour
                        </Button>
                    </div>
                </motion.div>
            </div>
        </div>
    )
}