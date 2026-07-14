// src/components/ui/UserAvatar.tsx
'use client';

import { useState, useEffect } from 'react';
import { User } from '@/types/user.types';
import { cn } from '@/lib/utils';

export interface UserAvatarProps {
    user: User | null | undefined;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    className?: string;
    onClick?: () => void;
    showStatus?: boolean;
    status?: 'online' | 'offline' | 'busy' | 'away';
    rounded?: 'full' | 'lg' | 'md' | 'sm';
    fallback?: string;
    loading?: 'lazy' | 'eager';
}

const sizeClasses = {
    xs: 'w-6 h-6 text-[8px]',
    sm: 'w-8 h-8 text-[10px]',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
    '2xl': 'w-28 h-28 text-3xl',
};

const roundedClasses = {
    full: 'rounded-full',
    lg: 'rounded-xl',
    md: 'rounded-lg',
    sm: 'rounded-md',
};

const statusClasses = {
    online: 'bg-emerald-500',
    offline: 'bg-gray-400',
    busy: 'bg-red-500',
    away: 'bg-amber-500',
};

const statusSizeClasses = {
    xs: 'w-1.5 h-1.5',
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-3.5 h-3.5',
    '2xl': 'w-4 h-4',
};

// ✅ Configuration de l'URL de base pour les uploads - PORT 5002
const getUploadsBaseUrl = () => {
    // Utiliser le port 5002 comme configuré dans server.js
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002/api/v1';
    // Extraire la base URL (sans /api/v1)
    const baseUrl = apiUrl.replace('/api/v1', '');
    return baseUrl;
};

// ✅ Fonction pour obtenir l'URL de l'avatar avec le bon port (5002)
export function getAvatarUrl(user: User | null | undefined): string | null {
    if (!user) return null;
    
    // Chercher l'avatar dans différentes propriétés
    let avatarPath: string | null = null;
    
    if (typeof user.avatar === 'string') {
        avatarPath = user.avatar;
    } else if (user.avatar && typeof user.avatar === 'object') {
        // @ts-ignore
        avatarPath = user.avatar.url || user.avatar.publicId || null;
    } else if (user.photo) {
        avatarPath = user.photo;
    } else if (user.profileImage) {
        avatarPath = user.profileImage;
    } else if (user.profilePicture) {
        avatarPath = user.profilePicture;
    }
    
    if (!avatarPath) return null;
    
    // ✅ Si c'est déjà une URL complète avec le bon port, la retourner
    if (avatarPath.startsWith('http://localhost:5002') || avatarPath.startsWith('https://localhost:5002')) {
        return avatarPath;
    }
    
    // ✅ Si c'est une URL complète mais sur un autre port, remplacer le port
    if (avatarPath.startsWith('http://localhost:5000')) {
        return avatarPath.replace('http://localhost:5000', 'http://localhost:5002');
    }
    
    // ✅ Si c'est une URL complète, la garder
    if (avatarPath.startsWith('http://') || avatarPath.startsWith('https://')) {
        return avatarPath;
    }
    
    // ✅ Construire l'URL complète avec le bon port (5002)
    const baseUrl = getUploadsBaseUrl();
    
    // Nettoyer le chemin
    const cleanPath = avatarPath.startsWith('/') ? avatarPath : `/${avatarPath}`;
    
    // ✅ Si le chemin commence par /uploads, le garder tel quel
    if (cleanPath.startsWith('/uploads')) {
        return `${baseUrl}${cleanPath}`;
    }
    
    // ✅ Sinon, ajouter /uploads/avatars/ par défaut
    return `${baseUrl}/uploads/avatars/${cleanPath.replace(/^\//, '')}`;
}

// ✅ Fonction pour obtenir les initiales
export function getInitials(user: User | null | undefined): string {
    if (!user) return 'U';
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase() || 'U';
}

// ✅ Fonction pour vérifier si l'utilisateur a un avatar
export function hasAvatar(user: User | null | undefined): boolean {
    if (!user) return false;
    const url = getAvatarUrl(user);
    return !!url && url.length > 0;
}

