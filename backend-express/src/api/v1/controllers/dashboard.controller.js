// src/api/v1/controllers/dashboard.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import {
  User,
  Formation,
  FormationSession,
  Registration,
  Y2CMember,
  Article,
  Project,
  ContactMessage,
  TeamMember,
} from '../models/index.js';
import logger from '../utils/logger.js';

/**
 * GET /api/v1/dashboard-stats
 * Statistiques principales du dashboard
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  try {
    const [
      totalUsers,
      totalFormations,
      totalRegistrations,
      totalY2CMembers,
      totalArticles,
      totalProjects,
      totalMessages,
      pendingY2CMembers,
      unreadMessages,
      upcomingSessions,
    ] = await Promise.all([
      User.countDocuments({ isActive: true }),
      Formation.countDocuments({ isPublished: true }),
      Registration.countDocuments(),
      Y2CMember.countDocuments(),
      Article.countDocuments({ isPublished: true }),
      Project.countDocuments({ isPublished: true }),
      ContactMessage.countDocuments(),
      Y2CMember.countDocuments({ status: 'en_attente' }),
      ContactMessage.countDocuments({ isRead: false }),
      FormationSession.countDocuments({ 
        status: 'planifiee', 
        startDate: { $gte: new Date() } 
      }),
    ]);
    
    const stats = {
      users: totalUsers || 0,
      formations: totalFormations || 0,
      registrations: totalRegistrations || 0,
      y2cMembers: totalY2CMembers || 0,
      articles: totalArticles || 0,
      projects: totalProjects || 0,
      messages: totalMessages || 0,
      pendingY2CMembers: pendingY2CMembers || 0,
      unreadMessages: unreadMessages || 0,
      upcomingSessions: upcomingSessions || 0,
    };
    
    ApiResponse.success(res, stats);
  } catch (error) {
    logger.error('Error in getDashboardStats:', error);
    // Retourner des valeurs par défaut en cas d'erreur
    ApiResponse.success(res, {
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
    });
  }
});

/**
 * GET /api/v1/programs
 * Récupère la liste des programmes/formations
 */
export const getPrograms = asyncHandler(async (req, res) => {
  const { 
    limit = 10, 
    page = 1, 
    category, 
    level, 
    search,
    sort = 'createdAt',
    order = 'desc'
  } = req.query;

  try {
    const query = { isPublished: true };

    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (level && level !== 'all') {
      query.level = level;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const sortOptions = {};
    if (sort === 'rating') {
      sortOptions['rating.average'] = order === 'desc' ? -1 : 1;
    } else if (sort === 'popularity') {
      sortOptions['enrolledCount'] = order === 'desc' ? -1 : 1;
    } else {
      sortOptions[sort] = order === 'desc' ? -1 : 1;
    }

    const [programs, total] = await Promise.all([
      Formation.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .populate('instructor', 'firstName lastName email avatar')
        .lean(),
      Formation.countDocuments(query)
    ]);

    const formattedPrograms = programs.map(program => ({
      _id: program._id,
      title: program.title,
      slug: program.slug,
      description: program.description,
      category: program.category,
      level: program.level,
      duration: program.duration,
      price: program.price,
      image: program.image,
      instructor: program.instructor,
      enrolledCount: program.enrolledCount || 0,
      maxStudents: program.maxStudents || 0,
      isFull: program.maxStudents > 0 && program.enrolledCount >= program.maxStudents,
      isActive: program.isPublished && program.status === 'published',
      startDate: program.startDate,
      endDate: program.endDate,
      rating: program.rating || { average: 0, count: 0 },
      tags: program.tags || [],
      createdAt: program.createdAt,
      updatedAt: program.updatedAt,
    }));

    ApiResponse.success(res, {
      programs: formattedPrograms,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total || 0,
        pages: Math.ceil((total || 0) / parseInt(limit))
      },
      filters: {
        category: category || null,
        level: level || null,
        search: search || null,
        sort,
        order
      }
    });
  } catch (error) {
    logger.error('Error in getPrograms:', error);
    ApiResponse.success(res, {
      programs: [],
      pagination: { page: 1, limit: 10, total: 0, pages: 0 },
      filters: { category: null, level: null, search: null, sort: 'createdAt', order: 'desc' }
    });
  }
});

