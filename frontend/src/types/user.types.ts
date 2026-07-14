// src/types/user.types.ts

export interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    city?: string;
    username?: string;
    avatar?: {
        url: string;
        publicId: string;
    } | string; // Support des deux formats
    role: 'visitor' | 'contributor' | 'editor' | 'admin' | 'super_admin';
    isActive: boolean;
    isEmailVerified: boolean;
    preferences?: {
        notifications: boolean;
        newsletter: boolean;
        language: string;
    };
    lastLogin?: Date;
    lastActivity?: Date;
    lastIp?: string;
    lastUserAgent?: string;
    createdAt: Date;
    updatedAt: Date;
    fullName?: string;
    isLocked?: boolean;
    // Champs additionnels pour le profil
    title?: string;
    department?: string;
    company?: string;
    location?: string;
    bio?: string;
    website?: string;
    linkedin?: string;
    twitter?: string;
    github?: string;
    skills?: string[];
    experience?: number;
    // Statistiques
    stats?: {
        formations: number;
        projects: number;
        articles: number;
        badges: number;
        points: number;
    };
    // Activités
    activityLog?: Array<{
        action: string;
        ip: string;
        userAgent: string;
        timestamp: Date;
    }>;
}

export interface UserFilters {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    isActive?: boolean;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}

export interface UserStats {
    total: number;
    active: number;
    inactive: number;
    banned: number;
    verified: number;
    lastWeek: number;
    byRole: Array<{ _id: string; count: number }>;
}

// ─── FONCTIONS UTILITAIRES ──────────────────────────────────────────────────

/**
 * ✅ Obtient l'URL de l'avatar à partir de l'objet utilisateur
 * Supporte les formats string et objet
 */
export const getAvatarUrl = (user: User | null | undefined): string | null => {
    if (!user) return null;
    
    // Si l'avatar est une chaîne de caractères
    if (typeof user.avatar === 'string') {
        return user.avatar || null;
    }
    
    // Si l'avatar est un objet avec url
    if (user.avatar && typeof user.avatar === 'object' && 'url' in user.avatar) {
        return user.avatar.url || null;
    }
    
    return null;
};

/**
 * ✅ Vérifie si l'utilisateur a un avatar
 */
export const hasAvatar = (user: User | null | undefined): boolean => {
    if (!user) return false;
    if (typeof user.avatar === 'string') {
        return !!user.avatar;
    }
    if (user.avatar && typeof user.avatar === 'object' && 'url' in user.avatar) {
        return !!user.avatar.url;
    }
    return false;
};

/**
 * ✅ Crée un objet avatar à partir d'une URL
 */
export const createAvatarObject = (url: string): { url: string; publicId: string } => {
    const publicId = url.split('/').pop()?.split('.')[0] || `avatar-${Date.now()}`;
    return {
        url: url,
        publicId: publicId
    };
};

/**
 * ✅ Normalise l'avatar pour le stockage en base de données
 * Convertit une chaîne en objet si nécessaire
 */
export const normalizeAvatar = (avatar: string | { url: string; publicId: string } | null | undefined): { url: string; publicId: string } | null => {
    if (!avatar) return null;
    
    if (typeof avatar === 'string') {
        return createAvatarObject(avatar);
    }
    
    if (typeof avatar === 'object' && 'url' in avatar) {
        return {
            url: avatar.url,
            publicId: avatar.publicId || avatar.url.split('/').pop()?.split('.')[0] || `avatar-${Date.now()}`
        };
    }
    
    return null;
};

/**
 * ✅ Récupère l'URL d'avatar avec fallback
 */
export const getAvatarWithFallback = (user: User | null | undefined, fallback: string = ''): string => {
    const url = getAvatarUrl(user);
    return url || fallback;
};

/**
 * ✅ Vérifie si un utilisateur a un rôle spécifique
 */
export const hasRole = (user: User | null | undefined, roles: string | string[]): boolean => {
    if (!user) return false;
    const userRole = user.role;
    if (Array.isArray(roles)) {
        return roles.includes(userRole);
    }
    return userRole === roles;
};

/**
 * ✅ Vérifie si l'utilisateur est un administrateur
 */
export const isAdmin = (user: User | null | undefined): boolean => {
    if (!user) return false;
    return ['admin', 'super_admin'].includes(user.role);
};

/**
 * ✅ Vérifie si l'utilisateur est un super admin
 */
export const isSuperAdmin = (user: User | null | undefined): boolean => {
    if (!user) return false;
    return user.role === 'super_admin';
};

/**
 * ✅ Obtient le nom complet de l'utilisateur
 */
export const getFullName = (user: User | null | undefined): string => {
    if (!user) return '';
    return `${user.firstName} ${user.lastName}`;
};

/**
 * ✅ Obtient les initiales de l'utilisateur
 */
export const getInitials = (user: User | null | undefined): string => {
    if (!user) return 'U';
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return `${first}${last}`.toUpperCase() || 'U';
};

/**
 * ✅ Formate la date de création
 */
export const formatCreatedAt = (user: User | null | undefined): string => {
    if (!user) return '';
    return new Date(user.createdAt).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

/**
 * ✅ Vérifie si le compte est actif
 */
export const isActive = (user: User | null | undefined): boolean => {
    if (!user) return false;
    return user.isActive === true;
};

/**
 * ✅ Vérifie si l'email est vérifié
 */
export const isEmailVerified = (user: User | null | undefined): boolean => {
    if (!user) return false;
    return user.isEmailVerified === true;
};

// ─── CONSTANTES ──────────────────────────────────────────────────────────────

export const ROLES = {
    VISITOR: 'visitor',
    CONTRIBUTOR: 'contributor',
    EDITOR: 'editor',
    ADMIN: 'admin',
    SUPER_ADMIN: 'super_admin',
} as const;

export const ROLE_LABELS: Record<string, string> = {
    [ROLES.VISITOR]: 'Visiteur',
    [ROLES.CONTRIBUTOR]: 'Contributeur',
    [ROLES.EDITOR]: 'Éditeur',
    [ROLES.ADMIN]: 'Administrateur',
    [ROLES.SUPER_ADMIN]: 'Super Admin',
};

export const ROLE_COLORS: Record<string, string> = {
    [ROLES.VISITOR]: 'text-gray-500 bg-gray-50',
    [ROLES.CONTRIBUTOR]: 'text-emerald-600 bg-emerald-50',
    [ROLES.EDITOR]: 'text-blue-600 bg-blue-50',
    [ROLES.ADMIN]: 'text-amber-600 bg-amber-50',
    [ROLES.SUPER_ADMIN]: 'text-red-600 bg-red-50',
};

export const STATUS_LABELS = {
    active: 'Actif',
    inactive: 'Inactif',
    banned: 'Banni',
} as const;

export const STATUS_COLORS = {
    active: 'text-emerald-600 bg-emerald-50',
    inactive: 'text-gray-500 bg-gray-50',
    banned: 'text-red-600 bg-red-50',
} as const;