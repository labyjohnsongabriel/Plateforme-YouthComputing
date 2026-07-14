// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'
import { Providers } from '@/components/providers/Providers'

export const metadata: Metadata = {
    title: 'Youth Computing - Promotion de l\'inclusion numérique à Madagascar',
    description: 'Association dédiée à la promotion de l\'inclusion numérique et l\'utilisation des NTIC pour les jeunes, les femmes et les personnes vulnérables à Madagascar.',
    keywords: 'Youth Computing, NTIC, Madagascar, formation numérique, inclusion numérique, communauté Y2C',
    authors: [{ name: 'Youth Computing' }],
    metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
    openGraph: {
        title: 'Youth Computing - Inclusion Numérique à Madagascar',
        description: 'Rejoignez la communauté Youth Computing pour l\'inclusion numérique',
        url: 'https://youthcomputing.mg',
        siteName: 'Youth Computing',
        images: [
            {
                url: '/frontend//public/images/YouthComputing.png',
                width: 1200,
                height: 630,
                alt: 'Youth Computing',
            },
        ],
        locale: 'fr_FR',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'Youth Computing',
        description: 'Promotion de l\'inclusion numérique à Madagascar',
        images: ['/images/og-image.png'],
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="fr" suppressHydrationWarning>
            <body className="min-h-screen bg-white font-century-gothic">
                <Providers>
                    {children}
                </Providers>
            </body>
        </html>
    )
}