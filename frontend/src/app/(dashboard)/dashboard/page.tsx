// src/app/(dashboard)/dashboard/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderKanban,
  GraduationCap,
  FileText,
  Calendar,
  Users,
  Settings,
  Heart,
  HelpCircle,
  TrendingUp,
  Award,
  Clock,
  MessageCircle,
  Eye,
  Star,
  Bell,
  ChevronRight,
  PlusCircle,
  Download,
  Share2,
  Filter,
  Sparkles,
  Target,
  Zap,
  Crown,
  Gift,
  Coffee,
  BookOpen,
  Code,
  Globe,
  ThumbsUp,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { userDashboardService } from '@/services/userDashboard.service';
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
import toast from 'react-hot-toast';

// Configuration des couleurs
const NAVY = '#010B40';
const RED = '#F13544';

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

// Composants
const StatCardSkeleton = () => (
  <Card>
    <CardContent className="p-6">
      <div className="flex items-center justify-between mb-4">
        <Skeleton className="w-12 h-12 rounded-xl" />
        <Skeleton className="w-16 h-6 rounded-full" />
      </div>
      <Skeleton className="w-20 h-8 mb-2" />
      <Skeleton className="w-32 h-4" />
    </CardContent>
  </Card>
);

const ActivityRowSkeleton = () => (
  <div className="flex items-start gap-4 p-3">
    <Skeleton className="w-10 h-10 rounded-lg" />
    <div className="flex-1">
      <Skeleton className="w-48 h-4 mb-2" />
      <Skeleton className="w-32 h-3 mb-2" />
      <Skeleton className="w-full h-1" />
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardUserStats | null>(null);
  const [projects, setProjects] = useState<UserProject[]>([]);
  const [courses, setCourses] = useState<UserCourse[]>([]);
  const [articles, setArticles] = useState<UserArticle[]>([]);
  const [events, setEvents] = useState<UserEvent[]>([]);
  const [discussions, setDiscussions] = useState<CommunityDiscussion[]>([]);
  const [onlineMembers, setOnlineMembers] = useState<OnlineMember[]>([]);
  const [activities, setActivities] = useState<UserActivity[]>([]);
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [
        statsData,
        projectsData,
        coursesData,
        articlesData,
        eventsData,
        discussionsData,
        membersData,
        activitiesData,
        badgesData
      ] = await Promise.all([
        userDashboardService.getStats(),
        userDashboardService.getProjects(),
        userDashboardService.getCourses(),
        userDashboardService.getArticles(),
        userDashboardService.getEvents(),
        userDashboardService.getDiscussions(),
        userDashboardService.getOnlineMembers(),
        userDashboardService.getRecentActivities(10),
        userDashboardService.getBadges()
      ]);

      setStats(statsData);
      setProjects(projectsData);
      setCourses(coursesData);
      setArticles(articlesData);
      setEvents(eventsData);
      setDiscussions(discussionsData);
      setOnlineMembers(membersData);
      setActivities(activitiesData);
      setBadges(badgesData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Erreur lors du chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'en_cours': 'bg-blue-100 text-blue-700',
      'termine': 'bg-green-100 text-green-700',
      'en_attente': 'bg-yellow-100 text-yellow-700',
      'publié': 'bg-green-100 text-green-700',
      'brouillon': 'bg-gray-100 text-gray-700',
      'en_revue': 'bg-purple-100 text-purple-700',
      'inscrit': 'bg-blue-100 text-blue-700',
      'confirme': 'bg-green-100 text-green-700',
      'annule': 'bg-red-100 text-red-700'
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'live': return <Zap className="w-4 h-4 text-red-500" />;
      case 'atelier': return <Users className="w-4 h-4 text-blue-500" />;
      case 'webinaire': return <Globe className="w-4 h-4 text-purple-500" />;
      default: return <Calendar className="w-4 h-4 text-gray-500" />;
    }
  };

  const getBadgeLevelColor = (level: string) => {
    switch (level) {
      case 'bronze': return 'from-amber-600 to-amber-700';
      case 'argent': return 'from-gray-400 to-gray-500';
      case 'or': return 'from-yellow-500 to-yellow-600';
      case 'platine': return 'from-blue-300 to-blue-400';
      default: return `from-${NAVY} to-${RED}`;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-20 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl" style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)` }}>
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-[#010B40]">Tableau de bord</h1>
                <p className="text-xs text-gray-500">Bienvenue sur votre espace personnel</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </Button>
              <Avatar className="h-9 w-9 ring-2 ring-[#F13544]/20">
                <AvatarImage src="/avatar.jpg" />
                <AvatarFallback style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)` }} className="text-white">
                  JD
                </AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          {isLoading ? (
            Array(4).fill(0).map((_, i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <motion.div variants={fadeInUp}>
                <Card className="hover:shadow-lg transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-xl bg-[#F13544]/10 group-hover:scale-110 transition-transform">
                        <FolderKanban className="w-6 h-6 text-[#F13544]" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {stats?.activeProjects}/{stats?.totalProjects}
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.activeProjects}</h3>
                    <p className="text-sm text-gray-500 mt-1">Projets actifs</p>
                    <Progress value={(stats?.activeProjects || 0) / (stats?.totalProjects || 1) * 100} className="h-1 mt-3" />
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Card className="hover:shadow-lg transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-xl bg-blue-50 group-hover:scale-110 transition-transform">
                        <GraduationCap className="w-6 h-6 text-blue-600" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {stats?.inProgressCourses}/{stats?.totalCourses}
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.inProgressCourses}</h3>
                    <p className="text-sm text-gray-500 mt-1">Formations en cours</p>
                    <Progress value={(stats?.inProgressCourses || 0) / (stats?.totalCourses || 1) * 100} className="h-1 mt-3 bg-blue-100" />
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Card className="hover:shadow-lg transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-xl bg-green-50 group-hover:scale-110 transition-transform">
                        <FileText className="w-6 h-6 text-green-600" />
                      </div>
                      <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                        +{stats?.articlesPublished}
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.articlesPublished}</h3>
                    <p className="text-sm text-gray-500 mt-1">Articles publiés</p>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <Card className="hover:shadow-lg transition-all duration-300 group">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-3 rounded-xl bg-purple-50 group-hover:scale-110 transition-transform">
                        <TrendingUp className="w-6 h-6 text-purple-600" />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        +{stats?.totalContributions}
                      </Badge>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900">{stats?.impactScore}</h3>
                    <p className="text-sm text-gray-500 mt-1">Impact Score</p>
                    <div className="flex items-center gap-1 mt-2">
                      <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-gray-500">Niveau {Math.floor(stats?.impactScore / 200) + 1}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </>
          )}
        </motion.div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white border border-gray-200 p-1 rounded-xl shadow-sm">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
              Vue d'ensemble
            </TabsTrigger>
            <TabsTrigger value="projects" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
              Projets
            </TabsTrigger>
            <TabsTrigger value="courses" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
              Formations
            </TabsTrigger>
            <TabsTrigger value="articles" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
              Articles
            </TabsTrigger>
            <TabsTrigger value="events" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
              Événements
            </TabsTrigger>
            <TabsTrigger value="community" className="rounded-lg data-[state=active]:bg-[#F13544] data-[state=active]:text-white transition-all">
              Communauté
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Recent Activities */}
              <div className="lg:col-span-2">
                <Card className="shadow-sm">
                  <CardHeader className="border-b border-gray-100">
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-[#F13544]/10">
                          <Clock className="w-4 h-4 text-[#F13544]" />
                        </div>
                        <span>Activités récentes</span>
                      </div>
                      <Button variant="ghost" size="sm" className="text-[#F13544] hover:text-[#F13544]/80">
                        Voir tout
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0 divide-y divide-gray-100">
                    {isLoading ? (
                      Array(4).fill(0).map((_, i) => <ActivityRowSkeleton key={i} />)
                    ) : (
                      <AnimatePresence>
                        {activities.map((activity, index) => (
                          <motion.div
                            key={activity._id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="flex items-start gap-4 p-4 hover:bg-gray-50 transition-colors"
                          >
                            <div className="p-2 rounded-lg bg-gray-100">
                              {activity.type === 'project' && <FolderKanban className="w-4 h-4 text-[#F13544]" />}
                              {activity.type === 'course' && <GraduationCap className="w-4 h-4 text-blue-500" />}
                              {activity.type === 'article' && <FileText className="w-4 h-4 text-green-500" />}
                              {activity.type === 'event' && <Calendar className="w-4 h-4 text-purple-500" />}
                              {activity.type === 'badge' && <Award className="w-4 h-4 text-yellow-500" />}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-medium text-gray-900">{activity.title}</h4>
                                <span className="text-xs text-gray-400">
                                  {new Date(activity.date).toLocaleDateString('fr-FR')}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge className={`text-xs ${getStatusColor(activity.status)}`}>
                                  {activity.status}
                                </Badge>
                                {activity.progress && (
                                  <span className="text-xs text-gray-500">
                                    Progression: {activity.progress}%
                                  </span>
                                )}
                              </div>
                              {activity.progress && (
                                <Progress value={activity.progress} className="h-1.5 mt-2" />
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Impact & Badges */}
              <div className="space-y-6">
                {/* Impact Card */}
                <motion.div variants={fadeInUp}>
                  <Card className="relative overflow-hidden shadow-sm">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#010B40] to-[#F13544] opacity-95" />
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                    <CardContent className="p-6 relative">
                      <div className="text-center text-white">
                        <div className="inline-flex p-3 rounded-full bg-white/20 mb-4">
                          <Heart className="w-8 h-8" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Impact Social</h3>
                        <p className="text-4xl font-bold mb-2">{stats?.impactScore}</p>
                        <p className="text-sm opacity-90">Points d'impact accumulés</p>
                        <div className="mt-4 pt-4 border-t border-white/20">
                          <div className="flex justify-between text-sm">
                            <span>Contributions</span>
                            <span className="font-semibold">{stats?.totalContributions}</span>
                          </div>
                          <div className="flex justify-between text-sm mt-2">
                            <span>Certificats</span>
                            <span className="font-semibold">{stats?.certificatesCount}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Badges Card */}
                <motion.div variants={fadeInUp}>
                  <Card className="shadow-sm">
                    <CardHeader className="border-b border-gray-100">
                      <CardTitle className="flex items-center gap-2">
                        <Award className="w-5 h-5 text-[#F13544]" />
                        Badges obtenus
                        <Badge variant="secondary" className="ml-2">{badges.length}</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="flex flex-wrap gap-3">
                        {badges.map((badge, index) => (
                          <motion.div
                            key={badge._id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.1 }}
                            className="text-center group cursor-pointer"
                          >
                            <div
                              className={`w-14 h-14 rounded-full bg-gradient-to-br ${getBadgeLevelColor(badge.level)} flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform`}
                            >
                              {badge.icon}
                            </div>
                            <p className="text-xs font-medium text-gray-700 mt-1">{badge.name}</p>
                            <p className="text-[10px] text-gray-400 capitalize">{badge.level}</p>
                          </motion.div>
                        ))}
                        <Button variant="ghost" size="sm" className="w-full mt-2 text-[#F13544]">
                          Voir tous les badges
                          <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </div>

            {/* Quick Actions */}
            <motion.div variants={fadeInUp}>
              <Card className="shadow-sm">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-[#F13544]" />
                    Actions rapides
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: 'Nouveau projet', icon: PlusCircle, color: RED, link: '/dashboard/projects/new', bg: 'bg-[#F13544]/10' },
                      { label: "S'inscrire formation", icon: GraduationCap, color: '#2563eb', link: '/formations', bg: 'bg-blue-50' },
                      { label: 'Écrire un article', icon: FileText, color: '#059669', link: '/dashboard/articles/new', bg: 'bg-green-50' },
                      { label: 'Participer événement', icon: Calendar, color: '#7c3aed', link: '/evenements', bg: 'bg-purple-50' }
                    ].map((action, index) => (
                      <Link key={index} href={action.link}>
                        <Button
                          variant="outline"
                          className="w-full h-auto py-4 flex flex-col gap-2 hover:border-[#F13544] hover:text-[#F13544] transition-all group"
                        >
                          <div className={`${action.bg} p-2 rounded-xl group-hover:scale-110 transition-transform`}>
                            <action.icon className="w-5 h-5" style={{ color: action.color }} />
                          </div>
                          <span className="text-sm">{action.label}</span>
                        </Button>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Projects Tab */}
          <TabsContent value="projects">
            <Card className="shadow-sm">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FolderKanban className="w-5 h-5 text-[#F13544]" />
                    <span>Mes projets</span>
                    <Badge variant="secondary">{projects.length}</Badge>
                  </div>
                  <Button className="bg-[#F13544] hover:bg-[#F13544]/80">
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Nouveau projet
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-gray-100">
                {isLoading ? (
                  Array(2).fill(0).map((_, i) => (
                    <div key={i} className="p-6">
                      <Skeleton className="h-6 w-48 mb-2" />
                      <Skeleton className="h-4 w-96 mb-3" />
                      <Skeleton className="h-8 w-32" />
                    </div>
                  ))
                ) : (
                  <AnimatePresence>
                    {projects.map((project, index) => (
                      <motion.div
                        key={project._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-6 hover:bg-gray-50 transition-all"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-gray-900 text-lg">{project.title}</h3>
                            <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                          </div>
                          <Badge className={getStatusColor(project.status)}>
                            {project.status === 'en_cours' ? 'En cours' : project.status === 'termine' ? 'Terminé' : 'En attente'}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {project.members.length} membres
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              Délai: {new Date(project.deadline).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                          <Button variant="ghost" size="sm" className="text-[#F13544]">
                            Gérer le projet
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                        <div className="mt-3">
                          <div className="flex justify-between text-sm text-gray-500 mb-1">
                            <span>Progression</span>
                            <span className="font-medium text-[#F13544]">{project.progress}%</span>
                          </div>
                          <Progress value={project.progress} className="h-2" />
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses">
            <Card className="shadow-sm">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" />
                  Mes formations
                  <Badge variant="secondary">{courses.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-gray-100">
                {courses.map((course, index) => (
                  <motion.div
                    key={course._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-6"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-lg">{course.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{course.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span>📚 {course.completedModules}/{course.modulesCount} modules</span>
                          <span>⏱️ {course.remainingHours} heures restantes</span>
                          <span>📄 {course.resourcesCount} ressources</span>
                        </div>
                      </div>
                      <Button className="bg-[#F13544] hover:bg-[#F13544]/80 ml-4">
                        Continuer
                      </Button>
                    </div>
                    <div className="mt-4">
                      <div className="flex justify-between text-sm text-gray-500 mb-1">
                        <span>Progression</span>
                        <span className="font-medium text-[#F13544]">{course.progress}%</span>
                      </div>
                      <Progress value={course.progress} className="h-2" />
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-400">
                      <span>👨‍🏫 {course.instructor.firstName} {course.instructor.lastName}</span>
                      <span>•</span>
                      <span>📅 Inscrit le {new Date(course.enrolledAt).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Articles Tab */}
          <TabsContent value="articles">
            <Card className="shadow-sm">
              <CardHeader className="border-b border-gray-100">
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-green-600" />
                    <span>Mes articles</span>
                    <Badge variant="secondary">{articles.length}</Badge>
                  </div>
                  <Button className="bg-[#F13544] hover:bg-[#F13544]/80">
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Nouvel article
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y divide-gray-100">
                {articles.map((article, index) => (
                  <motion.div
                    key={article._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-6"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-gray-900 text-lg">{article.title}</h3>
                      <Badge className={getStatusColor(article.status)}>
                        {article.status === 'publié' ? 'Publié' : article.status === 'brouillon' ? 'Brouillon' : 'En revue'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{article.excerpt}</p>
                    {article.status === 'publié' ? (
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {article.views.toLocaleString()} vues
                        </span>
                        <span className="flex items-center gap-1">
                          <ThumbsUp className="w-4 h-4" />
                          {article.likes} likes
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-4 h-4" />
                          {article.comments} commentaires
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="text-blue-600">
                          Continuer la rédaction
                        </Button>
                        <span className="text-xs text-gray-400">
                          Dernière modification le {new Date(article.createdAt).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events">
            <div className="grid md:grid-cols-2 gap-6">
              {events.map((event, index) => (
                <motion.div
                  key={event._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="hover:shadow-lg transition-all cursor-pointer group">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-gray-100 group-hover:scale-110 transition-transform">
                            {getEventIcon(event.type)}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">{event.title}</h3>
                            <p className="text-xs text-gray-500 capitalize">{event.type}</p>
                          </div>
                        </div>
                        <Badge className={getStatusColor(event.status)}>
                          {event.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{event.description}</p>
                      <div className="space-y-2 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{new Date(event.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Globe className="w-4 h-4" />
                          <span>{event.location}{event.isOnline && ' (En ligne)'}</span>
                        </div>
                      </div>
                      {event.isOnline && event.meetingLink && (
                        <Button variant="outline" size="sm" className="w-full mt-4">
                          Rejoindre la réunion
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Discussions */}
              <Card className="shadow-sm">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5 text-[#F13544]" />
                    Discussions récentes
                    <Badge variant="secondary">{discussions.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 divide-y divide-gray-100">
                  {discussions.map((discussion, index) => (
                    <motion.div
                      key={discussion._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3 p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-[#FEE8EA] text-[#F13544]">
                          {discussion.author.firstName.charAt(0)}{discussion.author.lastName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{discussion.title}</p>
                        <p className="text-xs text-gray-500">
                          Par {discussion.author.firstName} {discussion.author.lastName} • {discussion.repliesCount} réponses • {discussion.views} vues
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Dernière activité {new Date(discussion.lastActivity).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </motion.div>
                  ))}
                </CardContent>
              </Card>

              {/* Online Members */}
              <Card className="shadow-sm">
                <CardHeader className="border-b border-gray-100">
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-green-600" />
                    Membres en ligne
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      {onlineMembers.length} en ligne
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="flex flex-wrap gap-4">
                    {onlineMembers.map((member, index) => (
                      <motion.div
                        key={member._id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="text-center group cursor-pointer"
                      >
                        <div className="relative">
                          <Avatar className="h-14 w-14 ring-2 ring-green-500/20 group-hover:scale-105 transition-transform">
                            <AvatarFallback style={{ background: `linear-gradient(135deg, ${NAVY} 0%, ${RED} 100%)` }} className="text-white">
                              {member.firstName.charAt(0)}{member.lastName.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full border-2 border-white"></span>
                        </div>
                        <p className="text-xs font-medium text-gray-700 mt-2">{member.firstName}</p>
                        <p className="text-[10px] text-gray-400 capitalize">{member.role}</p>
                      </motion.div>
                    ))}
                  </div>
                  <Button variant="outline" className="w-full mt-6">
                    <Users className="w-4 h-4 mr-2" />
                    Voir tous les membres
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}