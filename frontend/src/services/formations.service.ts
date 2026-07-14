// src/services/formations.service.ts
import api from './http/api';
import type { 
    Formation, 
    FormationFilters, 
    PaginatedResponse, 
    FormationSession,
    FormationStudent,
    FormationStats
} from '@/types/formation.types';

const API_BASE = '/formations';

class FormationsService {
    // ============================================
    // 📋 MÉTHODES PRINCIPALES (CRUD)
    // ============================================

    async getFormations(filters?: FormationFilters): Promise<PaginatedResponse<Formation>> {
        try {
            const params = new URLSearchParams();

            if (filters) {
                if (filters.page) params.append('page', filters.page.toString());
                if (filters.limit) params.append('limit', filters.limit.toString());
                if (filters.search) params.append('search', filters.search);
                if (filters.category && filters.category !== 'all') params.append('category', filters.category);
                if (filters.level && filters.level !== 'all') params.append('level', filters.level);
                if (filters.isFeatured !== undefined) params.append('isFeatured', filters.isFeatured.toString());
                if (filters.isFree !== undefined) params.append('isFree', filters.isFree.toString());
                if (filters.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
            }

            const url = `${API_BASE}?${params.toString()}`;
            
            // ✅ Add retry logic
            let retries = 3;
            let lastError: any;
            
            while (retries > 0) {
                try {
                    console.log(`📡 Fetching formations (${retries} retries left): ${url}`);
                    const response = await api.get(url);
                    
                    // ✅ Normaliser les données de formation
                    const data = response.data;
                    
                    // ✅ Vérifier le format de la réponse
                    if (data && data.data && Array.isArray(data.data)) {
                        data.data = data.data.map((formation: Formation) => this.normalizeFormation(formation));
                        return {
                            success: data.success !== undefined ? data.success : true,
                            data: data.data,
                            pagination: data.pagination || {
                                page: filters?.page || 1,
                                limit: filters?.limit || 10,
                                total: data.data.length,
                                pages: Math.ceil(data.data.length / (filters?.limit || 10))
                            }
                        };
                    }
                    
                    // ✅ Si la réponse est un tableau directement
                    if (Array.isArray(data)) {
                        const normalizedData = data.map((formation: Formation) => this.normalizeFormation(formation));
                        return {
                            success: true,
                            data: normalizedData,
                            pagination: {
                                page: filters?.page || 1,
                                limit: filters?.limit || 10,
                                total: normalizedData.length,
                                pages: Math.ceil(normalizedData.length / (filters?.limit || 10))
                            }
                        };
                    }
                    
                    // ✅ Fallback
                    return {
                        success: true,
                        data: [],
                        pagination: {
                            page: filters?.page || 1,
                            limit: filters?.limit || 10,
                            total: 0,
                            pages: 0
                        }
                    };
                    
                } catch (error) {
                    lastError = error;
                    retries--;
                    
                    if (retries > 0) {
                        console.warn(`⚠️ Retry ${3 - retries}/3 failed, retrying...`);
                        await new Promise(resolve => setTimeout(resolve, 1000));
                    }
                }
            }
            
            console.error('❌ All retries failed for formations:', lastError);
            
            // ✅ Retourner un objet PaginatedResponse valide
            return {
                success: false,
                data: [],
                pagination: {
                    page: filters?.page || 1,
                    limit: filters?.limit || 10,
                    total: 0,
                    pages: 0
                }
            };
            
        } catch (error) {
            console.error('❌ Error fetching formations:', error);
            
            // ✅ Retourner un objet PaginatedResponse valide
            return {
                success: false,
                data: [],
                pagination: {
                    page: filters?.page || 1,
                    limit: filters?.limit || 10,
                    total: 0,
                    pages: 0
                }
            };
        }
    }

    async getFormationById(id: string): Promise<Formation | null> {
        try {
            const response = await api.get(`${API_BASE}/${id}`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error fetching formation by id:', error);
            return null;
        }
    }

    async getFormationBySlug(slug: string): Promise<Formation | null> {
        try {
            const response = await api.get(`${API_BASE}/slug/${slug}`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error fetching formation by slug:', error);
            return null;
        }
    }

    async createFormation(data: Partial<Formation>): Promise<Formation | null> {
        try {
            const cleanData = { ...data };
            
            // Nettoyer les données si nécessaire
            if (cleanData.price) {
                cleanData.price = {
                    amount: cleanData.price.amount || 0,
                    isFree: cleanData.price.isFree || false,
                    currency: cleanData.price.currency || 'EUR'
                };
            }
            if (!cleanData.isPublished) cleanData.isPublished = false;
            if (!cleanData.isFeatured) cleanData.isFeatured = false;
            
            const response = await api.post(`${API_BASE}`, cleanData);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error creating formation:', error);
            return null;
        }
    }

    async updateFormation(id: string, data: Partial<Formation>): Promise<Formation | null> {
        try {
            const response = await api.put(`${API_BASE}/${id}`, data);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error updating formation:', error);
            return null;
        }
    }

    async deleteFormation(id: string): Promise<boolean> {
        try {
            await api.delete(`${API_BASE}/${id}`);
            return true;
        } catch (error) {
            console.error('❌ Error deleting formation:', error);
            return false;
        }
    }

    // ============================================
    // 🔄 MÉTHODES DE GESTION D'ÉTAT
    // ============================================

    async toggleFormationStatus(id: string): Promise<Formation | null> {
        try {
            const response = await api.post(`${API_BASE}/${id}/toggle-status`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error toggling formation status:', error);
            return null;
        }
    }

    async toggleFormationFeatured(id: string): Promise<Formation | null> {
        try {
            const response = await api.post(`${API_BASE}/${id}/toggle-featured`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error toggling formation featured:', error);
            return null;
        }
    }

    async archiveFormation(id: string): Promise<Formation | null> {
        try {
            const response = await api.post(`${API_BASE}/${id}/archive`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error archiving formation:', error);
            return null;
        }
    }

    async restoreFormation(id: string): Promise<Formation | null> {
        try {
            const response = await api.post(`${API_BASE}/${id}/restore`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error restoring formation:', error);
            return null;
        }
    }

    async duplicateFormation(id: string): Promise<Formation | null> {
        try {
            const response = await api.post(`${API_BASE}/${id}/duplicate`);
            const formation = response.data.data || response.data;
            return this.normalizeFormation(formation);
        } catch (error) {
            console.error('❌ Error duplicating formation:', error);
            return null;
        }
    }

    // ============================================
    // 📊 MÉTHODES DE STATISTIQUES
    // ============================================

    async getFormationStats(id: string): Promise<FormationStats> {
        try {
            const response = await api.get(`${API_BASE}/${id}/stats`);
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error fetching formation stats:', error);
            return { 
                totalStudents: 0, 
                totalSessions: 0, 
                averageRating: 0, 
                completionRate: 0,
                certificatesIssued: 0,
                totalRevenue: 0,
                studentsByStatus: [],
                sessionsByStatus: []
            };
        }
    }

    async getFormationStudents(id: string, filters?: { page?: number; limit?: number; status?: string }): Promise<PaginatedResponse<FormationStudent>> {
        try {
            const params = new URLSearchParams();
            if (filters?.page) params.append('page', filters.page.toString());
            if (filters?.limit) params.append('limit', filters.limit.toString());
            if (filters?.status) params.append('status', filters.status);

            const url = `${API_BASE}/${id}/students${params.toString() ? `?${params.toString()}` : ''}`;
            const response = await api.get(url);
            
            const data = response.data.data || response.data;
            
            // ✅ Si data est un tableau, le convertir en PaginatedResponse
            if (Array.isArray(data)) {
                return {
                    success: true,
                    data: data,
                    pagination: {
                        page: filters?.page || 1,
                        limit: filters?.limit || 10,
                        total: data.length,
                        pages: Math.ceil(data.length / (filters?.limit || 10))
                    }
                };
            }
            
            return data;
        } catch (error) {
            console.error('❌ Error fetching formation students:', error);
            return {
                success: false,
                data: [],
                pagination: {
                    page: filters?.page || 1,
                    limit: filters?.limit || 10,
                    total: 0,
                    pages: 0
                }
            };
        }
    }

    async getFormationSessions(id: string, filters?: { status?: string; page?: number; limit?: number }): Promise<PaginatedResponse<FormationSession>> {
        try {
            const params = new URLSearchParams();
            if (filters?.status) params.append('status', filters.status);
            if (filters?.page) params.append('page', filters.page.toString());
            if (filters?.limit) params.append('limit', filters.limit.toString());

            const url = `${API_BASE}/${id}/sessions${params.toString() ? `?${params.toString()}` : ''}`;
            const response = await api.get(url);
            
            const data = response.data.data || response.data;
            
            // ✅ Normaliser les sessions
            if (Array.isArray(data)) {
                const normalizedData = data.map((session: FormationSession) => this.normalizeSession(session));
                return {
                    success: true,
                    data: normalizedData,
                    pagination: {
                        page: filters?.page || 1,
                        limit: filters?.limit || 10,
                        total: normalizedData.length,
                        pages: Math.ceil(normalizedData.length / (filters?.limit || 10))
                    }
                };
            }
            
            if (data && data.data) {
                data.data = data.data.map((session: FormationSession) => this.normalizeSession(session));
            }
            
            return data;
        } catch (error) {
            console.error('❌ Error fetching formation sessions:', error);
            return {
                success: false,
                data: [],
                pagination: {
                    page: filters?.page || 1,
                    limit: filters?.limit || 10,
                    total: 0,
                    pages: 0
                }
            };
        }
    }

    // ============================================
    // 📅 MÉTHODES DE GESTION DES SESSIONS
    // ============================================

    async createSession(formationId: string, data: Partial<FormationSession>): Promise<FormationSession | null> {
        try {
            const cleanData = { ...data };
            if (!cleanData.status) cleanData.status = 'planifiee';
            if (!cleanData.maxStudents) cleanData.maxStudents = 20;
            
            const response = await api.post(`${API_BASE}/${formationId}/sessions`, cleanData);
            const session = response.data.data || response.data;
            return this.normalizeSession(session);
        } catch (error) {
            console.error('❌ Error creating session:', error);
            return null;
        }
    }

    async updateSession(sessionId: string, data: Partial<FormationSession>): Promise<FormationSession | null> {
        try {
            const response = await api.put(`${API_BASE}/sessions/${sessionId}`, data);
            const session = response.data.data || response.data;
            return this.normalizeSession(session);
        } catch (error) {
            console.error('❌ Error updating session:', error);
            return null;
        }
    }

    async deleteSession(sessionId: string): Promise<boolean> {
        try {
            await api.delete(`${API_BASE}/sessions/${sessionId}`);
            return true;
        } catch (error) {
            console.error('❌ Error deleting session:', error);
            return false;
        }
    }

    async updateSessionStatus(sessionId: string, status: string): Promise<FormationSession | null> {
        try {
            const response = await api.patch(`${API_BASE}/sessions/${sessionId}/status`, { status });
            const session = response.data.data || response.data;
            return this.normalizeSession(session);
        } catch (error) {
            console.error('❌ Error updating session status:', error);
            return null;
        }
    }

    async getSessionDetails(sessionId: string): Promise<FormationSession | null> {
        try {
            const response = await api.get(`${API_BASE}/sessions/${sessionId}`);
            const session = response.data.data || response.data;
            return this.normalizeSession(session);
        } catch (error) {
            console.error('❌ Error fetching session details:', error);
            return null;
        }
    }

    async getSessionStudents(sessionId: string, filters?: { page?: number; limit?: number }): Promise<PaginatedResponse<FormationStudent>> {
        try {
            const params = new URLSearchParams();
            if (filters?.page) params.append('page', filters.page.toString());
            if (filters?.limit) params.append('limit', filters.limit.toString());

            const url = `${API_BASE}/sessions/${sessionId}/students${params.toString() ? `?${params.toString()}` : ''}`;
            const response = await api.get(url);
            
            const data = response.data.data || response.data;
            
            if (Array.isArray(data)) {
                return {
                    success: true,
                    data: data,
                    pagination: {
                        page: filters?.page || 1,
                        limit: filters?.limit || 10,
                        total: data.length,
                        pages: Math.ceil(data.length / (filters?.limit || 10))
                    }
                };
            }
            
            return data;
        } catch (error) {
            console.error('❌ Error fetching session students:', error);
            return {
                success: false,
                data: [],
                pagination: {
                    page: filters?.page || 1,
                    limit: filters?.limit || 10,
                    total: 0,
                    pages: 0
                }
            };
        }
    }

    // ============================================
    // 👨‍🎓 MÉTHODES DE GESTION DES ÉTUDIANTS
    // ============================================

    async enrollStudent(formationId: string, studentId: string, sessionId?: string): Promise<any> {
        try {
            const response = await api.post(`${API_BASE}/${formationId}/enroll`, { 
                studentId, 
                sessionId 
            });
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error enrolling student:', error);
            throw error;
        }
    }

    async unenrollStudent(formationId: string, studentId: string, sessionId?: string): Promise<any> {
        try {
            const response = await api.delete(`${API_BASE}/${formationId}/unenroll`, {
                data: { studentId, sessionId }
            });
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error unenrolling student:', error);
            throw error;
        }
    }

    async updateStudentProgress(formationId: string, studentId: string, progress: number): Promise<any> {
        try {
            const response = await api.patch(`${API_BASE}/${formationId}/students/${studentId}/progress`, { progress });
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error updating student progress:', error);
            throw error;
        }
    }

    async generateCertificate(formationId: string, studentId: string): Promise<any> {
        try {
            const response = await api.post(`${API_BASE}/${formationId}/students/${studentId}/certificate`);
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error generating certificate:', error);
            throw error;
        }
    }

    // ============================================
    // 🎯 MÉTHODES DE RECHERCHE ET FILTRES
    // ============================================

    async getFormationCategories(): Promise<string[]> {
        try {
            const response = await api.get(`${API_BASE}/categories`);
            const data = response.data.data || response.data;
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('❌ Error fetching formation categories:', error);
            return [];
        }
    }

    async getFormationLevels(): Promise<string[]> {
        try {
            const response = await api.get(`${API_BASE}/levels`);
            const data = response.data.data || response.data;
            return Array.isArray(data) ? data : [];
        } catch (error) {
            console.error('❌ Error fetching formation levels:', error);
            return [];
        }
    }

    async searchFormations(query: string, limit: number = 10): Promise<Formation[]> {
        try {
            const response = await api.get(`${API_BASE}/search?q=${encodeURIComponent(query)}&limit=${limit}`);
            const data = response.data.data || response.data;
            const formations = Array.isArray(data) ? data : [];
            return formations.map((formation: Formation) => this.normalizeFormation(formation));
        } catch (error) {
            console.error('❌ Error searching formations:', error);
            return [];
        }
    }

    async getFeaturedFormations(limit: number = 6): Promise<Formation[]> {
        try {
            const response = await api.get(`${API_BASE}/featured?limit=${limit}`);
            const data = response.data.data || response.data;
            const formations = Array.isArray(data) ? data : [];
            return formations.map((formation: Formation) => this.normalizeFormation(formation));
        } catch (error) {
            console.error('❌ Error fetching featured formations:', error);
            return [];
        }
    }

    async getPopularFormations(limit: number = 6): Promise<Formation[]> {
        try {
            const response = await api.get(`${API_BASE}/popular?limit=${limit}`);
            const data = response.data.data || response.data;
            const formations = Array.isArray(data) ? data : [];
            return formations.map((formation: Formation) => this.normalizeFormation(formation));
        } catch (error) {
            console.error('❌ Error fetching popular formations:', error);
            return [];
        }
    }

    // ============================================
    // 📦 MÉTHODES DE BULK OPERATIONS
    // ============================================

    async deleteFormations(ids: string[]): Promise<{ success: boolean; deleted: number; failed: string[] }> {
        try {
            const response = await api.delete(`${API_BASE}/bulk`, { data: { ids } });
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error deleting formations in bulk:', error);
            return { success: false, deleted: 0, failed: ids };
        }
    }

    async publishFormations(ids: string[]): Promise<{ success: boolean; updated: number; failed: string[] }> {
        try {
            const response = await api.patch(`${API_BASE}/bulk/publish`, { ids });
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error publishing formations in bulk:', error);
            return { success: false, updated: 0, failed: ids };
        }
    }

    async unpublishFormations(ids: string[]): Promise<{ success: boolean; updated: number; failed: string[] }> {
        try {
            const response = await api.patch(`${API_BASE}/bulk/unpublish`, { ids });
            return response.data.data || response.data;
        } catch (error) {
            console.error('❌ Error unpublishing formations in bulk:', error);
            return { success: false, updated: 0, failed: ids };
        }
    }

    // ============================================
    // 📋 MÉTHODES D'EXPORT
    // ============================================

    async exportFormations(filters?: FormationFilters): Promise<Blob> {
        try {
            const params = new URLSearchParams();
            if (filters) {
                if (filters.search) params.append('search', filters.search);
                if (filters.category && filters.category !== 'all') params.append('category', filters.category);
                if (filters.level && filters.level !== 'all') params.append('level', filters.level);
                if (filters.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
            }
            params.append('format', 'csv');

            const url = `${API_BASE}/export?${params.toString()}`;
            const response = await api.get(url, {
                responseType: 'blob',
            });
            return response.data;
        } catch (error) {
            console.error('❌ Error exporting formations:', error);
            throw error;
        }
    }

    // ============================================
    // 🔧 MÉTHODES DE NORMALISATION (PRIVÉES)
    // ============================================

    /**
     * Normalise une formation
     */
    private normalizeFormation(formation: Formation): Formation {
        if (!formation) return formation;
        
        // S'assurer que les tableaux sont bien des tableaux
        if (!formation.prerequisites) formation.prerequisites = [];
        if (!formation.objectives) formation.objectives = [];
        
        // S'assurer que stats existe
        if (!formation.stats) {
            formation.stats = {
                students: 0,
                rating: 0,
                totalSessions: 0
            };
        }

        // S'assurer que price existe
        if (!formation.price) {
            formation.price = {
                amount: 0,
                isFree: true,
                currency: 'EUR'
            };
        }

        // Normaliser la durée
        if (typeof formation.duration === 'string') {
            formation.duration = {
                value: parseInt(formation.duration) || 0,
                unit: 'hours'
            };
        } else if (!formation.duration) {
            formation.duration = {
                value: 0,
                unit: 'hours'
            };
        }

        // S'assurer que les champs booléens existent
        if (formation.isPublished === undefined) formation.isPublished = false;
        if (formation.isFeatured === undefined) formation.isFeatured = false;
        if (formation.isFree === undefined) formation.isFree = true;

        // S'assurer que les dates existent
        if (!formation.createdAt) formation.createdAt = new Date().toISOString();
        if (!formation.updatedAt) formation.updatedAt = new Date().toISOString();
        
        return formation;
    }

    /**
     * Normalise une session de formation
     */
    private normalizeSession(session: FormationSession): FormationSession {
        if (!session) return session;
        
        // Si formation est un objet, on le normalise aussi
        if (session.formation && typeof session.formation === 'object' && !('_id' in session.formation)) {
            session.formation = this.normalizeFormation(session.formation as Formation);
        }
        
        // S'assurer que les nombres sont valides
        session.maxStudents = session.maxStudents || 0;
        session.currentStudents = session.currentStudents || 0;
        
        // Calculer les places disponibles
        if (session.maxStudents && session.currentStudents !== undefined) {
            session.availableSpots = Math.max(0, session.maxStudents - session.currentStudents);
            session.isFull = session.availableSpots === 0;
        }

        // S'assurer que le status existe
        if (!session.status) session.status = 'planifiee';

        // S'assurer que les dates existent
        if (!session.startDate) session.startDate = new Date().toISOString();
        if (!session.endDate) session.endDate = new Date().toISOString();
        
        return session;
    }
}

export const formationsService = new FormationsService();
export default formationsService;