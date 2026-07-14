'use client'

import { useState, useEffect } from 'react'
import { Bell, BellOff, CheckCircle, AlertCircle, Info, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface Notification {
    id: string
    title: string
    message: string
    type: 'info' | 'success' | 'warning' | 'error'
    read: boolean
    createdAt: Date
}

const mockNotifications: Notification[] = [
    {
        id: '1',
        title: 'Nouvelle inscription',
        message: 'Marie Rakoto s\'est inscrite à la formation Web',
        type: 'info',
        read: false,
        createdAt: new Date(),
    },
    {
        id: '2',
        title: 'Paiement reçu',
        message: 'Paiement de 25 000 Ar pour adhésion Y2C',
        type: 'success',
        read: false,
        createdAt: new Date(Date.now() - 3600000),
    },
    {
        id: '3',
        title: 'Rappel événement',
        message: 'Hackathon Y2C aura lieu dans 3 jours',
        type: 'warning',
        read: true,
        createdAt: new Date(Date.now() - 86400000),
    },
]

export function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>(mockNotifications)
    const [isOpen, setIsOpen] = useState(false)

    const unreadCount = notifications.filter(n => !n.read).length

    const markAsRead = (id: string) => {
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        )
    }

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }

    const deleteNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id))
    }

    const getIcon = (type: string) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="h-4 w-4 text-green-500" />
            case 'warning':
                return <AlertCircle className="h-4 w-4 text-yellow-500" />
            case 'error':
                return <AlertCircle className="h-4 w-4 text-red-500" />
            default:
                return <Info className="h-4 w-4 text-blue-500" />
        }
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <Badge className="absolute -right-1 -top-1 h-5 w-5 rounded-full p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                            {unreadCount}
                        </Badge>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-96 p-0" align="end">
                <div className="flex items-center justify-between p-4 border-b">
                    <h3 className="font-semibold">Notifications</h3>
                    {unreadCount > 0 && (
                        <Button variant="ghost" size="sm" onClick={markAllAsRead}>
                            Tout marquer comme lu
                        </Button>
                    )}
                </div>
                <ScrollArea className="h-96">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-40 text-gray-500">
                            <BellOff className="h-8 w-8 mb-2" />
                            <p>Aucune notification</p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {notifications.map((notification) => (
                                <div
                                    key={notification.id}
                                    className={cn(
                                        "p-4 hover:bg-gray-50 transition-colors relative",
                                        !notification.read && "bg-blue-50"
                                    )}
                                >
                                    <div className="flex gap-3">
                                        <div className="flex-shrink-0 mt-0.5">
                                            {getIcon(notification.type)}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-sm">{notification.title}</p>
                                            <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                                            <p className="text-xs text-gray-400 mt-2">
                                                {new Intl.RelativeTimeFormat('fr').format(
                                                    Math.floor((notification.createdAt.getTime() - Date.now()) / 1000 / 60),
                                                    'minute'
                                                )}
                                            </p>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 flex-shrink-0"
                                            onClick={() => deleteNotification(notification.id)}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                    {!notification.read && (
                                        <button
                                            className="absolute inset-0 w-full h-full opacity-0"
                                            onClick={() => markAsRead(notification.id)}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
                <Separator />
                <div className="p-2">
                    <Button variant="ghost" size="sm" className="w-full">
                        Voir toutes les notifications
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}