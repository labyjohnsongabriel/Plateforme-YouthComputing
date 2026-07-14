// src/services/articles.service.ts
import api from './http/api';
import { API_ENDPOINTS } from './http/endpoints';
import type { Article, ArticleFilters, PaginatedResponse } from '@/types/article.types';

class ArticlesService {
    async getArticles(filters?: ArticleFilters): Promise<PaginatedResponse<Article>> {
        const params = new URLSearchParams();

        if (filters) {
            if (filters.page) params.append('page', filters.page.toString());
            if (filters.limit) params.append('limit', filters.limit.toString());
            if (filters.search) params.append('search', filters.search);
            if (filters.category) params.append('category', filters.category);
            if (filters.status) {
                params.append('isPublished', filters.status === 'published' ? 'true' : 'false');
            }
            if (filters.isFeatured) params.append('isFeatured', 'true');
        }

        const response = await api.get(`${API_ENDPOINTS.ARTICLES.BASE}?${params.toString()}`);
        return response.data;
    }

    async getArticleById(id: string): Promise<Article> {
        const response = await api.get(`${API_ENDPOINTS.ARTICLES.BASE}/${id}`);
        return response.data;
    }

    async getArticleBySlug(slug: string): Promise<Article> {
        const response = await api.get(`${API_ENDPOINTS.ARTICLES.BASE}/slug/${slug}`);
        return response.data;
    }

    async createArticle(data: Partial<Article>): Promise<Article> {
        const response = await api.post(API_ENDPOINTS.ARTICLES.BASE, data);
        return response.data;
    }

    async updateArticle(id: string, data: Partial<Article>): Promise<Article> {
        const response = await api.put(`${API_ENDPOINTS.ARTICLES.BASE}/${id}`, data);
        return response.data;
    }

    async deleteArticle(id: string): Promise<void> {
        await api.delete(`${API_ENDPOINTS.ARTICLES.BASE}/${id}`);
    }

    async publishArticle(id: string): Promise<Article> {
        const response = await api.post(`${API_ENDPOINTS.ARTICLES.BASE}/${id}/publish`);
        return response.data;
    }

    async unpublishArticle(id: string): Promise<Article> {
        const response = await api.post(`${API_ENDPOINTS.ARTICLES.BASE}/${id}/unpublish`);
        return response.data;
    }

    async featureArticle(id: string): Promise<Article> {
        const response = await api.post(`${API_ENDPOINTS.ARTICLES.BASE}/${id}/feature`);
        return response.data;
    }

    async unfeatureArticle(id: string): Promise<Article> {
        const response = await api.post(`${API_ENDPOINTS.ARTICLES.BASE}/${id}/unfeature`);
        return response.data;
    }

    async getFeaturedArticles(limit: number = 6): Promise<Article[]> {
        const response = await api.get(`${API_ENDPOINTS.ARTICLES.BASE}/featured?limit=${limit}`);
        return response.data;
    }

    async getArticlesByCategory(category: string, page?: number, limit?: number): Promise<PaginatedResponse<Article>> {
        const params = new URLSearchParams();
        if (page) params.append('page', page.toString());
        if (limit) params.append('limit', limit.toString());

        const response = await api.get(`${API_ENDPOINTS.ARTICLES.BASE}/category/${category}?${params.toString()}`);
        return response.data;
    }
}

export const articlesService = new ArticlesService();
export default articlesService;