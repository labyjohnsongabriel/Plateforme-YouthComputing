// src/services/users.service.ts
import api from './http/api';
import type { User, UserFilters, PaginatedResponse, UserStats } from '@/types/user.types';
import { getAvatarUrl, normalizeAvatar } from '@/types/user.types';

const API_BASE = '/users';

class UsersService {
    async getUsers(filters?: UserFilters): Promise<PaginatedResponse<User>> {
        try {
            const params = new URLSearchParams();

            if (filters) {
                if (filters.page) params.append('page', filters.page.toString());
                if (filters.limit) params.append('limit', filters.limit.toString());
                if (filters.search) params.append('search', filters.search);
                if (filters.role && filters.role !== 'all') params.append('role', filters.role);
                if (filters.isActive !== undefined) params.append('isActive', filters.isActive.toString());
            }

            const url = `${API_BASE}?${params.toString()}`;
            const response = await api.get(url);
            
            // ✅ Normaliser les avatars dans la réponse
            const data = response.data;
            if (data && data.data) {
                data.data = data.data.map((user: User) => {
                    if (user.avatar) {
                        // Normaliser l'avatar pour le frontend
                        const normalized = normalizeAvatar(user.avatar);
                        if (normalized) {
                            // @ts-ignore - On remplace par l'URL en string
                            user.avatar = normalized.url;
                        } else {
                            user.avatar = null;
                        }
                    }
                    return user;
                });
            }
            
            return data;
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    }

    async getUserById(id: string): Promise<User> {
        try {
            const response = await api.get(`${API_BASE}/${id}`);
            const user = response.data.data;
            
            // ✅ Normaliser l'avatar
            if (user && user.avatar) {
                const normalized = normalizeAvatar(user.avatar);
                if (normalized) {
                    // @ts-ignore
                    user.avatar = normalized.url;
                } else {
                    user.avatar = null;
                }
            }
            
            return user;
        } catch (error) {
            console.error('Error fetching user by id:', error);
            throw error;
        }
    }

    async createUser(data: Partial<User> & { sendWelcomeEmail?: boolean }): Promise<User> {
        try {
            const cleanData = { ...data };
            delete (cleanData as any).confirmPassword;
            if (!cleanData.role) cleanData.role = 'contributor';

            const response = await api.post(`${API_BASE}`, cleanData);
            const user = response.data.data;
            
            // ✅ Normaliser l'avatar
            if (user && user.avatar) {
                const normalized = normalizeAvatar(user.avatar);
                if (normalized) {
                    // @ts-ignore
                    user.avatar = normalized.url;
                } else {
                    user.avatar = null;
                }
            }
            
            return user;
        } catch (error) {
            console.error('Error creating user:', error);
            throw error;
        }
    }

    async updateUser(id: string, data: Partial<User>): Promise<User> {
        try {
            const response = await api.put(`${API_BASE}/${id}`, data);
            const user = response.data.data;
            
            // ✅ Normaliser l'avatar
            if (user && user.avatar) {
                const normalized = normalizeAvatar(user.avatar);
                if (normalized) {
                    // @ts-ignore
                    user.avatar = normalized.url;
                } else {
                    user.avatar = null;
                }
            }
            
            return user;
        } catch (error) {
            console.error('Error updating user:', error);
            throw error;
        }
    }

    async deleteUser(id: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${id}`);
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    }

    async toggleUserStatus(id: string): Promise<User> {
        try {
            const response = await api.post(`${API_BASE}/${id}/toggle-status`);
            const user = response.data.data;
            
            if (user && user.avatar) {
                const normalized = normalizeAvatar(user.avatar);
                if (normalized) {
                    // @ts-ignore
                    user.avatar = normalized.url;
                } else {
                    user.avatar = null;
                }
            }
            
            return user;
        } catch (error) {
            console.error('Error toggling user status:', error);
            throw error;
        }
    }

    async updateUserRole(id: string, role: string): Promise<User> {
        try {
            const response = await api.put(`${API_BASE}/${id}/role`, { role });
            const user = response.data.data;
            
            if (user && user.avatar) {
                const normalized = normalizeAvatar(user.avatar);
                if (normalized) {
                    // @ts-ignore
                    user.avatar = normalized.url;
                } else {
                    user.avatar = null;
                }
            }
            
            return user;
        } catch (error) {
            console.error('Error updating user role:', error);
            throw error;
        }
    }

    async getStats(): Promise<UserStats> {
        try {
            const response = await api.get(`${API_BASE}/stats`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching user stats:', error);
            return { 
                total: 0, 
                active: 0, 
                inactive: 0, 
                banned: 0, 
                verified: 0, 
                lastWeek: 0, 
                byRole: [] 
            };
        }
    }

    async getUserActivity(id: string, limit: number = 50): Promise<any[]> {
        try {
            const response = await api.get(`${API_BASE}/${id}/activity?limit=${limit}`);
            return response.data.data;
        } catch (error) {
            console.error('Error fetching user activity:', error);
            return [];
        }
    }

    async resetPassword(id: string, newPassword: string): Promise<void> {
        try {
            await api.post(`${API_BASE}/${id}/reset-password`, { password: newPassword });
        } catch (error) {
            console.error('Error resetting password:', error);
            throw error;
        }
    }

    async sendVerificationEmail(id: string): Promise<void> {
        try {
            await api.post(`${API_BASE}/${id}/send-verification`);
        } catch (error) {
            console.error('Error sending verification email:', error);
            throw error;
        }
    }

    /**
     * ✅ Upload de l'avatar pour l'utilisateur connecté
     * POST /api/v1/users/avatar
     */
    async uploadMyAvatar(formData: FormData): Promise<{ avatarUrl: string; url: string; user: User }> {
        try {
            const response = await api.post(`${API_BASE}/avatar`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data.data;
        } catch (error) {
            console.error('Error uploading avatar:', error);
            throw error;
        }
    }

    /**
     * ✅ Upload de l'avatar pour un utilisateur spécifique (admin)
     * POST /api/v1/users/:id/avatar
     */
    async uploadAvatar(userId: string, formData: FormData): Promise<{ avatarUrl: string; url: string; user: User }> {
        try {
            const response = await api.post(`${API_BASE}/${userId}/avatar`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data.data;
        } catch (error) {
            console.error('Error uploading avatar:', error);
            throw error;
        }
    }

    /**
     * ✅ Supprimer l'avatar d'un utilisateur
     * DELETE /api/v1/users/:id/avatar
     */
    async deleteAvatar(userId: string): Promise<void> {
        try {
            await api.delete(`${API_BASE}/${userId}/avatar`);
        } catch (error) {
            console.error('Error deleting avatar:', error);
            throw error;
        }
    }
}

export const usersService = new UsersService();
export default usersService;