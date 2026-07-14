// src/types/team.types.ts
export interface TeamMember {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    position: string;
    department: string;
    specialty?: string;
    bio?: string;
    avatar?: {
        url: string;
        publicId: string;
    };
    socialLinks?: {
        linkedin?: string;
        github?: string;
        twitter?: string;
        facebook?: string;
        instagram?: string;
        website?: string;
    };
    isActive: boolean;
    isFounder: boolean;
    displayOrder: number;
    joinedAt?: string;
    createdAt: string;
    updatedAt: string;
}

export interface TeamMemberFilters {
    page?: number;
    limit?: number;
    search?: string;
    department?: string;
    isActive?: boolean;
    isFounder?: boolean;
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