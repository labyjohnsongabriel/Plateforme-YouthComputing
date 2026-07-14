export interface Offre {
    _id: string;
    titre: string;
    slug: string;
    description: string;
    type: 'cdi' | 'cdd' | 'stage' | 'alternance' | 'freelance' | 'volontariat';
    contrat: 'plein_temps' | 'mi_temps' | 'flexible';
    localisation: string;
    remote: boolean;
    departement: string;
    competences: string[];
    experience: {
        min: number;
        max: number;
    };
    niveau: 'debutant' | 'junior' | 'confirmé' | 'senior' | 'expert';
    salaire: {
        min: number;
        max: number;
        devise: string;
        aNegocier: boolean;
    };
    avantages: string[];
    missions: string[];
    profilRecherche?: string;
    dateLimite: string;
    isPublished: boolean;
    isFeatured: boolean;
    isUrgent: boolean;
    views: number;
    candidaturesCount: number;
    createdBy: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    createdAt: string;
    updatedAt: string;
}

// ============================================
// Types pour les Candidatures
// ============================================

export interface Candidature {
    _id: string;
    recrutement: Offre | string;
    offreId?: string; // Pour faciliter l'utilisation
    offreTitre?: string; // Pour l'affichage
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    cv: {
        url: string;
        publicId: string;
        originalName?: string;
        size?: number;
        mimeType?: string;
    };
    lettreMotivation?: string;
    portfolio?: string;
    linkedin?: string;
    github?: string;
    disponibilite: 'immediate' | '1_mois' | '2_mois' | '3_mois';
    salaireAttendu?: number;
    experience: number;
    niveauEtude?: 'bac' | 'bac+2' | 'bac+3' | 'bac+4' | 'bac+5' | 'doctorat';
    status: 'en_attente' | 'acceptee' | 'refusee' | 'entretien';
    notes?: string;
    createdAt: string;
    updatedAt?: string;
    viewedAt?: string;
    viewedBy?: string;
}

// ============================================
// Types pour les Filtres
// ============================================

export interface OffreFilters {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    departement?: string;
    niveau?: string;
    remote?: boolean;
    isPublished?: boolean;
    isUrgent?: boolean;
    isFeatured?: boolean;
    dateLimiteBefore?: string;
    dateLimiteAfter?: string;
}

export interface CandidatureFilters {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    offreId?: string;
    dateFrom?: string;
    dateTo?: string;
}

// ============================================
// Types pour les Réponses API
// ============================================

