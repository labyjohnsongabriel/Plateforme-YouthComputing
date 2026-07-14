// src/services/recrutement.service.ts
import api from './http/api';
import type {
    Offre,
    OffreFilters,
    Candidature,
    CandidatureFilters,
    PaginatedResponse,
    OffreStats,
    CandidatureStats
} from '@/types/recrutement.types';

const API_BASE = '/recrutement';

class RecrutementService {
    // ================= OFFRES =================

    // Récupérer toutes les offres (public)
    async getOffres(filters?: OffreFilters): Promise<PaginatedResponse<Offre>> {
        const params = new URLSearchParams();
        if (filters?.page) params.append('page', filters.page.toString());
        if (filters?.limit) params.append('limit', filters.limit.toString());
        if (filters?.search) params.append('search', filters.search);
        if (filters?.type && filters.type !== 'all') params.append('type', filters.type);
        if (filters?.departement && filters.departement !== 'all') params.append('departement', filters.departement);
        if (filters?.niveau && filters.niveau !== 'all') params.append('niveau', filters.niveau);
        if (filters?.remote !== undefined && filters.remote !== 'all') params.append('remote', filters.remote.toString());

        const response = await api.get(`${API_BASE}?${params.toString()}`);
        return response.data;
    }

    // Récupérer les offres urgentes (public)
    async getUrgentOffres(limit: number = 6): Promise<Offre[]> {
        const response = await api.get(`${API_BASE}/urgent?limit=${limit}`);
        return response.data.data;
    }

    // Récupérer une offre par slug (public)
    async getOffreBySlug(slug: string): Promise<Offre> {
        const response = await api.get(`${API_BASE}/slug/${slug}`);
        return response.data.data;
    }

    // Récupérer toutes les offres (admin)
    async getAllOffresAdmin(filters?: OffreFilters): Promise<PaginatedResponse<Offre>> {
        const params = new URLSearchParams();
        if (filters?.page) params.append('page', filters.page.toString());
        if (filters?.limit) params.append('limit', filters.limit.toString());
        if (filters?.search) params.append('search', filters.search);
        if (filters?.type && filters.type !== 'all') params.append('type', filters.type);
        if (filters?.departement && filters.departement !== 'all') params.append('departement', filters.departement);

        const response = await api.get(`${API_BASE}/admin/offres?${params.toString()}`);
        return response.data;
    }

    // Récupérer une offre par ID (admin)
    async getOffreById(id: string): Promise<Offre> {
        const response = await api.get(`${API_BASE}/admin/offres/${id}`);
        return response.data.data;
    }

    // Créer une offre (admin)
    async createOffre(data: Partial<Offre>): Promise<Offre> {
        const response = await api.post(API_BASE, data);
        return response.data.data;
    }

    // Mettre à jour une offre (admin)
    async updateOffre(id: string, data: Partial<Offre>): Promise<Offre> {
        const response = await api.put(`${API_BASE}/${id}`, data);
        return response.data.data;
    }

    // Supprimer une offre (admin)
    async deleteOffre(id: string): Promise<void> {
        await api.delete(`${API_BASE}/${id}`);
    }

    // Publier/Dépublier une offre (admin)
    async togglePublish(id: string, isPublished: boolean): Promise<Offre> {
        const response = await api.patch(`${API_BASE}/${id}/publish`, { isPublished });
        return response.data.data;
    }

    // Mettre en urgence (admin)
    async toggleUrgent(id: string, isUrgent: boolean): Promise<Offre> {
        const response = await api.patch(`${API_BASE}/${id}/urgent`, { isUrgent });
        return response.data.data;
    }

    // Mettre en avant (admin)
    async toggleFeatured(id: string, isFeatured: boolean): Promise<Offre> {
        const response = await api.patch(`${API_BASE}/${id}/featured`, { isFeatured });
        return response.data.data;
    }
    // Dans recrutement.service.ts
    async sendEmailToCandidat(candidatureId: string, { subject, message }: { subject: string; message: string }) {
        const response = await api.post(`/candidatures/${candidatureId}/send-email`, { subject, message });
        return response.data;
    }

    async scheduleInterview(candidatureId: string, interviewData: any) {
        const response = await api.post(`/candidatures/${candidatureId}/schedule-interview`, interviewData);
        return response.data;
    }

    async updateCandidatureNotes(candidatureId: string, notes: string) {
        const response = await api.patch(`/candidatures/${candidatureId}/notes`, { notes });
        return response.data;
    }
    // Récupérer les candidatures d'une offre (admin)
    async getCandidaturesByOffre(offreId: string): Promise<{ candidatures: Candidature[]; stats: CandidatureStats }> {
        const response = await api.get(`${API_BASE}/${offreId}/candidatures`);
        return response.data.data;
    }

    // Récupérer les statistiques globales (admin)
    async getStats(): Promise<OffreStats> {
        const response = await api.get(`${API_BASE}/stats`);
        return response.data.data;
    }

    // ================= CANDIDATURES =================

    // Postuler à une offre (public)
    async postuler(offreId: string, formData: FormData): Promise<Candidature> {
        const response = await api.post(`${API_BASE}/${offreId}/postuler`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
        return response.data.data;
    }

    // Récupérer mes candidatures (public)
    async getMesCandidatures(email: string): Promise<Candidature[]> {
        const response = await api.get(`${API_BASE}/candidatures/${encodeURIComponent(email)}`);
        return response.data.data;
    }

    // Récupérer toutes les candidatures (admin)
    async getAllCandidatures(filters?: CandidatureFilters): Promise<PaginatedResponse<Candidature>> {
        const params = new URLSearchParams();
        if (filters?.page) params.append('page', filters.page.toString());
        if (filters?.limit) params.append('limit', filters.limit.toString());
        if (filters?.search) params.append('search', filters.search);
        if (filters?.status && filters.status !== 'all') params.append('status', filters.status);
        if (filters?.offreId) params.append('offreId', filters.offreId);

        const response = await api.get(`${API_BASE}/admin/candidatures?${params.toString()}`);
        return response.data;
    }

    // Récupérer une candidature par ID (admin)
    async getCandidatureById(id: string): Promise<Candidature> {
        const response = await api.get(`${API_BASE}/admin/candidatures/${id}`);
        return response.data.data;
    }

    // Mettre à jour le statut d'une candidature (admin)
    async updateCandidatureStatus(id: string, status: string): Promise<Candidature> {
        const response = await api.patch(`${API_BASE}/admin/candidatures/${id}/status`, { status });
        return response.data.data;
    }

    // Supprimer une candidature (admin)
    async deleteCandidature(id: string): Promise<void> {
        await api.delete(`${API_BASE}/admin/candidatures/${id}`);
    }
}

export const recrutementService = new RecrutementService();
export default recrutementService;