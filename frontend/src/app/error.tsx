'use client'

import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {

    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">

            <div className="text-center p-8 bg-white rounded-2xl shadow-lg">

                <h1 className="text-6xl font-bold text-red-500 mb-4">
                    !
                </h1>

                <h2 className="text-2xl font-bold text-gray-800 mb-2">
                    Une erreur est survenue
                </h2>

                <p className="text-gray-600 mb-6">
                    {error.message ||
                        "Quelque chose s'est mal passé. Veuillez réessayer."}
                </p>

                <Button
                    variant="gradient"
                    onClick={() => reset()}
                >
                    Réessayer
                </Button>

            </div>

        </div>
    )
}