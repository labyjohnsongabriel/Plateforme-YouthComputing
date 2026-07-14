// src/types/project.types.ts
export interface Project {
    _id: string;
    title: string;
    slug: string;
    description: string;
    content: string;
    category: string;
    status: 'planifie' | 'en_cours' | 'termine' | 'suspendu';
    year: number;
    technologies: string[];
    teamMembers: Array<{
        _id: string;
        name: string;
        role: string;
        photo?: string;
        linkedin?: string;
    }>;
    featuredImage?: {
        url: string;
        publicId: string;
    };
    gallery?: Array<{
        url: string;
        caption: string;
    }>;
    goals: string[];
    results: string[];
    githubLink?: string;
    demoLink?: string;
    isPublished: boolean;
    isFeatured: boolean;
    stats: {
        views: number;
        likes: number;
        shares: number;
    };
    createdBy: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    createdAt: string;
    updatedAt: string;
}

export interface ProjectFilters {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: string;
    year?: number;
    isFeatured?: boolean;
    isPublished?: boolean;
}

export interface PaginatedResponse<T> {
    success: boolean;
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}