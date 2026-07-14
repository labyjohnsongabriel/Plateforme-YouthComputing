// src/jobs/newsletter.job.js

import { User, Article, Formation, Event } from '../api/v1/models/index.js';
import emailService from '../api/v1/services/email.service.js';
import logger from '../api/v1/middlewares/logging.middleware.js';

class NewsletterJob {
  constructor() {
    this.newsletterTypes = ['weekly', 'monthly'];
  }

  /**
   * Execute job
   */
  async execute() {
    logger.info('Starting newsletter job...');

    try {
      await this.sendWeeklyNewsletter();

      const today = new Date();
      if (today.getDate() === 1) {
        await this.sendMonthlyNewsletter();
      }

      logger.info('Newsletter job completed');
    } catch (error) {
      logger.error('Newsletter job failed:', error);
      throw error;
    }
  }

  /**
   * Weekly newsletter
   */
  async sendWeeklyNewsletter() {
    const subscribers = await this.getSubscribers();

    if (!subscribers.length) {
      logger.info('No subscribers found');
      return;
    }

    const content = await this.getWeeklyContent();

    let sent = 0;
    let failed = 0;

    for (const user of subscribers) {
      try {
        await emailService.sendEmail(
          user.email,
          `Newsletter - Semaine ${this.getWeekNumber()}`,
          'weeklyNewsletter',
          {
            name: `${user.firstName} ${user.lastName}`,
            ...content,
            unsubscribeLink: `${process.env.FRONTEND_URL}/newsletter/unsubscribe?email=${user.email}`,
          }
        );

        sent++;
      } catch (err) {
        failed++;
        logger.error(`Failed weekly email ${user.email}`, err);
      }

      await this.sleep(100);
    }

    logger.info(`Weekly newsletter: ${sent} sent / ${failed} failed`);
  }

  /**
   * Monthly newsletter
   */
  async sendMonthlyNewsletter() {
    const subscribers = await this.getSubscribers();

    if (!subscribers.length) return;

    const content = await this.getMonthlyContent();

    let sent = 0;
    let failed = 0;

    for (const user of subscribers) {
      try {
        await emailService.sendEmail(
          user.email,
          `Newsletter - ${this.getMonthName()} ${new Date().getFullYear()}`,
          'monthlyNewsletter',
          {
            name: `${user.firstName} ${user.lastName}`,
            ...content,
            unsubscribeLink: `${process.env.FRONTEND_URL}/newsletter/unsubscribe?email=${user.email}`,
          }
        );

        sent++;
      } catch (err) {
        failed++;
        logger.error(`Failed monthly email ${user.email}`, err);
      }

      await this.sleep(100);
    }

    logger.info(`Monthly newsletter: ${sent}/${failed}`);
  }

  /**
   * Subscribers
   */
  async getSubscribers() {
    return await User.find({
      'preferences.newsletter': true,
      isActive: true,
      isEmailVerified: true,
    }).select('firstName lastName email preferences');
  }

  /**
   * Weekly content
   */
  async getWeeklyContent() {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);

    const [articles, formations, events, stats] = await Promise.all([
      Article.find({
        isPublished: true,
        publishedAt: { $gte: lastWeek },
      })
        .sort({ publishedAt: -1 })
        .limit(5)
        .select('title slug excerpt publishedAt'),

      Formation.find({
        isPublished: true,
        createdAt: { $gte: lastWeek },
      })
        .limit(3)
        .select('title slug shortDescription price'),

      Event.find({
        isPublished: true,
        startDatetime: { $gte: new Date() },
      })
        .limit(5)
        .select('title slug startDatetime location'),

      this.getWeeklyStats(),
    ]);

    return {
      newArticles: articles,
      newFormations: formations,
      upcomingEvents: events,
      stats,
      date: new Date().toLocaleDateString('fr-FR'),
      weekNumber: this.getWeekNumber(),
    };
  }

  /**
   * Monthly content
   */
  async getMonthlyContent() {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const [topArticles, formations, events, newMembers, stats] =
      await Promise.all([
        Article.find({
          isPublished: true,
          publishedAt: { $gte: lastMonth },
        })
          .sort({ 'stats.views': -1 })
          .limit(5)
          .select('title slug excerpt stats'),

        Formation.find({ isPublished: true })
          .sort({ 'stats.totalRegistrations': -1 })
          .limit(3),

        Event.find({
          isPublished: true,
          endDatetime: { $gte: lastMonth, $lt: new Date() },
        }).limit(5),

        User.countDocuments({
          createdAt: { $gte: lastMonth },
          isActive: true,
        }),

        this.getMonthlyStats(),
      ]);

    return {
      topArticles,
      popularFormations: formations,
      pastEvents: events,
      newMembers,
      stats,
      month: this.getMonthName(),
      year: new Date().getFullYear(),
    };
  }

  /**
   * Weekly stats
   */
  async getWeeklyStats() {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);

    const [newUsers, newArticles] = await Promise.all([
      User.countDocuments({ createdAt: { $gte: lastWeek } }),
      Article.countDocuments({
        publishedAt: { $gte: lastWeek },
        isPublished: true,
      }),
    ]);

    return {
      newUsers,
      newArticles,
    };
  }

  /**
   * Monthly stats
   */
  async getMonthlyStats() {
    return {
      totalUsers: await User.countDocuments(),
      totalArticles: await Article.countDocuments({ isPublished: true }),
      totalFormations: await Formation.countDocuments({ isPublished: true }),
      totalEvents: await Event.countDocuments({ isPublished: true }),
    };
  }

  /**
   * Helpers
   */
  getWeekNumber() {
    const d = new Date();
    const start = new Date(d.getFullYear(), 0, 1);
    return Math.ceil((d - start) / 604800000);
  }

  getMonthName(date = new Date()) {
    return [
      'Janvier','Février','Mars','Avril','Mai','Juin',
      'Juillet','Août','Septembre','Octobre','Novembre','Décembre',
    ][date.getMonth()];
  }

  sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async unsubscribe(email) {
    const user = await User.findOne({ email });
    if (!user) return false;

    user.preferences.newsletter = false;
    await user.save();

    logger.info(`Unsubscribed ${email}`);
    return true;
  }

  async subscribe(email) {
    const user = await User.findOne({ email });
    if (!user) return false;

    user.preferences.newsletter = true;
    await user.save();

    logger.info(`Subscribed ${email}`);
    return true;
  }
}

const newsletterJob = new NewsletterJob();

export default newsletterJob;