// src/services/testimonial.service.ts
import api from './http/api';
import type { Testimonial, TestimonialFilters, PaginatedResponse } from '@/types/testimonial.types';

const API_BASE = '/testimonials';

class TestimonialsService {
    // Récupérer tous les témoignages (public)
    async getTestimonials(filters?: TestimonialFilters): Promise<PaginatedResponse<Testimonial>> {
        try {
            const params = new URLSearchParams();
            if (filters?.page) params.append('page', filters.page.toString());
            if (filters?.limit) params.append('limit', filters.limit.toString());
            if (filters?.search) params.append('search', filters.search);
            if (filters?.isPublished !== undefined) params.append('isPublished', filters.isPublished.toString());
            if (filters?.isFeatured !== undefined) params.append('isFeatured', filters.isFeatured.toString());
            if (filters?.minRating) params.append('minRating', filters.minRating.toString());

            const response = await api.get(`${API_BASE}?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching testimonials:', error);
            throw error;
        }
    }

    // Récupérer les témoignages mis en avant (public)
    async getFeaturedTestimonials(limit: number = 6): Promise<Testimonial[]> {
        try {
            const response = await api.get(`${API_BASE}/featured?limit=${limit}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching featured testimonials:', error);
            throw error;
        }
    }

    // Récupérer un témoignage par ID (admin)
    async getTestimonialById(id: string): Promise<Testimonial> {
        try {
            const response = await api.get(`${API_BASE}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching testimonial:', error);
            throw error;
        }
    }

    // Créer un témoignage (admin)
    async createTestimonial(data: Partial<Testimonial>): Promise<Testimonial> {
        try {
            const response = await api.post(API_BASE, data);
            return response.data.data;
        } catch (error) {
            console.error('Error creating testimonial:', error);
            throw error;
        }
    }

    // Mettre à jour un témoignage (admin)
    async updateTestimonial(id: string, data: Partial<Testimonial>): Promise<Testimonial> {
        try {
            const response = await api.put(`${API_BASE}/${id}`, data);
            return response.data.data;
        } catch (error) {
            console.error('Error updating testimonial:', error);
            throw error;
        }
    }

    // Supprimer un témoignage (admin)
    async deleteTestimonial(id: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${id}`);
        } catch (error) {
            console.error('Error deleting testimonial:', error);
            throw error;
        }
    }

    // Publier/Dépublier un témoignage (admin)
    async togglePublish(id: string, isPublished: boolean): Promise<Testimonial> {
        try {
            const response = await api.patch(`${API_BASE}/${id}/publish`, { isPublished });
            return response.data.data;
        } catch (error) {
            console.error('Error toggling publish status:', error);
            throw error;
        }
    }

    // Mettre en avant/retirer un témoignage (admin)
    async toggleFeature(id: string, isFeatured: boolean): Promise<Testimonial> {
        try {
            const response = await api.patch(`${API_BASE}/${id}/feature`, { isFeatured });
            return response.data.data;
        } catch (error) {
            console.error('Error toggling feature status:', error);
            throw error;
        }
    }
}

export const testimonialsService = new TestimonialsService();
export default testimonialsService;