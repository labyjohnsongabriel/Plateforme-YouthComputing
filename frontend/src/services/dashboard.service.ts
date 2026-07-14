// src/services/dashboard.service.ts
import api from './http/api';

export interface DashboardStats {
  users: number;
  formations: number;
  registrations: number;
  y2cMembers: number;
  articles: number;
  projects: number;
  messages: number;
  pendingY2CMembers: number;
  unreadMessages: number;
  upcomingSessions: number;
}

export interface RecentActivity {
  registrations: Array<{
    _id: string;
    user: string;
    email: string;
    formation: string;
    date: string;
    status: string;
    type: string;
  }>;
  y2cMembers: Array<{
    _id: string;
    user: string;
    email: string;
    date: string;
    status: string;
    type: string;
  }>;
  messages: Array<{
    _id: string;
    user: string;
    email: string;
    subject: string;
    message: string;
    date: string;
    isRead: boolean;
    type: string;
  }>;
  articles: Array<{
    _id: string;
    title: string;
    author: string;
    date: string;
    type: string;
  }>;
  users: Array<{
    _id: string;
    user: string;
    email: string;
    date: string;
    type: string;
  }>;
}

export interface MonthlyStats {
  registrations: Array<{ month: number; count: number }>;
  y2cMembers: Array<{ month: number; count: number }>;
  year: number;
}

class DashboardService {
  /**
   * Récupère les statistiques principales
   */
  async getStats(): Promise<DashboardStats> {
    try {
      const response = await api.get('/dashboard/dashboard-stats');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      // ✅ Retourner des valeurs par défaut
      return {
        users: 0,
        formations: 0,
        registrations: 0,
        y2cMembers: 0,
        articles: 0,
        projects: 0,
        messages: 0,
        pendingY2CMembers: 0,
        unreadMessages: 0,
        upcomingSessions: 0,
      };
    }
  }

  /**
   * Récupère les activités récentes
   */
  async getRecentActivity(limit: number = 10): Promise<RecentActivity> {
    try {
      const response = await api.get('/dashboard/activity', { params: { limit } });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching recent activity:', error);
      // ✅ Retourner des données vides
      return {
        registrations: [],
        y2cMembers: [],
        messages: [],
        articles: [],
        users: [],
      };
    }
  }

  /**
   * Récupère les statistiques mensuelles
   */
  async getMonthlyStats(year?: number): Promise<MonthlyStats> {
    try {
      const response = await api.get('/dashboard/monthly', { params: { year } });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching monthly stats:', error);
      // ✅ Retourner des données par défaut
      return {
        registrations: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0 })),
        y2cMembers: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0 })),
        year: new Date().getFullYear(),
      };
    }
  }

  /**
   * Récupère la liste des programmes
   */
  async getPrograms(params?: {
    limit?: number;
    page?: number;
    category?: string;
    level?: string;
    search?: string;
    sort?: string;
    order?: string;
  }) {
    try {
      const response = await api.get('/dashboard/programs', { params });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching programs:', error);
      return {
        programs: [],
        pagination: { page: 1, limit: 10, total: 0, pages: 0 },
        filters: { category: null, level: null, search: null, sort: 'createdAt', order: 'desc' }
      };
    }
  }

  /**
   * Récupère la liste des partenaires
   */
  async getPartners(params?: { limit?: number; page?: number }) {
    try {
      const response = await api.get('/dashboard/partners', { params });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching partners:', error);
      return {
        partners: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 0 }
      };
    }
  }
}

export const dashboardService = new DashboardService();
export default dashboardService;