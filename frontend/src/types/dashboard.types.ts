// src/types/dashboard.types.ts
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

export interface MonthlyStatItem {
    _id: number;
    count: number;
}

export interface MonthlyStats {
    registrations: MonthlyStatItem[];
    y2cMembers: MonthlyStatItem[];
    year: number;
}

export interface RegistrationActivity {
    _id: string;
    userName: string;
    userEmail?: string;
    formationTitle: string;
    createdAt: string;
    status: string;
}

export interface Y2CMemberActivity {
    _id: string;
    firstName: string;
    lastName: string;
    fullName?: string;
    email: string;
    joinedAt: string;
    status: string;
}

export interface MessageActivity {
    _id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    isRead: boolean;
    createdAt: string;
}

export interface ArticleActivity {
    _id: string;
    title: string;
    authorName: string;
    publishedAt: string;
    views: number;
}

export interface RecentActivity {
    registrations: RegistrationActivity[];
    y2cMembers: Y2CMemberActivity[];
    messages: MessageActivity[];
    articles: ArticleActivity[];
}

export interface RecentActivityItem {
    id: string;
    user: string;
    action: string;
    date: string;
    status: string;
    timestamp?: string | Date;
}

export interface FormationStats {
    byStatus: { _id: string; count: number }[];
    topFormations: { _id: string; title: string; count: number }[];
}

export interface Y2CStats {
    byStatus: { _id: string; count: number }[];
    feeStats: { totalCollected: number; count: number; averageFee?: number };
    recentMembers: any[];
}