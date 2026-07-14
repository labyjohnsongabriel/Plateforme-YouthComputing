// src/services/events.service.ts
import api from './http/api';
import type { Event, EventFilters, PaginatedResponse } from '@/types/event.types';

const API_BASE = '/events';

class EventsService {
    async getEvents(filters?: EventFilters): Promise<PaginatedResponse<Event>> {
        const params = new URLSearchParams();

        if (filters) {
            if (filters.page) params.append('page', filters.page.toString());
            if (filters.limit) params.append('limit', filters.limit.toString());
            if (filters.search) params.append('search', filters.search);
            if (filters.eventType) params.append('eventType', filters.eventType);
            if (filters.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
            if (filters.isFeatured) params.append('isFeatured', 'true');
            if (filters.upcoming) params.append('upcoming', 'true');
        }

        const response = await api.get(`${API_BASE}?${params.toString()}`);
        return response.data;
    }

    async getEventById(id: string): Promise<Event> {
        const response = await api.get(`${API_BASE}/${id}`);
        return response.data.data;
    }

    async getEventBySlug(slug: string): Promise<Event> {
        const response = await api.get(`${API_BASE}/slug/${slug}`);
        return response.data.data;
    }

    async getUpcomingEvents(limit: number = 6): Promise<Event[]> {
        const response = await api.get(`${API_BASE}/upcoming?limit=${limit}`);
        return response.data.data;
    }

    async createEvent(data: Partial<Event>): Promise<Event> {
        const response = await api.post(API_BASE, data);
        return response.data.data;
    }

    async updateEvent(id: string, data: Partial<Event>): Promise<Event> {
        const response = await api.put(`${API_BASE}/${id}`, data);
        return response.data.data;
    }

    async deleteEvent(id: string): Promise<void> {
        await api.delete(`${API_BASE}/${id}`);
    }

    async publishEvent(id: string): Promise<Event> {
        const response = await api.post(`${API_BASE}/${id}/publish`);
        return response.data.data;
    }

    async unpublishEvent(id: string): Promise<Event> {
        const response = await api.post(`${API_BASE}/${id}/unpublish`);
        return response.data.data;
    }

    async featureEvent(id: string): Promise<Event> {
        const response = await api.post(`${API_BASE}/${id}/feature`);
        return response.data.data;
    }

    async unfeatureEvent(id: string): Promise<Event> {
        const response = await api.post(`${API_BASE}/${id}/unfeature`);
        return response.data.data;
    }
}

export const eventsService = new EventsService();
export default eventsService;