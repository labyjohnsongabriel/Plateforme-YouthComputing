// src/types/event.types.ts
export interface Event {
    _id: string;
    title: string;
    slug: string;
    description: string;
    eventType: string;
    startDatetime: string;
    endDatetime: string;
    location: {
        type: 'physique' | 'en_ligne' | 'hybride';
        address?: string;
        city?: string;
        onlineLink?: string;
    };
    maxAttendees?: number;
    currentAttendees: number;
    isPaid: boolean;
    price?: {
        amount: number;
        currency: string;
    };
    image?: {
        url: string;
        publicId: string;
    };
    isPublished: boolean;
    isFeatured: boolean;
    registrationDeadline?: string;
    tags: string[];
    organizer?: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    speakers: Array<{
        name: string;
        bio: string;
        photo?: string;
    }>;
    agenda: Array<{
        time: string;
        title: string;
        description: string;
        speaker?: string;
    }>;
    createdAt: string;
    updatedAt: string;
}

export interface EventFilters {
    page?: number;
    limit?: number;
    search?: string;
    eventType?: string;
    isPublished?: boolean;
    isFeatured?: boolean;
    upcoming?: boolean;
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