/**
 * GET /api/v1/partners
 * Récupère la liste des partenaires
 */
export const getPartners = asyncHandler(async (req, res) => {
  const { limit = 20, page = 1 } = req.query;

  try {
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [partners, total] = await Promise.all([
      TeamMember.find({ 
        role: 'partner', 
        isActive: true 
      })
        .sort({ order: 1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      TeamMember.countDocuments({ role: 'partner', isActive: true })
    ]);

    const formattedPartners = partners.map(partner => ({
      _id: partner._id,
      name: `${partner.firstName} ${partner.lastName}`,
      firstName: partner.firstName,
      lastName: partner.lastName,
      email: partner.email,
      position: partner.position,
      bio: partner.bio,
      avatar: partner.avatar,
      socialLinks: partner.socialLinks,
      order: partner.order || 0,
      createdAt: partner.createdAt,
    }));

    ApiResponse.success(res, {
      partners: formattedPartners,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: total || 0,
        pages: Math.ceil((total || 0) / parseInt(limit))
      }
    });
  } catch (error) {
    logger.error('Error in getPartners:', error);
    ApiResponse.success(res, {
      partners: [],
      pagination: { page: 1, limit: 20, total: 0, pages: 0 }
    });
  }
});

/**
 * GET /api/v1/stats
 * Statistiques générales
 */
export const getStats = asyncHandler(async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      newUsersWeek,
      totalFormations,
      activeFormations,
      completedFormations,
      totalProjects,
      activeProjects,
      completedProjects,
      totalArticles,
      publishedArticles,
      draftArticles
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      }),
      Formation.countDocuments(),
      Formation.countDocuments({ isPublished: true }),
      Formation.countDocuments({ status: 'completed' }),
      Project.countDocuments(),
      Project.countDocuments({ isPublished: true }),
      Project.countDocuments({ status: 'completed' }),
      Article.countDocuments(),
      Article.countDocuments({ isPublished: true }),
      Article.countDocuments({ status: 'draft' })
    ]);

    ApiResponse.success(res, {
      users: {
        total: totalUsers || 0,
        active: activeUsers || 0,
        new: newUsersWeek || 0
      },
      formations: {
        total: totalFormations || 0,
        active: activeFormations || 0,
        completed: completedFormations || 0
      },
      projects: {
        total: totalProjects || 0,
        active: activeProjects || 0,
        completed: completedProjects || 0
      },
      articles: {
        total: totalArticles || 0,
        published: publishedArticles || 0,
        draft: draftArticles || 0
      }
    });
  } catch (error) {
    logger.error('Error in getStats:', error);
    ApiResponse.success(res, {
      users: { total: 0, active: 0, new: 0 },
      formations: { total: 0, active: 0, completed: 0 },
      projects: { total: 0, active: 0, completed: 0 },
      articles: { total: 0, published: 0, draft: 0 }
    });
  }
});

/**
 * GET /api/v1/dashboard/activity
 * Activités récentes - VERSION CORRIGÉE SANS AGGREGATION
 */
