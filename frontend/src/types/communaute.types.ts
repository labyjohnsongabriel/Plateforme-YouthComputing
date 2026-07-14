// src/types/communaute.types.ts
export interface Y2CMember {
    _id: string
    name: string
    email: string
    phone?: string
    studentId?: string
    university?: string
    fieldOfStudy?: string
    graduationYear?: number
    status: 'en_attente' | 'actif' | 'expire' | 'refuse'
    membershipFeePaid: boolean
    membershipFeeAmount: number
    membershipFeeDate?: Date
    badgeNumber?: string
    joinedAt: Date
    expiresAt?: Date
    validatedBy?: string
    validatedAt?: Date
    activities: Array<{
        name: string
        participatedAt: Date
        notes?: string
    }>
    createdAt: Date
    updatedAt: Date
}

export interface Event {
    _id: string
    title: string
    description: string
    startDate: Date
    endDate?: Date
    location?: string
    isOnline: boolean
    eventType: 'hackathon' | 'meetup' | 'atelier' | 'webinaire' | 'formation' | 'y2c_activity'
    category?: string
    featured: boolean
    maxParticipants?: number
    currentParticipants?: number
    image?: string
    isPublished: boolean
}

export interface Discussion {
    id: number
    title: string
    author: string
    replies: number
    views: number
    lastActivity: string
    category: string
}

export interface MemberFilters {
    status?: string
    search?: string
    page?: number
    limit?: number
}