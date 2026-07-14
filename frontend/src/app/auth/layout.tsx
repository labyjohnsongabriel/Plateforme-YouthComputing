// src/app/auth/layout.tsx
import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="relative min-h-screen overflow-hidden bg-slate-950">
            {/* Animated background mesh */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute rounded-full -top-40 -left-40 h-96 w-96 bg-blue-900/30 blur-3xl" />
                <div className="absolute rounded-full top-1/2 -right-40 h-80 w-80 bg-fuchsia-900/25 blur-3xl" />
                <div className="absolute bottom-0 rounded-full left-1/3 h-72 w-72 bg-indigo-900/20 blur-3xl" />
                {/* Grid pattern overlay */}
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                              linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
                        backgroundSize: '40px 40px',
                    }}
                />
            </div>

            {/* Brand watermark */}
            <div className="absolute text-xs font-medium tracking-widest uppercase -translate-x-1/2 pointer-events-none bottom-6 left-1/2 text-white/20">
                Youth Computing © 2025
            </div>

            {children}
        </div>
    )
}