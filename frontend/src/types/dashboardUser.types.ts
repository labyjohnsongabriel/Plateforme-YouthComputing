// src/types/dashboardUser.types.ts
export interface DashboardUserStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalCourses: number;
  inProgressCourses: number;
  completedCourses: number;
  articlesPublished: number;
  eventsParticipated: number;
  totalContributions: number;
  impactScore: number;
  badges: number;
  certificatesCount: number;
}

export interface UserProject {
  _id: string;
  title: string;
  description: string;
  status: 'en_cours' | 'termine' | 'en_attente';
  progress: number;
  members: Array<{ _id: string; firstName: string; lastName: string; avatar?: string }>;
  deadline: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserCourse {
  _id: string;
  title: string;
  description: string;
  progress: number;
  modulesCount: number;
  completedModules: number;
  remainingHours: number;
  resourcesCount: number;
  instructor: { firstName: string; lastName: string };
  lastAccessed: Date;
  enrolledAt: Date;
}

export interface UserArticle {
  _id: string;
  title: string;
  excerpt: string;
  status: 'brouillon' | 'publié' | 'en_revue';
  views: number;
  likes: number;
  comments: number;
  publishedAt: Date | null;
  createdAt: Date;
}

export interface UserEvent {
  _id: string;
  title: string;
  description: string;
  type: 'live' | 'atelier' | 'webinaire' | 'meetup';
  status: 'inscrit' | 'confirme' | 'termine' | 'annule';
  date: Date;
  location: string;
  isOnline: boolean;
  meetingLink?: string;
}

export interface CommunityDiscussion {
  _id: string;
  title: string;
  content: string;
  author: { _id: string; firstName: string; lastName: string; avatar?: string };
  repliesCount: number;
  views: number;
  lastActivity: Date;
  createdAt: Date;
}

export interface OnlineMember {
  _id: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: string;
  lastActive: Date;
}

export interface UserActivity {
  _id: string;
  type: 'project' | 'course' | 'article' | 'event' | 'comment' | 'badge';
  title: string;
  description: string;
  status: string;
  progress?: number;
  date: Date;
}

export interface UserBadge {
  _id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
  level: 'bronze' | 'argent' | 'or' | 'platine';
}