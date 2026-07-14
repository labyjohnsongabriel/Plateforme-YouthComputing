// src/services/userDashboard.service.ts
import api from './http/api';
import type {
    DashboardUserStats,
    UserProject,
    UserCourse,
    UserArticle,
    UserEvent,
    CommunityDiscussion,
    OnlineMember,
    UserActivity,
    UserBadge
} from '@/types/dashboardUser.types';

const API_BASE = '/user/dashboard';

// Mock data pour le développement
const mockStats: DashboardUserStats = {
    totalProjects: 4,
    activeProjects: 2,
    completedProjects: 2,
    totalCourses: 3,
    inProgressCourses: 1,
    completedCourses: 2,
    articlesPublished: 5,
    eventsParticipated: 3,
    totalContributions: 127,
    impactScore: 850,
    badges: 8,
    certificatesCount: 3
};

const mockProjects: UserProject[] = [
    {
        _id: '1',
        title: 'Application Mobile Educative',
        description: 'Application pour l\'apprentissage des mathématiques aux enfants',
        status: 'en_cours',
        progress: 65,
        members: [
            { _id: 'u1', firstName: 'Jean', lastName: 'Rakoto' },
            { _id: 'u2', firstName: 'Marie', lastName: 'Ranaivo' }
        ],
        deadline: new Date('2024-06-15'),
        createdAt: new Date('2024-03-01'),
        updatedAt: new Date('2024-06-01')
    },
    {
        _id: '2',
        title: 'Plateforme E-learning',
        description: 'Plateforme de formation en ligne pour les jeunes',
        status: 'termine',
        progress: 100,
        members: [
            { _id: 'u1', firstName: 'Jean', lastName: 'Rakoto' }
        ],
        deadline: new Date('2024-05-30'),
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-05-30')
    }
];

const mockCourses: UserCourse[] = [
    {
        _id: 'c1',
        title: 'React pour Débutants',
        description: 'Apprenez React de zéro',
        progress: 45,
        modulesCount: 12,
        completedModules: 5,
        remainingHours: 15,
        resourcesCount: 8,
        instructor: { firstName: 'Andry', lastName: 'Rajoelina' },
        lastAccessed: new Date(),
        enrolledAt: new Date('2024-05-01')
    },
    {
        _id: 'c2',
        title: 'Node.js Avancé',
        description: 'Maîtrisez Node.js',
        progress: 80,
        modulesCount: 10,
        completedModules: 8,
        remainingHours: 5,
        resourcesCount: 6,
        instructor: { firstName: 'Haja', lastName: 'Rakoto' },
        lastAccessed: new Date(),
        enrolledAt: new Date('2024-04-15')
    }
];

const mockArticles: UserArticle[] = [
    {
        _id: 'a1',
        title: 'Les meilleures pratiques React',
        excerpt: 'Découvrez les bonnes pratiques pour développer avec React',
        status: 'publié',
        views: 1234,
        likes: 56,
        comments: 12,
        publishedAt: new Date('2024-05-15'),
        createdAt: new Date('2024-05-10')
    },
    {
        _id: 'a2',
        title: 'Introduction à TypeScript',
        excerpt: 'Pourquoi et comment utiliser TypeScript',
        status: 'brouillon',
        views: 0,
        likes: 0,
        comments: 0,
        publishedAt: null,
        createdAt: new Date('2024-06-01')
    }
];

const mockEvents: UserEvent[] = [
    {
        _id: 'e1',
        title: 'Hackathon Inclusif',
        description: 'Hackathon pour l\'innovation sociale',
        type: 'live',
        status: 'confirme',
        date: new Date('2024-06-15'),
        location: 'Antananarivo',
        isOnline: false
    },
    {
        _id: 'e2',
        title: 'Atelier UI/UX Design',
        description: 'Apprenez les bases du design',
        type: 'atelier',
        status: 'inscrit',
        date: new Date('2024-06-20'),
        location: 'En ligne',
        isOnline: true,
        meetingLink: 'https://meet.google.com/xxx'
    }
];

const mockDiscussions: CommunityDiscussion[] = [
    {
        _id: 'd1',
        title: 'Comment débuter en développement web ?',
        content: 'Je cherche des conseils pour commencer...',
        author: { _id: 'u1', firstName: 'Jean', lastName: 'Rakoto' },
        repliesCount: 12,
        views: 245,
        lastActivity: new Date(),
        createdAt: new Date('2024-06-01')
    },
    {
        _id: 'd2',
        title: 'Recommandations de livres React',
        content: 'Quels livres recommandez-vous pour React ?',
        author: { _id: 'u2', firstName: 'Marie', lastName: 'Ranaivo' },
        repliesCount: 8,
        views: 156,
        lastActivity: new Date(),
        createdAt: new Date('2024-06-02')
    }
];

const mockOnlineMembers: OnlineMember[] = [
    { _id: 'u1', firstName: 'Jean', lastName: 'Rakoto', role: 'contributor', lastActive: new Date() },
    { _id: 'u2', firstName: 'Marie', lastName: 'Ranaivo', role: 'contributor', lastActive: new Date() },
    { _id: 'u3', firstName: 'Andry', lastName: 'Rajoelina', role: 'admin', lastActive: new Date() }
];

const mockActivities: UserActivity[] = [
    {
        _id: 'act1',
        type: 'project',
        title: 'Application Mobile Educative',
        description: 'Progression du projet',
        status: 'En cours',
        progress: 65,
        date: new Date()
    },
    {
        _id: 'act2',
        type: 'course',
        title: 'React pour Débutants',
        description: 'Module 5 complété',
        status: 'En progression',
        progress: 45,
        date: new Date()
    },
    {
        _id: 'act3',
        type: 'article',
        title: 'Les meilleures pratiques React',
        description: 'Article publié avec succès',
        status: 'Publié',
        date: new Date()
    }
];

const mockBadges: UserBadge[] = [
    {
        _id: 'b1',
        name: 'Premier Projet',
        description: 'Avoir complété son premier projet',
        icon: '🚀',
        earnedAt: new Date(),
        level: 'bronze'
    },
    {
        _id: 'b2',
        name: 'Contributeur Actif',
        description: '50 contributions sur la plateforme',
        icon: '⭐',
        earnedAt: new Date(),
        level: 'argent'
    }
];

class UserDashboardService {
    async getStats(): Promise<DashboardUserStats> {
        await new Promise(resolve => setTimeout(resolve, 500));
        return mockStats;
    }

    async getProjects(): Promise<UserProject[]> {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockProjects;
    }

    async getCourses(): Promise<UserCourse[]> {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockCourses;
    }

    async getArticles(): Promise<UserArticle[]> {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockArticles;
    }

    async getEvents(): Promise<UserEvent[]> {
        await new Promise(resolve => setTimeout(resolve, 400));
        return mockEvents;
    }

    async getDiscussions(): Promise<CommunityDiscussion[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockDiscussions;
    }

    async getOnlineMembers(): Promise<OnlineMember[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockOnlineMembers;
    }

    async getRecentActivities(limit: number = 10): Promise<UserActivity[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockActivities.slice(0, limit);
    }

    async getBadges(): Promise<UserBadge[]> {
        await new Promise(resolve => setTimeout(resolve, 300));
        return mockBadges;
    }
}

export const userDashboardService = new UserDashboardService();
export default userDashboardService;