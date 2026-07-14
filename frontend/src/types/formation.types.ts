// src/types/formation.types.ts
// src/types/formation.types.ts
export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
        hasNext?: boolean;
        hasPrev?: boolean;
    };
    message?: string;
}

export interface Formation {
    _id: string;
    title: string;
    slug: string;
    description: string;
    shortDescription?: string;
    content: string;
    category: string;
    level: string;
    duration: string | { value: number; unit: string };
    price: {
        amount: number;
        isFree: boolean;
        currency: string;
    };
    isPublished: boolean;
    isFeatured: boolean;
    stats: {
        students: number;
        rating: number;
        totalSessions: number;
    };
    prerequisites: string[];
    objectives: string[];
    maxParticipants?: number;
    createdBy: string | { 
        _id?: string;
        firstName: string; 
        lastName: string; 
        email: string;
        avatar?: string | null;
    };
    createdAt: string;
    updatedAt: string;
    deletedAt?: string;
}

export interface FormationSession {
    _id: string;
    formation: string | Formation;
    title?: string;
    description?: string;
    startDate: string;
    endDate: string;
    duration?: string;
    maxStudents: number;
    currentStudents: number;
    status: 'planifiee' | 'en_cours' | 'terminee' | 'annulee' | 'complete';
    location?: {
        type: 'physique' | 'en_ligne' | 'hybride';
        address?: string;
        city?: string;
        onlineLink?: string;
        platform?: string;
    };
    availableSpots?: number;
    isFull?: boolean;
    notes?: string;
    instructor?: string | {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface FormationStudent {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    registrationDate: string;
    status: 'enrolled' | 'in_progress' | 'completed' | 'dropped_out' | 'pending';
    paymentStatus?: 'paid' | 'pending' | 'failed' | 'refunded';
    progress: number;
    certificateIssued: boolean;
    certificateUrl?: string;
    registrationNumber?: string;
    motivation?: string;
    attendedAt?: string;
    notes?: string;
    sessions?: string[];
    completedAt?: string;
}

export interface FormationFilters {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    level?: string;
    isFeatured?: boolean;
    isFree?: boolean;
    isPublished?: boolean;
    sortBy?: 'title' | 'createdAt' | 'updatedAt' | 'students' | 'rating';
    sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
        hasNext?: boolean;
        hasPrev?: boolean;
    };
    message?: string;
}

export interface FormationStats {
    totalStudents: number;
    totalSessions: number;
    averageRating: number;
    completionRate: number;
    certificatesIssued: number;
    totalRevenue: number;
    studentsByStatus: Array<{
        status: string;
        count: number;
    }>;
    sessionsByStatus: Array<{
        status: string;
        count: number;
    }>;
}

export interface FormationSessionFilters {
    status?: 'planifiee' | 'en_cours' | 'terminee' | 'annulee' | 'complete';
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
}

export interface FormationStudentFilters {
    status?: 'enrolled' | 'in_progress' | 'completed' | 'dropped_out' | 'pending';
    page?: number;
    limit?: number;
    search?: string;
}