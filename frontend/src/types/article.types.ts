// src/types/article.types.ts
export interface Article {
    _id: string;
    title: string;
    slug: string;
    content: string;
    excerpt: string;
    featuredImage?: {
        url: string;
        publicId: string;
        caption: string;
    };
    author: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatar?: { url: string };
    };
    category: string;
    tags: string[];
    isPublished: boolean;
    publishedAt?: string;
    isDraft: boolean;
    isFeatured: boolean;
    readTime: number;
    stats: {
        views: number;
        shares: number;
        likes: number;
    };
    seo?: {
        metaTitle: string;
        metaDescription: string;
        keywords: string[];
    };
    createdAt: string;
    updatedAt: string;
}

export interface ArticleFilters {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    status?: 'published' | 'draft';
    isFeatured?: boolean;
    author?: string;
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