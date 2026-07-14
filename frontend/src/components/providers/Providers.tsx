// components/providers/Providers.tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/contexts/AuthContext'
import { SocketProvider } from '@/contexts/SocketContext'

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
        },
    },
})

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <SocketProvider>
                    {children}
                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#010B40', // Bleu Marine Youth Computing
                                color: '#fff',
                                borderRadius: '12px',
                                padding: '16px',
                                fontFamily: 'Century Gothic, sans-serif',
                            },
                            success: {
                                duration: 3000,
                                iconTheme: {
                                    primary: '#F13544', // Fuchsia Youth Computing
                                    secondary: '#fff',
                                },
                                style: {
                                    background: '#010B40',
                                    color: '#fff',
                                },
                            },
                            error: {
                                duration: 4000,
                                iconTheme: {
                                    primary: '#F13544',
                                    secondary: '#fff',
                                },
                                style: {
                                    background: '#010B40',
                                    color: '#fff',
                                },
                            },
                            loading: {
                                style: {
                                    background: '#010B40',
                                    color: '#fff',
                                },
                            },
                        }}
                    />
                </SocketProvider>
            </AuthProvider>
        </QueryClientProvider>
    )
}