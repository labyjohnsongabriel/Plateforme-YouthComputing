// src/types/testimonial.types.ts
export interface Testimonial {
    _id: string;
    author: string;
    role: string;
    company?: string;
    avatar?: string;
    content: string;
    rating: number;
    isPublished: boolean;
    isFeatured: boolean;
    order: number;
    createdAt: string;
    updatedAt: string;
}

export interface TestimonialFilters {
    page?: number;
    limit?: number;
    search?: string;
    isPublished?: boolean;
    isFeatured?: boolean;
    minRating?: number;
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