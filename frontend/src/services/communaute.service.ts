// src/services/communaute.service.ts
import api from './http/api'
import type { Y2CMember, Event, Discussion, MemberFilters } from '@/types/communaute.types'

const API_BASE = '/y2c'

class CommunauteService {
    async getMembers(filters?: MemberFilters): Promise<{ data: Y2CMember[]; pagination?: any }> {
        try {
            const params = new URLSearchParams()
            if (filters?.status) params.append('status', filters.status)
            if (filters?.limit) params.append('limit', filters.limit.toString())
            if (filters?.page) params.append('page', filters.page.toString())
            if (filters?.search) params.append('search', filters.search)

            const response = await api.get(`${API_BASE}?${params.toString()}`)
            return response.data
        } catch (error) {
            console.error('Error fetching members:', error)
            throw error
        }
    }

    async getMemberById(id: string): Promise<Y2CMember> {
        try {
            const response = await api.get(`${API_BASE}/${id}`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching member:', error)
            throw error
        }
    }

    async registerMember(data: Partial<Y2CMember>): Promise<Y2CMember> {
        try {
            const response = await api.post(`${API_BASE}/register`, data)
            return response.data.data
        } catch (error) {
            console.error('Error registering member:', error)
            throw error
        }
    }

    async getUpcomingEvents(limit: number = 10): Promise<Event[]> {
        try {
            const response = await api.get(`${API_BASE}/events/upcoming?limit=${limit}`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching upcoming events:', error)
            throw error
        }
    }

    async getMemberStats(): Promise<any> {
        try {
            const response = await api.get(`${API_BASE}/stats`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching member stats:', error)
            throw error
        }
    }

    async getMemberBadge(id: string): Promise<any> {
        try {
            const response = await api.get(`${API_BASE}/${id}/badge`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching member badge:', error)
            throw error
        }
    }
}

export const communauteService = new CommunauteService()
export default communauteService