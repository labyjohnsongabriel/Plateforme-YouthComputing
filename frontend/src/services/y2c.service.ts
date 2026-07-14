import api from './http/api'
import { Y2CMember, Y2CActivity, Y2CEvent } from '@/types'

export const y2cService = {
    async register(data: Partial<Y2CMember>): Promise<Y2CMember> {
        const response = await api.post('/y2c/register', data)
        return response.data
    },

    async getMembers(): Promise<Y2CMember[]> {
        const response = await api.get('/y2c/members')
        return response.data
    },

    async getActivities(): Promise<Y2CActivity[]> {
        const response = await api.get('/y2c/activities')
        return response.data
    },

    async getEvents(): Promise<Y2CEvent[]> {
        const response = await api.get('/y2c/events')
        return response.data
    },

    async updateMember(id: string, data: Partial<Y2CMember>): Promise<Y2CMember> {
        const response = await api.put(`/y2c/members/${id}`, data)
        return response.data
    },
}