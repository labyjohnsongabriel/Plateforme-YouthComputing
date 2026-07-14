// src/services/partner.service.ts
import api from './http/api'
import type { Partner, PartnerFilters, PartnerResponse, PartnerStats } from '@/types/partner.types'

class PartnerService {
    private basePath = '/partners'

    async getPartners(filters?: PartnerFilters): Promise<PartnerResponse> {
        const params = new URLSearchParams()
        if (filters?.page) params.append('page', filters.page.toString())
        if (filters?.limit) params.append('limit', filters.limit.toString())
        if (filters?.search) params.append('search', filters.search)
        if (filters?.type) params.append('type', filters.type)
        if (filters?.isActive !== undefined) params.append('isActive', String(filters.isActive))
        if (filters?.isFeatured !== undefined) params.append('isFeatured', String(filters.isFeatured))

        const response = await api.get(`${this.basePath}?${params.toString()}`)
        return response.data
    }

    async getPartnerById(id: string): Promise<Partner> {
        const response = await api.get(`${this.basePath}/${id}`)
        return response.data.data
    }

    async createPartner(data: Partial<Partner>): Promise<Partner> {
        const response = await api.post(this.basePath, data)
        return response.data.data
    }

    async updatePartner(id: string, data: Partial<Partner>): Promise<Partner> {
        const response = await api.put(`${this.basePath}/${id}`, data)
        return response.data.data
    }

    async deletePartner(id: string): Promise<void> {
        await api.delete(`${this.basePath}/${id}`)
    }

    async toggleActive(id: string): Promise<Partner> {
        const response = await api.patch(`${this.basePath}/${id}/toggle-active`)
        return response.data.data
    }

    async toggleFeatured(id: string): Promise<Partner> {
        const response = await api.patch(`${this.basePath}/${id}/toggle-featured`)
        return response.data.data
    }

    async getStats(): Promise<PartnerStats> {
        const response = await api.get(`${this.basePath}/stats`)
        return response.data.data
    }

    async getActivePartners(limit?: number): Promise<Partner[]> {
        const params = limit ? `?limit=${limit}` : ''
        const response = await api.get(`${this.basePath}/active${params}`)
        return response.data.data
    }

    async getFeaturedPartners(): Promise<Partner[]> {
        const response = await api.get(`${this.basePath}/featured`)
        return response.data.data
    }
}

export const partnerService = new PartnerService()
export default partnerService