export function UserAvatar({ 
    user, 
    size = 'md', 
    className = '',
    onClick,
    showStatus = false,
    status = 'offline',
    rounded = 'full',
    fallback,
    loading = 'lazy'
}: UserAvatarProps) {
    const [imgError, setImgError] = useState(false);
    const [imgLoading, setImgLoading] = useState(true);
    const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
    
    // ✅ Mettre à jour l'URL de l'avatar quand l'utilisateur change
    useEffect(() => {
        setImgError(false);
        setImgLoading(true);
        const url = getAvatarUrl(user);
        setAvatarUrl(url);
        console.log('🖼️ Avatar URL:', url, 'for user:', user?.firstName, user?.lastName);
    }, [user]);
    
    const initials = getInitials(user);
    const sizeClass = sizeClasses[size] || sizeClasses.md;
    const roundedClass = roundedClasses[rounded] || roundedClasses.full;
    const statusClass = statusClasses[status] || statusClasses.offline;
    const statusSizeClass = statusSizeClasses[size] || statusSizeClasses.md;
    const displayFallback = fallback || initials || '?';

    // Si l'utilisateur n'existe pas
    if (!user) {
        return (
            <div 
                className={cn(
                    'bg-gray-200 flex items-center justify-center text-gray-400 font-bold',
                    sizeClass,
                    roundedClass,
                    className
                )}
            >
                <span>{fallback || '?'}</span>
            </div>
        );
    }

    // ✅ Si une URL d'avatar existe et pas d'erreur
    if (avatarUrl && !imgError) {
        return (
            <div className="relative inline-block">
                <div className={cn(
                    'relative overflow-hidden',
                    sizeClass,
                    roundedClass,
                    className,
                    onClick && 'cursor-pointer hover:opacity-80 transition-opacity'
                )}>
                    {/* Skeleton de chargement */}
                    {imgLoading && (
                        <div className="absolute inset-0 bg-gradient-to-br from-[#F13544]/10 to-[#F13544]/5 animate-pulse" />
                    )}
                    
                    <img
                        src={avatarUrl}
                        alt={`${user.firstName} ${user.lastName}`}
                        className={cn(
                            'w-full h-full object-cover',
                            roundedClass,
                            imgLoading ? 'opacity-0' : 'opacity-100',
                            'transition-opacity duration-300'
                        )}
                        onError={(e) => {
                            console.error('❌ Avatar load error:', avatarUrl);
                            console.log('🔄 Falling back to UI Avatars for:', user.firstName);
                            setImgError(true);
                            setImgLoading(false);
                        }}
                        onLoad={() => {
                            console.log('✅ Avatar loaded:', avatarUrl);
                            setImgLoading(false);
                        }}
                        onClick={onClick}
                        loading={loading}
                        draggable={false}
                        crossOrigin="anonymous"
                    />
                </div>
                
                {/* Indicateur de statut en ligne */}
                {showStatus && (
                    <span 
                        className={cn(
                            'absolute bottom-0 right-0 rounded-full border-2 border-white shadow-sm',
                            statusClass,
                            statusSizeClass
                        )}
                        title={status}
                    />
                )}
            </div>
        );
    }

    // ✅ Fallback: Utiliser UI Avatars (service externe fiable)
    const name = `${user.firstName} ${user.lastName}`.trim();
    const fallbackUrl = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=F13544&color=fff&size=128&bold=true`;
    
    return (
        <div className="relative inline-block">
            <div className={cn(
                'relative overflow-hidden',
                sizeClass,
                roundedClass,
                className,
                onClick && 'cursor-pointer hover:opacity-80 transition-opacity'
            )}>
                <img
                    src={fallbackUrl}
                    alt={name}
                    className={cn(
                        'w-full h-full object-cover',
                        roundedClass
                    )}
                    onError={() => {
                        console.error('❌ UI Avatars fallback also failed for:', name);
                        setImgError(true);
                    }}
                    onClick={onClick}
                    loading={loading}
                    draggable={false}
                    crossOrigin="anonymous"
                />
            </div>
            
            {showStatus && (
                <span 
                    className={cn(
                        'absolute bottom-0 right-0 rounded-full border-2 border-white shadow-sm',
                        statusClass,
                        statusSizeClass
                    )}
                    title={status}
                />
            )}
        </div>
    );
}

export default UserAvatar;