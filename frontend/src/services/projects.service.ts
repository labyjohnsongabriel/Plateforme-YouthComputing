// src/services/projects.service.ts
import api from './http/api';
import type { Project, ProjectFilters, PaginatedResponse } from '@/types/project.types';

const API_BASE = '/projects';

class ProjectsService {
    async getProjects(filters?: ProjectFilters): Promise<PaginatedResponse<Project>> {
        try {
            const params = new URLSearchParams();

            if (filters) {
                if (filters.page) params.append('page', filters.page.toString());
                if (filters.limit) params.append('limit', filters.limit.toString());
                if (filters.search) params.append('search', filters.search);
                if (filters.category) params.append('category', filters.category);
                if (filters.status) params.append('status', filters.status);
                if (filters.year) params.append('year', filters.year.toString());
                if (filters.isFeatured !== undefined) params.append('isFeatured', filters.isFeatured.toString());
                if (filters.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
            }

            const url = `${API_BASE}?${params.toString()}`;
            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }
    }

    async getProjectById(id: string): Promise<Project> {
        try {
            const response = await api.get(`${API_BASE}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching project by id:', error);
            throw error;
        }
    }

    async getProjectBySlug(slug: string): Promise<Project> {
        try {
            const response = await api.get(`${API_BASE}/slug/${slug}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching project by slug:', error);
            throw error;
        }
    }

    async getFeaturedProjects(limit: number = 6): Promise<Project[]> {
        try {
            const response = await api.get(`${API_BASE}/featured?limit=${limit}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching featured projects:', error);
            throw error;
        }
    }

    async getProjectsByCategory(category: string, page?: number, limit?: number): Promise<PaginatedResponse<Project>> {
        try {
            const params = new URLSearchParams();
            if (page) params.append('page', page.toString());
            if (limit) params.append('limit', limit.toString());

            const response = await api.get(`${API_BASE}/category/${category}?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching projects by category:', error);
            throw error;
        }
    }

    async getProjectsByYear(year: number): Promise<Project[]> {
        try {
            const response = await api.get(`${API_BASE}/year/${year}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching projects by year:', error);
            throw error;
        }
    }

    async getProjectYears(): Promise<number[]> {
        try {
            const response = await api.get(`${API_BASE}/years`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching project years:', error);
            throw error;
        }
    }

    async createProject(data: Partial<Project>): Promise<Project> {
        try {
            // Nettoyer les données avant envoi
            const cleanData = this.sanitizeProjectData(data);

            console.log('Sending data to server:', JSON.stringify(cleanData, null, 2));

            const response = await api.post(API_BASE, cleanData);
            return response.data.data;
        } catch (error: any) {
            // Gérer les erreurs 422 de manière plus détaillée
            if (error.response?.status === 422) {
                const errors = error.response.data?.errors || [];
                console.error('Validation errors:', errors);

                // Formater les erreurs pour l'utilisateur
                const errorMessages = errors.map((err: any) => err.msg || err.message).join(', ');
                throw new Error(`Validation échouée: ${errorMessages}`);
            }
            console.error('Error creating project:', error);
            throw error;
        }
    }

    // Méthode utilitaire pour nettoyer les données
    private sanitizeProjectData(data: Partial<Project>): any {
        const cleanData: any = { ...data };

        // Supprimer les champs undefined ou null
        Object.keys(cleanData).forEach(key => {
            if (cleanData[key] === undefined || cleanData[key] === null) {
                delete cleanData[key];
            }
        });

        // S'assurer que les tableaux sont valides
        if (cleanData.objectives && (!Array.isArray(cleanData.objectives) || cleanData.objectives.length === 0)) {
            delete cleanData.objectives;
        }

        if (cleanData.teamMembers && (!Array.isArray(cleanData.teamMembers) || cleanData.teamMembers.length === 0)) {
            delete cleanData.teamMembers;
        }

        if (cleanData.technologies && (!Array.isArray(cleanData.technologies) || cleanData.technologies.length === 0)) {
            delete cleanData.technologies;
        }

        if (cleanData.gallery && (!Array.isArray(cleanData.gallery) || cleanData.gallery.length === 0)) {
            delete cleanData.gallery;
        }

        // Convertir les types
        if (cleanData.progress !== undefined) {
            cleanData.progress = Number(cleanData.progress);
        }

        if (cleanData.year !== undefined) {
            cleanData.year = Number(cleanData.year);
        }

        if (cleanData.budget !== undefined && cleanData.budget !== '') {
            cleanData.budget = Number(cleanData.budget);
        } else {
            delete cleanData.budget;
        }

        // S'assurer que les booléens sont des booléens
        if (cleanData.featured !== undefined) {
            cleanData.isFeatured = Boolean(cleanData.featured);
            delete cleanData.featured;
        }

        if (cleanData.isPublished !== undefined) {
            cleanData.isPublished = Boolean(cleanData.isPublished);
        }

        // S'assurer que les dates sont au bon format
        if (cleanData.startDate === '') delete cleanData.startDate;
        if (cleanData.endDate === '') delete cleanData.endDate;

        return cleanData;
    }

    async updateProject(id: string, data: Partial<Project>): Promise<Project> {
        try {
            const cleanData = this.sanitizeProjectData(data);
            const response = await api.put(`${API_BASE}/${id}`, cleanData);
            return response.data.data;
        } catch (error) {
            console.error('Error updating project:', error);
            throw error;
        }
    }

    async deleteProject(id: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${id}`);
        } catch (error) {
            console.error('Error deleting project:', error);
            throw error;
        }
    }

    async publishProject(id: string): Promise<Project> {
        try {
            const response = await api.post(`${API_BASE}/${id}/publish`);
            return response.data.data;
        } catch (error) {
            console.error('Error publishing project:', error);
            throw error;
        }
    }

    async unpublishProject(id: string): Promise<Project> {
        try {
            const response = await api.post(`${API_BASE}/${id}/unpublish`);
            return response.data.data;
        } catch (error) {
            console.error('Error unpublishing project:', error);
            throw error;
        }
    }

    async featureProject(id: string): Promise<Project> {
        try {
            const response = await api.post(`${API_BASE}/${id}/feature`);
            return response.data.data;
        } catch (error) {
            console.error('Error featuring project:', error);
            throw error;
        }
    }

    async unfeatureProject(id: string): Promise<Project> {
        try {
            const response = await api.post(`${API_BASE}/${id}/unfeature`);
            return response.data.data;
        } catch (error) {
            console.error('Error unfeaturing project:', error);
            throw error;
        }
    }
}

export const projectsService = new ProjectsService();
export default projectsService;