export interface ApiResponse<T> {
    success: boolean;
    data: T;
    message?: string;
    errors?: any[];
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

// ============================================
// Types pour les Statistiques
// ============================================

export interface OffreStats {
    total: number;
    published: number;
    draft: number;
    urgent: number;
    featured: number;
    expired: number;
    totalCandidatures: number;
    byType: Array<{
        _id: string;
        count: number;
        label?: string;
    }>;
    byDepartement: Array<{
        _id: string;
        count: number;
        label?: string;
    }>;
    byNiveau: Array<{
        _id: string;
        count: number;
        label?: string;
    }>;
    byStatus: Array<{
        _id: string;
        count: number;
        label?: string;
    }>;
    monthlyStats: Array<{
        month: string;
        year: number;
        count: number;
    }>;
    recentActivity: Array<{
        type: 'create' | 'update' | 'delete' | 'publish' | 'candidature';
        offreId: string;
        offreTitre: string;
        userId: string;
        userName: string;
        timestamp: string;
    }>;
}

export interface CandidatureStats {
    total: number;
    byStatus: Array<{
        _id: string;
        count: number;
        label?: string;
    }>;
    byOffre: Array<{
        _id: string;
        titre: string;
        count: number;
    }>;
    monthlyStats: Array<{
        month: string;
        year: number;
        count: number;
    }>;
    averageResponseTime: number; // en heures
    conversionRate: number; // pourcentage
}

// ============================================
// Types pour les Formulaires
// ============================================

export interface OffreFormData {
    titre: string;
    description: string;
    type: Offre['type'];
    contrat: Offre['contrat'];
    localisation: string;
    remote: boolean;
    departement: string;
    competences: string[];
    experienceMin: number;
    experienceMax: number;
    niveau: Offre['niveau'];
    salaireMin: number;
    salaireMax: number;
    salaireDevise: string;
    salaireNegocier: boolean;
    avantages: string[];
    missions: string[];
    profilRecherche?: string;
    dateLimite: string;
    isPublished: boolean;
    isFeatured: boolean;
    isUrgent: boolean;
}

export interface CandidatureFormData {
    nom: string;
    prenom: string;
    email: string;
    telephone: string;
    cv: File | null;
    lettreMotivation?: string;
    portfolio?: string;
    linkedin?: string;
    github?: string;
    disponibilite: Candidature['disponibilite'];
    salaireAttendu?: number;
    experience: number;
    niveauEtude?: Candidature['niveauEtude'];
}

// ============================================
// Types pour les Actions et Événements
// ============================================

export interface OffreAction {
    type: 'publish' | 'unpublish' | 'feature' | 'unfeature' | 'urgent' | 'unurgent' | 'delete' | 'duplicate';
    offreId: string;
    userId: string;
    timestamp: string;
}

export interface CandidatureAction {
    type: 'accept' | 'reject' | 'interview' | 'view' | 'download_cv';
    candidatureId: string;
    offreId: string;
    userId: string;
    notes?: string;
    timestamp: string;
}

// ============================================
// Types pour les Notifications
// ============================================

export interface RecrutementNotification {
    _id: string;
    type: 'new_candidature' | 'status_change' | 'deadline_approaching' | 'offre_expired';
    title: string;
    message: string;
    data: {
        offreId?: string;
        offreTitre?: string;
        candidatureId?: string;
        candidatureName?: string;
        status?: string;
    };
    isRead: boolean;
    createdAt: string;
}

// ============================================
// Constantes et Configurations
// ============================================

export const OFFRE_TYPES = {
    cdi: { label: 'CDI', value: 'cdi', color: 'emerald' },
    cdd: { label: 'CDD', value: 'cdd', color: 'blue' },
    stage: { label: 'Stage', value: 'stage', color: 'amber' },
    alternance: { label: 'Alternance', value: 'alternance', color: 'purple' },
    freelance: { label: 'Freelance', value: 'freelance', color: 'cyan' },
    volontariat: { label: 'Volontariat', value: 'volontariat', color: 'pink' },
} as const;

export const CONTRAT_TYPES = {
    plein_temps: { label: 'Plein temps', value: 'plein_temps' },
    mi_temps: { label: 'Mi-temps', value: 'mi_temps' },
    flexible: { label: 'Flexible', value: 'flexible' },
} as const;

export const NIVEAUX = {
    debutant: { label: 'Débutant', value: 'debutant', level: 1 },
    junior: { label: 'Junior', value: 'junior', level: 2 },
    confirmé: { label: 'Confirmé', value: 'confirmé', level: 3 },
    senior: { label: 'Senior', value: 'senior', level: 4 },
    expert: { label: 'Expert', value: 'expert', level: 5 },
} as const;

export const DISPONIBILITES = {
    immediate: { label: 'Immédiate', value: 'immediate', delay: 0 },
    '1_mois': { label: '1 mois', value: '1_mois', delay: 30 },
    '2_mois': { label: '2 mois', value: '2_mois', delay: 60 },
    '3_mois': { label: '3 mois', value: '3_mois', delay: 90 },
} as const;

export const NIVEAUX_ETUDES = {
    bac: { label: 'Baccalauréat', value: 'bac', level: 1 },
    'bac+2': { label: 'Bac+2 (BTS/DUT)', value: 'bac+2', level: 2 },
    'bac+3': { label: 'Bac+3 (Licence)', value: 'bac+3', level: 3 },
    'bac+4': { label: 'Bac+4 (Master 1)', value: 'bac+4', level: 4 },
    'bac+5': { label: 'Bac+5 (Master 2)', value: 'bac+5', level: 5 },
    doctorat: { label: 'Doctorat', value: 'doctorat', level: 6 },
} as const;

export const CANDIDATURE_STATUS = {
    en_attente: { label: 'En attente', value: 'en_attente', color: 'amber', icon: 'Clock' },
    acceptee: { label: 'Acceptée', value: 'acceptee', color: 'emerald', icon: 'CheckCircle' },
    refusee: { label: 'Refusée', value: 'refusee', color: 'red', icon: 'XCircle' },
    entretien: { label: 'Entretien', value: 'entretien', color: 'blue', icon: 'Users' },
} as const;

// ============================================
// Types pour les Départements
// ============================================

export const DEPARTEMENTS = {
    technique: { label: 'Technique', value: 'technique', icon: 'Code', color: '#3B82F6' },
    pedagogie: { label: 'Pédagogie', value: 'pedagogie', icon: 'BookOpen', color: '#8B5CF6' },
    communication: { label: 'Communication', value: 'communication', icon: 'MessageCircle', color: '#10B981' },
    administration: { label: 'Administration', value: 'administration', icon: 'Shield', color: '#F59E0B' },
    commercial: { label: 'Commercial', value: 'commercial', icon: 'TrendingUp', color: '#EC4899' },
    direction: { label: 'Direction', value: 'direction', icon: 'Target', color: '#06B6D4' },
} as const;

// ============================================
// Fonctions utilitaires
// ============================================

export const getOffreTypeLabel = (type: Offre['type']): string => {
    return OFFRE_TYPES[type]?.label || type;
};

export const getOffreTypeColor = (type: Offre['type']): string => {
    return OFFRE_TYPES[type]?.color || 'gray';
};

export const getNiveauLabel = (niveau: Offre['niveau']): string => {
    return NIVEAUX[niveau]?.label || niveau;
};

export const getNiveauLevel = (niveau: Offre['niveau']): number => {
    return NIVEAUX[niveau]?.level || 0;
};

export const getDisponibiliteLabel = (disponibilite: Candidature['disponibilite']): string => {
    return DISPONIBILITES[disponibilite]?.label || disponibilite;
};

export const getCandidatureStatusLabel = (status: Candidature['status']): string => {
    return CANDIDATURE_STATUS[status]?.label || status;
};

export const getCandidatureStatusColor = (status: Candidature['status']): string => {
    return CANDIDATURE_STATUS[status]?.color || 'gray';
};

export const getDepartementLabel = (departement: string): string => {
    return DEPARTEMENTS[departement as keyof typeof DEPARTEMENTS]?.label || departement;
};

export const isOffreExpired = (offre: Offre): boolean => {
    return new Date(offre.dateLimite) < new Date();
};

export const getOffreStatus = (offre: Offre): { label: string; color: string; icon: string } => {
    if (!offre.isPublished) {
        return { label: 'Brouillon', color: 'gray', icon: 'EyeOff' };
    }
    if (isOffreExpired(offre)) {
        return { label: 'Expirée', color: 'red', icon: 'AlertCircle' };
    }
    if (offre.isUrgent) {
        return { label: 'Urgente', color: 'red', icon: 'AlertCircle' };
    }
    if (offre.isFeatured) {
        return { label: 'À la une', color: 'amber', icon: 'Star' };
    }
    return { label: 'Publiée', color: 'green', icon: 'CheckCircle' };
};