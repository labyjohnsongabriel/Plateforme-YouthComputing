// src/services/sessions.service.ts
import api from './http/api';
import type { FormationSession, SessionFilters, PaginatedResponse } from '@/types/formation.types';

const API_BASE = '/sessions';

class SessionsService {
    async getSessions(filters?: SessionFilters): Promise<PaginatedResponse<FormationSession>> {
        try {
            const params = new URLSearchParams();
            if (filters?.page) params.append('page', filters.page.toString());
            if (filters?.limit) params.append('limit', filters.limit.toString());
            if (filters?.formationId) params.append('formationId', filters.formationId);
            if (filters?.status) params.append('status', filters.status);
            if (filters?.upcoming) params.append('upcoming', 'true');
            
            const response = await api.get(`${API_BASE}?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching sessions:', error);
            throw error;
        }
    }

    async getSessionById(id: string): Promise<FormationSession> {
        try {
            const response = await api.get(`${API_BASE}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching session:', error);
            throw error;
        }
    }

    async getFormationSessions(formationId: string): Promise<FormationSession[]> {
        try {
            const response = await api.get(`${API_BASE}/formation/${formationId}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching formation sessions:', error);
            throw error;
        }
    }

    // ✅ CORRIGÉ : Nettoyer les données avant envoi
    async createSession(data: Partial<FormationSession>): Promise<FormationSession> {
        try {
            // Construire l'objet exactement comme attendu par le backend
            const cleanData: any = {
                formation: data.formation,
                startDate: data.startDate,
                endDate: data.endDate,
                maxParticipants: Number(data.maxParticipants),
                currentParticipants: 0,
                status: 'planifiee'
            };
            
            // Ajouter location si présent
            if (data.location) {
                cleanData.location = {
                    type: data.location.type || 'physique',
                    address: data.location.address || '',
                    city: data.location.city || '',
                    onlineLink: data.location.onlineLink || '',
                    platform: data.location.platform || ''
                };
            }
            
            // Ajouter notes si présent
            if (data.notes) {
                cleanData.notes = data.notes;
            }
            
            // Ajouter instructor si présent
            if (data.instructor) {
                cleanData.instructor = data.instructor;
            }
            
            console.log('Sending clean data:', JSON.stringify(cleanData, null, 2));
            
            const response = await api.post(API_BASE, cleanData);
            return response.data.data;
        } catch (error) {
            console.error('Error creating session:', error);
            throw error;
        }
    }

    async updateSession(id: string, data: Partial<FormationSession>): Promise<FormationSession> {
        try {
            const response = await api.put(`${API_BASE}/${id}`, data);
            return response.data.data;
        } catch (error) {
            console.error('Error updating session:', error);
            throw error;
        }
    }

    async deleteSession(id: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${id}`);
        } catch (error) {
            console.error('Error deleting session:', error);
            throw error;
        }
    }

    async updateSessionStatus(id: string, status: string): Promise<FormationSession> {
        try {
            const response = await api.patch(`${API_BASE}/${id}/status`, { status });
            return response.data.data;
        } catch (error) {
            console.error('Error updating session status:', error);
            throw error;
        }
    }

    async getSessionRegistrations(sessionId: string): Promise<any> {
        try {
            const response = await api.get(`${API_BASE}/${sessionId}/registrations`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching session registrations:', error);
            throw error;
        }
    }
}

export const sessionsService = new SessionsService();
export default sessionsService;