import api from './http/api'
import type { ContactMessage, MessageStats, MessageFilters, PaginatedResponse } from '@/types/message.types'

const API_BASE = '/contact'

class MessagesService {
    async getMessages(filters?: MessageFilters & { page?: number; limit?: number; search?: string }): Promise<PaginatedResponse<ContactMessage>> {
        try {
            const params = new URLSearchParams()
            if (filters?.page) params.append('page', filters.page.toString())
            if (filters?.limit) params.append('limit', filters.limit.toString())
            if (filters?.search) params.append('search', filters.search)
            if (filters?.status) params.append('status', filters.status)
            if (filters?.category) params.append('category', filters.category)
            if (filters?.priority) params.append('priority', filters.priority)

            const response = await api.get(`${API_BASE}?${params.toString()}`)
            return response.data
        } catch (error) {
            console.error('Error fetching messages:', error)
            throw error
        }
    }

    async getMessageById(id: string): Promise<ContactMessage> {
        try {
            const response = await api.get(`${API_BASE}/${id}`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching message:', error)
            throw error
        }
    }

    async markAsRead(id: string): Promise<ContactMessage> {
        try {
            // Utiliser PATCH comme défini dans le backend
            const response = await api.patch(`${API_BASE}/${id}/read`)
            return response.data.data
        } catch (error) {
            console.error('Error marking message as read:', error)
            throw error
        }
    }

    async replyToMessage(id: string, replyMessage: string): Promise<ContactMessage> {
        try {
            // CORRECTION: Utiliser POST au lieu de PATCH
            const response = await api.post(`${API_BASE}/${id}/reply`, { replyMessage })
            return response.data.data
        } catch (error) {
            console.error('Error replying to message:', error)
            throw error
        }
    }

    async deleteMessage(id: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${id}`)
        } catch (error) {
            console.error('Error deleting message:', error)
            throw error
        }
    }

    async getStats(): Promise<MessageStats> {
        try {
            const response = await api.get(`${API_BASE}/stats`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching message stats:', error)
            throw error
        }
    }

    async getUnreadCount(): Promise<{ unreadCount: number }> {
        try {
            const response = await api.get(`${API_BASE}/unread-count`)
            return response.data.data
        } catch (error) {
            console.error('Error fetching unread count:', error)
            throw error
        }
    }

    async markMultipleAsRead(messageIds: string[]): Promise<{ modifiedCount: number }> {
        try {
            const response = await api.post(`${API_BASE}/mark-multiple-read`, { messageIds })
            return response.data.data
        } catch (error) {
            console.error('Error marking multiple messages as read:', error)
            throw error
        }
    }
}

export const messagesService = new MessagesService()
export default messagesService