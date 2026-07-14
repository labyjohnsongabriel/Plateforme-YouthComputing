export interface ContactFormData {
    name: string;
    email: string;
    phone?: string;
    subject: string;
    category: string;
    message: string;
}

export interface ContactMessage {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    subject: string;
    message: string;
    category: 'general' | 'formation' | 'partenariat' | 'presse' | 'technique' | 'autre';
    isRead: boolean;
    readAt?: Date;
    readBy?: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    isReplied: boolean;
    repliedAt?: Date;
    repliedBy?: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    replyMessage?: string;
    priority: 'low' | 'medium' | 'high';
    ipAddress?: string;
    userAgent?: string;
    createdAt: Date;
    updatedAt: Date;
}

export interface MessageStats {
    total: number;
    unread: number;
    unreplied: number;
    today: number;
    last7Days: number;
    last30Days: number;
    byCategory: Array<{ _id: string; count: number }>;
    byPriority: Array<{ _id: string; count: number }>;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
}

export interface MessageFilters {
    status?: 'read' | 'unread' | 'replied' | 'unreplied';
    category?: string;
    priority?: string;
    page?: number;
    limit?: number;
    search?: string;
}