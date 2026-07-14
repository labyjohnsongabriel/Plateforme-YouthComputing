// src/types/partner.types.ts
export interface Partner {
    _id: string
    name: string
    logo?: string
    type: 'financier' | 'technique' | 'institutionnel' | 'mediatique' | 'formation' | 'recherche'
    description: string
    website?: string
    email?: string
    phone?: string
    address?: string
    isActive: boolean
    isFeatured: boolean
    order: number
    createdAt: string
    updatedAt: string
}

export interface PartnerFilters {
    page?: number
    limit?: number
    search?: string
    type?: string
    isActive?: boolean
    isFeatured?: boolean
}

export interface PartnerResponse {
    data: Partner[]
    pagination: {
        page: number
        limit: number
        total: number
        pages: number
    }
}

export interface PartnerStats {
    total: number
    active: number
    inactive: number
    byType: Array<{ type: string; count: number }>
    featured: number
}