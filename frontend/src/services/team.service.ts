// src/services/team.service.ts
import api from './http/api';
import type { TeamMember, TeamMemberFilters, PaginatedResponse } from '@/types/team.types';

const API_BASE = '/team';

class TeamMembersService {
    // Récupérer tous les membres (public)
    async getTeamMembers(filters?: TeamMemberFilters): Promise<PaginatedResponse<TeamMember>> {
        try {
            const params = new URLSearchParams();
            if (filters?.page) params.append('page', filters.page.toString());
            if (filters?.limit) params.append('limit', filters.limit.toString());
            if (filters?.search) params.append('search', filters.search);
            if (filters?.department) params.append('department', filters.department);
            if (filters?.isActive !== undefined) params.append('isActive', filters.isActive.toString());
            if (filters?.isFounder !== undefined) params.append('isFounder', filters.isFounder.toString());
            
            const response = await api.get(`${API_BASE}?${params.toString()}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching team members:', error);
            throw error;
        }
    }

    // Récupérer les membres actifs (public)
    async getActiveTeamMembers(): Promise<TeamMember[]> {
        try {
            const response = await api.get(`${API_BASE}/active`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching active team members:', error);
            throw error;
        }
    }

    // Récupérer les membres par département
    async getTeamByDepartment(department: string): Promise<TeamMember[]> {
        try {
            const response = await api.get(`${API_BASE}/department/${department}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching team by department:', error);
            throw error;
        }
    }

    // Récupérer les départements
    async getDepartments(): Promise<string[]> {
        try {
            const response = await api.get(`${API_BASE}/departments`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching departments:', error);
            throw error;
        }
    }

    // Récupérer un membre par ID
    async getTeamMemberById(id: string): Promise<TeamMember> {
        try {
            const response = await api.get(`${API_BASE}/${id}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching team member:', error);
            throw error;
        }
    }

    // Créer un membre (admin) - AVEC SANITIZATION
    async createTeamMember(data: Partial<TeamMember>): Promise<TeamMember> {
        try {
            // Nettoyer les données avant envoi
            const cleanData = this.sanitizeTeamMemberData(data);
            console.log('Sending data:', JSON.stringify(cleanData, null, 2));
            
            const response = await api.post(API_BASE, cleanData);
            return response.data.data;
        } catch (error: any) {
            console.error('Error creating team member:', error);
            if (error.response?.data?.errors) {
                console.error('Validation errors:', error.response.data.errors);
            }
            throw error;
        }
    }

    // Mettre à jour un membre (admin)
    async updateTeamMember(id: string, data: Partial<TeamMember>): Promise<TeamMember> {
        try {
            const cleanData = this.sanitizeTeamMemberData(data);
            const response = await api.put(`${API_BASE}/${id}`, cleanData);
            return response.data.data;
        } catch (error) {
            console.error('Error updating team member:', error);
            throw error;
        }
    }

    // Supprimer un membre (admin)
    async deleteTeamMember(id: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${id}`);
        } catch (error) {
            console.error('Error deleting team member:', error);
            throw error;
        }
    }

    // Réordonner les membres (admin)
    async reorderTeamMembers(orders: { id: string; order: number }[]): Promise<void> {
        try {
            await api.post(`${API_BASE}/reorder`, { orders });
        } catch (error) {
            console.error('Error reordering team members:', error);
            throw error;
        }
    }

    // Sanitisation des données
    private sanitizeTeamMemberData(data: Partial<TeamMember>): any {
        const cleanData: any = {};
        
        // Champs obligatoires
        if (data.firstName) cleanData.firstName = data.firstName.trim();
        if (data.lastName) cleanData.lastName = data.lastName.trim();
        if (data.email) cleanData.email = data.email.trim().toLowerCase();
        if (data.position) cleanData.position = data.position.trim();
        if (data.department) cleanData.department = data.department;
        
        // Champs optionnels
        if (data.phone !== undefined) cleanData.phone = data.phone?.trim() || '';
        if (data.specialty !== undefined) cleanData.specialty = data.specialty?.trim() || '';
        if (data.bio !== undefined) cleanData.bio = data.bio?.trim() || '';
        
        // Boolean
        if (data.isActive !== undefined) cleanData.isActive = data.isActive;
        if (data.isFounder !== undefined) cleanData.isFounder = data.isFounder;
        
        // Social links
        if (data.socialLinks) {
            cleanData.socialLinks = {};
            if (data.socialLinks.linkedin) cleanData.socialLinks.linkedin = data.socialLinks.linkedin.trim();
            if (data.socialLinks.github) cleanData.socialLinks.github = data.socialLinks.github.trim();
            if (data.socialLinks.twitter) cleanData.socialLinks.twitter = data.socialLinks.twitter.trim();
            if (data.socialLinks.facebook) cleanData.socialLinks.facebook = data.socialLinks.facebook.trim();
            if (data.socialLinks.instagram) cleanData.socialLinks.instagram = data.socialLinks.instagram.trim();
            if (data.socialLinks.website) cleanData.socialLinks.website = data.socialLinks.website.trim();
        }
        
        // Supprimer les champs vides optionnels
        Object.keys(cleanData).forEach(key => {
            if (cleanData[key] === '' && key !== 'isActive' && key !== 'isFounder') {
                delete cleanData[key];
            }
        });
        
        return cleanData;
    }
}

export const teamMembersService = new TeamMembersService();
export default teamMembersService;