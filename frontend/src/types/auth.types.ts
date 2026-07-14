// src/types/auth.types.ts

// ✅ Types pour les requêtes d'authentification
export interface RegisterRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    username?: string; // ✅ Ajout du username (optionnel)
}

export interface RegisterResponse {
    success: boolean;
    message: string;
    data?: {
        user: User;
    };
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    accessToken: string;
    refreshToken: string;
    user: User;
}

export interface ForgotPasswordRequest {
    email: string;
}

export interface ResetPasswordRequest {
    password: string;
    confirmPassword: string;
}

export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

// ✅ Interface User complète et cohérente
export interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    username?: string | null; // ✅ Ajout du username (peut être null)
    isActive: boolean;
    isEmailVerified: boolean;
    phone?: string;
    city?: string;
    status?: 'active' | 'inactive' | 'blocked' | 'pending';
    onlineStatus?: 'online' | 'offline' | 'busy' | 'away';
    lastSeen?: string;
    lastLogin?: string;
    avatar?: string | {
        url: string;
        publicId?: string;
    } | null; // ✅ Support des deux formats
    fullName?: string; // ✅ Optionnel car c'est un virtual
    createdAt: string;
    updatedAt: string;
    // ✅ Champs optionnels supplémentaires
    preferences?: {
        notifications?: boolean;
        newsletter?: boolean;
        language?: string;
    };
    stats?: {
        formations?: number;
        projects?: number;
        articles?: number;
        badges?: number;
        points?: number;
    };
    badges?: Array<{
        badgeId: string;
        name: string;
        earnedAt: string;
    }>;
}

// ✅ Interface pour l'état d'authentification
export interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}

// ✅ Interface pour le contexte d'authentification (si besoin)
export interface AuthContextValue extends AuthState {
    login: (email: string, password: string) => Promise<User>;
    register: (data: RegisterRequest) => Promise<void>;
    logout: () => Promise<void>;
    forgotPassword: (email: string) => Promise<void>;
    resetPassword: (token: string, password: string, confirmPassword: string) => Promise<void>;
    updateUser: (user: User) => void;
    hasRole: (roles: string | string[]) => boolean;
}

// ✅ Types utilitaires
export type UserRole = 'visitor' | 'contributor' | 'editor' | 'admin' | 'super_admin';

export interface UserStats {
    formations: number;
    projects: number;
    articles: number;
    badges: number;
    points: number;
}

export interface UserPreferences {
    notifications: boolean;
    newsletter: boolean;
    language: string;
}

// ✅ Interface pour les réponses d'API paginées (si besoin)
export interface PaginatedResponse<T> {
    success: boolean;
    message: string;
    data: {
        items: T[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}