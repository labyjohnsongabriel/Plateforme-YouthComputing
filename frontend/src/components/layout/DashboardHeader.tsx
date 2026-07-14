// src/components/layout/DashboardHeader.tsx
'use client'

import { Menu, Bell, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface DashboardHeaderProps {
    onMenuClick: () => void
}

export function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
    return (
        <header className="fixed left-0 right-0 top-0 z-40 bg-white shadow-sm">
            <div className="flex h-16 items-center justify-between px-4">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={onMenuClick} className="hover:bg-gray-100">
                        <Menu className="h-5 w-5" />
                    </Button>
                    <div className="hidden md:block">
                        <span className="text-lg font-bold text-[#010B40]">
                            Youth <span className="text-[#F13544]">Computing</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="hidden md:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                            <Input
                                placeholder="Rechercher..."
                                className="w-80 pl-10 bg-gray-50 border-gray-200 focus:bg-white"
                            />
                        </div>
                    </div>

                    <Button variant="ghost" size="icon" className="relative">
                        <Bell className="h-5 w-5" />
                        <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
                    </Button>
                </div>
            </div>
        </header>
    )
}