export const getRecentActivity = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  
  try {
    // ✅ Récupérer les données sans agrégation complexe
    const [
      recentRegistrations,
      recentY2CMembers,
      recentMessages,
      recentArticles,
      recentUsers
    ] = await Promise.all([
      Registration.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .populate('user', 'firstName lastName email')
        .lean()
        .catch(() => []),
      Y2CMember.find()
        .sort({ joinedAt: -1 })
        .limit(limit)
        .lean()
        .catch(() => []),
      ContactMessage.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean()
        .catch(() => []),
      Article.find({ isPublished: true })
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(limit)
        .populate('author', 'firstName lastName')
        .lean()
        .catch(() => []),
      User.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .select('firstName lastName email createdAt')
        .lean()
        .catch(() => []),
    ]);
    
    // ✅ Formater les activités
    const activities = {
      registrations: recentRegistrations.map(reg => ({
        _id: reg._id,
        user: reg.user ? `${reg.user.firstName || ''} ${reg.user.lastName || ''}`.trim() : reg.userName || 'Utilisateur',
        email: reg.user?.email || reg.userEmail || '',
        formation: reg.session?.formation?.title || 'Formation',
        date: reg.createdAt,
        status: reg.status || 'pending',
        type: 'registration'
      })),
      y2cMembers: recentY2CMembers.map(member => ({
        _id: member._id,
        user: `${member.firstName || ''} ${member.lastName || ''}`.trim() || 'Membre Y2C',
        email: member.email || '',
        date: member.joinedAt || member.createdAt,
        status: member.status || 'en_attente',
        type: 'y2c'
      })),
      messages: recentMessages.map(msg => ({
        _id: msg._id,
        user: msg.name || 'Visiteur',
        email: msg.email || '',
        subject: msg.subject || 'Message',
        message: msg.message || '',
        date: msg.createdAt,
        isRead: msg.isRead || false,
        type: 'message'
      })),
      articles: recentArticles.map(article => ({
        _id: article._id,
        title: article.title || 'Article',
        author: article.author ? `${article.author.firstName || ''} ${article.author.lastName || ''}`.trim() : 'Auteur',
        date: article.publishedAt || article.createdAt,
        type: 'article'
      })),
      users: recentUsers.map(user => ({
        _id: user._id,
        user: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Utilisateur',
        email: user.email || '',
        date: user.createdAt,
        type: 'user'
      }))
    };
    
    ApiResponse.success(res, activities);
  } catch (error) {
    logger.error('Error in getRecentActivity:', error);
    // ✅ Retourner des données vides en cas d'erreur
    ApiResponse.success(res, {
      registrations: [],
      y2cMembers: [],
      messages: [],
      articles: [],
      users: []
    });
  }
});

/**
 * GET /api/v1/dashboard/monthly
 * Statistiques mensuelles - VERSION CORRIGÉE SANS AGGREGATION
 */
export const getMonthlyStats = asyncHandler(async (req, res) => {
  const { year = new Date().getFullYear() } = req.query;
  
  try {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    // Initialiser les mois
    const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0 }));
    
    // ✅ Récupérer les données sans agrégation complexe
    const registrationsData = await Registration.find({
      createdAt: { $gte: startDate, $lte: endDate }
    }).select('createdAt').lean();
    
    const y2cData = await Y2CMember.find({
      joinedAt: { $gte: startDate, $lte: endDate }
    }).select('joinedAt').lean();
    
    // Compter par mois
    const registrationsByMonth = {};
    registrationsData.forEach(reg => {
      const month = new Date(reg.createdAt).getMonth() + 1;
      registrationsByMonth[month] = (registrationsByMonth[month] || 0) + 1;
    });
    
    const y2cByMonth = {};
    y2cData.forEach(member => {
      const month = new Date(member.joinedAt).getMonth() + 1;
      y2cByMonth[month] = (y2cByMonth[month] || 0) + 1;
    });
    
    const registrations = months.map(m => ({
      month: m.month,
      count: registrationsByMonth[m.month] || 0
    }));
    
    const y2cMembers = months.map(m => ({
      month: m.month,
      count: y2cByMonth[m.month] || 0
    }));
    
    ApiResponse.success(res, {
      registrations,
      y2cMembers,
      year: parseInt(year),
    });
  } catch (error) {
    logger.error('Error in getMonthlyStats:', error);
    ApiResponse.success(res, {
      registrations: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0 })),
      y2cMembers: Array.from({ length: 12 }, (_, i) => ({ month: i + 1, count: 0 })),
      year: parseInt(year),
    });
  }
});