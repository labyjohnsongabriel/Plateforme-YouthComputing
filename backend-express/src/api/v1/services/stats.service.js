// src/api/v1/services/stats.service.js
import {
  User,
  Formation,
  Registration,
  Y2CMember,
  Article,
  Project,
  ContactMessage,
  FormationSession,
} from '../models/index.js';

class StatsService {
  async getGlobalStats() {
    const [
      totalUsers,
      activeUsers,
      totalFormations,
      publishedFormations,
      totalRegistrations,
      confirmedRegistrations,
      totalY2CMembers,
      activeY2CMembers,
      totalArticles,
      publishedArticles,
      totalProjects,
      publishedProjects,
      totalMessages,
      unreadMessages,
      totalSessions,
      upcomingSessions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Formation.countDocuments(),
      Formation.countDocuments({ isPublished: true }),
      Registration.countDocuments(),
      Registration.countDocuments({ status: 'confirme' }),
      Y2CMember.countDocuments(),
      Y2CMember.countDocuments({ status: 'actif', membershipFeePaid: true }),
      Article.countDocuments(),
      Article.countDocuments({ isPublished: true }),
      Project.countDocuments(),
      Project.countDocuments({ isPublished: true }),
      ContactMessage.countDocuments(),
      ContactMessage.countDocuments({ isRead: false }),
      FormationSession.countDocuments(),
      FormationSession.countDocuments({ status: 'planifiee', startDate: { $gte: new Date() } }),
    ]);
    
    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
      },
      formations: {
        total: totalFormations,
        published: publishedFormations,
        draft: totalFormations - publishedFormations,
      },
      registrations: {
        total: totalRegistrations,
        confirmed: confirmedRegistrations,
        pending: totalRegistrations - confirmedRegistrations,
      },
      y2c: {
        total: totalY2CMembers,
        active: activeY2CMembers,
        inactive: totalY2CMembers - activeY2CMembers,
      },
      content: {
        articles: { total: totalArticles, published: publishedArticles },
        projects: { total: totalProjects, published: publishedProjects },
      },
      communication: {
        messages: { total: totalMessages, unread: unreadMessages },
      },
      sessions: {
        total: totalSessions,
        upcoming: upcomingSessions,
      },
    };
  }

  async getTimeSeriesStats(days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const registrations = await Registration.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 },
      },
    ]);
    
    const y2cMembers = await Y2CMember.aggregate([
      {
        $match: {
          joinedAt: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$joinedAt' },
            month: { $month: '$joinedAt' },
            day: { $dayOfMonth: '$joinedAt' },
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 },
      },
    ]);
    
    const views = await Article.aggregate([
      {
        $match: {
          'stats.views': { $gt: 0 },
        },
      },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$stats.views' },
          avgViews: { $avg: '$stats.views' },
        },
      },
    ]);
    
    return {
      registrations,
      y2cMembers,
      views: views[0] || { totalViews: 0, avgViews: 0 },
      period: days,
    };
  }

  async getFormationStats() {
    const stats = await Registration.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);
    
    const popularFormations = await Registration.aggregate([
      {
        $lookup: {
          from: 'formationsessions',
          localField: 'session',
          foreignField: '_id',
          as: 'sessionInfo',
        },
      },
      { $unwind: '$sessionInfo' },
      {
        $lookup: {
          from: 'formations',
          localField: 'sessionInfo.formation',
          foreignField: '_id',
          as: 'formationInfo',
        },
      },
      { $unwind: '$formationInfo' },
      {
        $group: {
          _id: '$formationInfo._id',
          title: { $first: '$formationInfo.title' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
    
    const completionRate = await Registration.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ['$status', 'complete'] }, 1, 0],
            },
          },
        },
      },
      {
        $project: {
          rate: {
            $multiply: [{ $divide: ['$completed', '$total'] }, 100],
          },
        },
      },
    ]);
    
    return {
      byStatus: stats,
      popularFormations,
      completionRate: completionRate[0]?.rate || 0,
    };
  }

  async getY2CStats() {
    const stats = await Y2CMember.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);
    
    const feeStats = await Y2CMember.aggregate([
      {
        $match: { membershipFeePaid: true },
      },
      {
        $group: {
          _id: null,
          totalCollected: { $sum: '$membershipFeeAmount' },
          count: { $sum: 1 },
          averageFee: { $avg: '$membershipFeeAmount' },
        },
      },
    ]);
    
    const monthlyGrowth = await Y2CMember.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$joinedAt' },
            month: { $month: '$joinedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]);
    
    const institutionStats = await Y2CMember.aggregate([
      {
        $match: { institution: { $exists: true, $ne: null, $ne: '' } },
      },
      {
        $group: {
          _id: '$institution',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);
    
    return {
      byStatus: stats,
      feeStats: feeStats[0] || { totalCollected: 0, count: 0, averageFee: 0 },
      monthlyGrowth,
      topInstitutions: institutionStats,
    };
  }

  async getContentStats() {
    const categoryStats = await Article.aggregate([
      {
        $match: { isPublished: true },
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);
    
    const projectCategoryStats = await Project.aggregate([
      {
        $match: { isPublished: true },
      },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
    ]);
    
    const yearStats = await Project.aggregate([
      {
        $group: {
          _id: '$year',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);
    
    const engagement = await Article.aggregate([
      {
        $match: { isPublished: true },
      },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$stats.views' },
          totalShares: { $sum: '$stats.shares' },
          totalLikes: { $sum: '$stats.likes' },
          avgViews: { $avg: '$stats.views' },
        },
      },
    ]);
    
    return {
      articlesByCategory: categoryStats,
      projectsByCategory: projectCategoryStats,
      projectsByYear: yearStats,
      engagement: engagement[0] || {
        totalViews: 0,
        totalShares: 0,
        totalLikes: 0,
        avgViews: 0,
      },
    };
  }
}

export default new StatsService();