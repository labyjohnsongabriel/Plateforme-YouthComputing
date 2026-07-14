// src/app/(admin)/admin/parametres/page.tsx
'use client'

import { useState, useEffect, useCallback } from 'react'
import { 
    Save, Globe, Mail, Shield, Bell, Palette, 
    Loader2, CheckCircle, AlertCircle, Eye, EyeOff,
    RefreshCw, Server, Database, User, Lock, Key,
    Smartphone, Laptop, Globe2, MessageSquare, 
    UserPlus, Users, Settings as SettingsIcon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import toast from 'react-hot-toast'
import { useAuth } from '@/contexts/AuthContext'
import { useSocket } from '@/contexts/SocketContext'

interface Settings {
    // Général
    siteName: string
    siteDescription: string
    contactEmail: string
    contactPhone: string
    address: string
    timezone: string
    language: string
    
    // Email
    smtpHost: string
    smtpPort: string
    smtpUser: string
    smtpPass: string
    smtpSecure: boolean
    emailFrom: string
    emailFromName: string
    
    // Sécurité
    maintenanceMode: boolean
    allowRegistration: boolean
    requireEmailVerification: boolean
    maxLoginAttempts: number
    sessionTimeout: number
    twoFactorAuth: boolean
    
    // Notifications
    emailNotifications: boolean
    pushNotifications: boolean
    marketingEmails: boolean
    securityAlerts: boolean
    systemUpdates: boolean
    
    // Apparence
    primaryColor: string
    darkMode: boolean
    compactMode: boolean
}

const initialSettings: Settings = {
    siteName: 'Youth Computing',
    siteDescription: "Promotion de l'inclusion numérique à Madagascar",
    contactEmail: 'contact@youthcomputing.mg',
    contactPhone: '+261 34 00 000 00',
    address: 'Fianarantsoa, Madagascar',
    timezone: 'Indian/Antananarivo',
    language: 'fr',
    
    smtpHost: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUser: '',
    smtpPass: '',
    smtpSecure: false,
    emailFrom: 'noreply@youthcomputing.mg',
    emailFromName: 'Youth Computing',
    
    maintenanceMode: false,
    allowRegistration: true,
    requireEmailVerification: true,
    maxLoginAttempts: 5,
    sessionTimeout: 30,
    twoFactorAuth: false,
    
    emailNotifications: true,
    pushNotifications: false,
    marketingEmails: false,
    securityAlerts: true,
    systemUpdates: true,
    
    primaryColor: '#F13544',
    darkMode: false,
    compactMode: false,
}

export default function AdminParametresPage() {
    const { user } = useAuth()
    const { isConnected } = useSocket()
    const [settings, setSettings] = useState<Settings>(initialSettings)
    const [isLoading, setIsLoading] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [activeTab, setActiveTab] = useState('general')
    const [saved, setSaved] = useState(false)

    // Charger les paramètres
    const loadSettings = useCallback(async () => {
        setIsLoading(true)
        try {
            // Simuler un chargement d'API
            await new Promise(resolve => setTimeout(resolve, 500))
            // Ici, vous récupérerez les paramètres depuis l'API
            setSettings(initialSettings)
        } catch (error) {
            toast.error('Erreur lors du chargement des paramètres')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        loadSettings()
    }, [loadSettings])

    const handleChange = <K extends keyof Settings>(key: K, value: Settings[K]) => {
        setSettings(prev => ({ ...prev, [key]: value }))
        setSaved(false)
    }

    const handleSave = async () => {
        setIsSaving(true)
        try {
            // Simuler un enregistrement
            await new Promise(resolve => setTimeout(resolve, 1000))
            setSaved(true)
            toast.success('Paramètres enregistrés avec succès')
            
            // Notification WebSocket
            if (isConnected) {
                // Vous pouvez envoyer une notification via WebSocket
            }
        } catch (error) {
            toast.error('Erreur lors de l\'enregistrement')
        } finally {
            setIsSaving(false)
        }
    }

    // Grouper les champs par section
    const generalFields = [
        { key: 'siteName', label: 'Nom du site', type: 'text', placeholder: 'Nom de votre site' },
        { key: 'siteDescription', label: 'Description', type: 'text', placeholder: 'Description du site' },
        { key: 'contactEmail', label: 'Email de contact', type: 'email', placeholder: 'contact@example.com' },
        { key: 'contactPhone', label: 'Téléphone', type: 'text', placeholder: '+261 XX XXX XXXX' },
        { key: 'address', label: 'Adresse', type: 'text', placeholder: 'Adresse physique' },
        { key: 'timezone', label: 'Fuseau horaire', type: 'select', options: ['Indian/Antananarivo', 'Europe/Paris', 'UTC'] },
        { key: 'language', label: 'Langue', type: 'select', options: ['fr', 'en', 'mg'] },
    ]

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 mx-auto mb-4 text-[#F13544] animate-spin" />
                    <p className="text-gray-500">Chargement des paramètres...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-6xl p-6 mx-auto space-y-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold text-[#010B40]">Paramètres</h1>
                        {isConnected ? (
                            <Badge variant="success" className="gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                En ligne
                            </Badge>
                        ) : (
                            <Badge variant="secondary" className="gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
                                Hors ligne
                            </Badge>
                        )}
                        {saved && (
                            <Badge variant="success" className="gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Sauvegardé
                            </Badge>
                        )}
                    </div>
                    <p className="text-sm text-gray-500">Configurez les paramètres de l'application</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        onClick={loadSettings}
                        disabled={isLoading}
                        className="gap-2"
                    >
                        <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                        Actualiser
                    </Button>
                    <Button
                        variant="gradient"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="gap-2 shadow-lg shadow-[#F13544]/25"
                    >
                        {isSaving ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Enregistrement...
                            </>
                        ) : (
                            <>
                                <Save className="w-4 h-4" />
                                Enregistrer
                            </>
                        )}
                    </Button>
                </div>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full max-w-3xl grid-cols-5 p-1 bg-white border rounded-xl">
                    <TabsTrigger value="general" className="gap-2 data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        <Globe className="w-4 h-4" />
                        Général
                    </TabsTrigger>
                    <TabsTrigger value="email" className="gap-2 data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        <Mail className="w-4 h-4" />
                        Email
                    </TabsTrigger>
                    <TabsTrigger value="securite" className="gap-2 data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        <Shield className="w-4 h-4" />
                        Sécurité
                    </TabsTrigger>
                    <TabsTrigger value="notifications" className="gap-2 data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        <Bell className="w-4 h-4" />
                        Notifications
                    </TabsTrigger>
                    <TabsTrigger value="apparence" className="gap-2 data-[state=active]:bg-[#F13544] data-[state=active]:text-white">
                        <Palette className="w-4 h-4" />
                        Apparence
                    </TabsTrigger>
                </TabsList>

                {/* Tab: Général */}
                <TabsContent value="general" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Globe className="w-5 h-5 text-[#F13544]" />
                                Informations générales
                            </CardTitle>
                            <CardDescription>
                                Configurez les informations principales du site
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                {generalFields.map((field) => (
                                    <div key={field.key} className={field.key === 'siteDescription' ? 'md:col-span-2' : ''}>
                                        <Label htmlFor={field.key} className="text-sm font-medium">
                                            {field.label}
                                        </Label>
                                        <Input
                                            id={field.key}
                                            type={field.type}
                                            value={settings[field.key as keyof Settings] as string}
                                            onChange={(e) => handleChange(field.key as keyof Settings, e.target.value)}
                                            placeholder={field.placeholder}
                                            className="mt-1.5"
                                        />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Email */}
                <TabsContent value="email" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Mail className="w-5 h-5 text-[#F13544]" />
                                Configuration email
                            </CardTitle>
                            <CardDescription>
                                Configurez les serveurs SMTP pour l'envoi d'emails
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="smtpHost">Serveur SMTP</Label>
                                    <Input
                                        id="smtpHost"
                                        value={settings.smtpHost}
                                        onChange={(e) => handleChange('smtpHost', e.target.value)}
                                        placeholder="smtp.gmail.com"
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="smtpPort">Port</Label>
                                    <Input
                                        id="smtpPort"
                                        value={settings.smtpPort}
                                        onChange={(e) => handleChange('smtpPort', e.target.value)}
                                        placeholder="587"
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="smtpUser">Utilisateur SMTP</Label>
                                    <Input
                                        id="smtpUser"
                                        value={settings.smtpUser}
                                        onChange={(e) => handleChange('smtpUser', e.target.value)}
                                        placeholder="user@example.com"
                                        className="mt-1.5"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="smtpPass">Mot de passe SMTP</Label>
                                    <div className="relative mt-1.5">
                                        <Input
                                            id="smtpPass"
                                            type={showPassword ? 'text' : 'password'}
                                            value={settings.smtpPass}
                                            onChange={(e) => handleChange('smtpPass', e.target.value)}
                                            placeholder="••••••••"
                                            className="pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute text-gray-400 -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <div className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                                        <div>
                                            <p className="font-medium">Connexion sécurisée (SSL/TLS)</p>
                                            <p className="text-sm text-gray-500">Utiliser une connexion chiffrée</p>
                                        </div>
                                        <Switch
                                            checked={settings.smtpSecure}
                                            onCheckedChange={(checked) => handleChange('smtpSecure', checked)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Sécurité */}
                <TabsContent value="securite" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="w-5 h-5 text-[#F13544]" />
                                Paramètres de sécurité
                            </CardTitle>
                            <CardDescription>
                                Configurez les options de sécurité de l'application
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-4">
                                {[
                                    { key: 'maintenanceMode', label: 'Mode maintenance', description: 'Activer le mode maintenance pour les travaux' },
                                    { key: 'allowRegistration', label: 'Inscriptions ouvertes', description: 'Autoriser les nouvelles inscriptions' },
                                    { key: 'requireEmailVerification', label: 'Vérification email requise', description: 'Les utilisateurs doivent vérifier leur email' },
                                    { key: 'twoFactorAuth', label: 'Authentification à deux facteurs', description: 'Renforcer la sécurité des comptes' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                                        <div>
                                            <p className="font-medium">{item.label}</p>
                                            <p className="text-sm text-gray-500">{item.description}</p>
                                        </div>
                                        <Switch
                                            checked={settings[item.key as keyof Settings] as boolean}
                                            onCheckedChange={(checked) => handleChange(item.key as keyof Settings, checked)}
                                        />
                                    </div>
                                ))}
                            </div>

                            <Separator />

                            <div className="grid gap-4 md:grid-cols-2">
                                <div>
                                    <Label htmlFor="maxLoginAttempts">Tentatives de connexion max</Label>
                                    <Input
                                        id="maxLoginAttempts"
                                        type="number"
                                        value={settings.maxLoginAttempts}
                                        onChange={(e) => handleChange('maxLoginAttempts', parseInt(e.target.value) || 5)}
                                        className="mt-1.5"
                                        min={1}
                                        max={10}
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="sessionTimeout">Durée de session (minutes)</Label>
                                    <Input
                                        id="sessionTimeout"
                                        type="number"
                                        value={settings.sessionTimeout}
                                        onChange={(e) => handleChange('sessionTimeout', parseInt(e.target.value) || 30)}
                                        className="mt-1.5"
                                        min={5}
                                        max={120}
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Notifications */}
                <TabsContent value="notifications" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="w-5 h-5 text-[#F13544]" />
                                Notifications
                            </CardTitle>
                            <CardDescription>
                                Configurez vos préférences de notifications
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-4">
                                {[
                                    { key: 'emailNotifications', label: 'Notifications par email', description: 'Recevoir les notifications par email' },
                                    { key: 'pushNotifications', label: 'Notifications push', description: 'Recevoir les notifications push' },
                                    { key: 'marketingEmails', label: 'Emails marketing', description: 'Recevoir des emails promotionnels' },
                                    { key: 'securityAlerts', label: 'Alertes de sécurité', description: 'Recevoir les alertes de sécurité' },
                                    { key: 'systemUpdates', label: 'Mises à jour système', description: 'Recevoir les notifications de mises à jour' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                                        <div>
                                            <p className="font-medium">{item.label}</p>
                                            <p className="text-sm text-gray-500">{item.description}</p>
                                        </div>
                                        <Switch
                                            checked={settings[item.key as keyof Settings] as boolean}
                                            onCheckedChange={(checked) => handleChange(item.key as keyof Settings, checked)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Tab: Apparence */}
                <TabsContent value="apparence" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Palette className="w-5 h-5 text-[#F13544]" />
                                Apparence
                            </CardTitle>
                            <CardDescription>
                                Personnalisez l'apparence de l'application
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="primaryColor">Couleur principale</Label>
                                <div className="flex items-center gap-4 mt-1.5">
                                    <input
                                        type="color"
                                        value={settings.primaryColor}
                                        onChange={(e) => handleChange('primaryColor', e.target.value)}
                                        className="w-12 h-12 border-2 border-gray-200 rounded-lg cursor-pointer"
                                    />
                                    <Input
                                        value={settings.primaryColor}
                                        onChange={(e) => handleChange('primaryColor', e.target.value)}
                                        className="max-w-[150px]"
                                    />
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-4">
                                {[
                                    { key: 'darkMode', label: 'Mode sombre', description: 'Activer le mode sombre' },
                                    { key: 'compactMode', label: 'Mode compact', description: 'Réduire l\'espacement des éléments' },
                                ].map((item) => (
                                    <div key={item.key} className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                                        <div>
                                            <p className="font-medium">{item.label}</p>
                                            <p className="text-sm text-gray-500">{item.description}</p>
                                        </div>
                                        <Switch
                                            checked={settings[item.key as keyof Settings] as boolean}
                                            onCheckedChange={(checked) => handleChange(item.key as keyof Settings, checked)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    )
}