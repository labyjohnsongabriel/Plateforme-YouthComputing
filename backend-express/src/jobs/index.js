// src/jobs/index.js

import cron from 'node-cron';

import emailReminderJob from './emailReminder.job.js';
import membershipExpiryJob from './membershipExpiry.job.js';
import backupDbJob from './backupDb.job.js';
import newsletterJob from './newsletter.job.js';

import logger from '../api/v1/middlewares/logging.middleware.js';

class JobScheduler {
  constructor() {
    this.jobs = new Map();
    this.isRunning = false;
  }

  /**
   * Init scheduler
   */
  init() {
    if (this.isRunning) {
      logger.warn('Job scheduler already running');
      return;
    }

    // EMAIL REMINDER - 9h
    this.schedule('email-reminder', '0 9 * * *', async () => {
      logger.info('Running email reminder job...');
      await emailReminderJob.execute();
    });

    // MEMBERSHIP EXPIRY - 8h
    this.schedule('membership-expiry', '0 8 * * *', async () => {
      logger.info('Running membership expiry job...');
      await membershipExpiryJob.execute();
    });

    // BACKUP DB - 2h
    this.schedule('db-backup', '0 2 * * *', async () => {
      logger.info('Running DB backup job...');
      await backupDbJob.execute();
    });

    // NEWSLETTER - Monday 10h
    this.schedule('newsletter', '0 10 * * 1', async () => {
      logger.info('Running newsletter job...');
      await newsletterJob.execute();
    });

    this.isRunning = true;

    logger.info('Job scheduler initialized');
  }

  /**
   * Schedule job
   */
  schedule(jobName, cronExpression, jobFunction) {
    if (this.jobs.has(jobName)) {
      this.stop(jobName);
    }

    const task = cron.schedule(
      cronExpression,
      async () => {
        const startTime = Date.now();

        try {
          logger.info(`Job ${jobName} started`);

          await jobFunction();

          const duration = Date.now() - startTime;

          logger.info(`Job ${jobName} completed in ${duration}ms`);
        } catch (error) {
          logger.error(`Job ${jobName} failed:`, error);
        }
      },
      {
        scheduled: true,
        timezone: 'Indian/Antananarivo',
      }
    );

    this.jobs.set(jobName, task);

    logger.info(`Scheduled job: ${jobName} (${cronExpression})`);
  }

  /**
   * Stop job
   */
  stop(jobName) {
    const job = this.jobs.get(jobName);

    if (job) {
      job.stop();
      this.jobs.delete(jobName);

      logger.info(`Job ${jobName} stopped`);
    }
  }

  /**
   * Stop all jobs
   */
  stopAll() {
    for (const [name, job] of this.jobs) {
      job.stop();
      logger.info(`Job ${name} stopped`);
    }

    this.jobs.clear();
    this.isRunning = false;

    logger.info('All jobs stopped');
  }

  /**
   * Status
   */
  getStatus() {
    const status = {
      isRunning: this.isRunning,
      jobs: [],
    };

    for (const [jobName, job] of this.jobs) {
      status.jobs.push({
        name: jobName,
        isRunning: true,
        nextExecution: job.nextDate?.() || null,
      });
    }

    return status;
  }

  /**
   * Run manually
   */
  async runNow(jobName) {
    logger.info(`Manual run: ${jobName}`);

    switch (jobName) {
      case 'email-reminder':
        return await emailReminderJob.execute();

      case 'membership-expiry':
        return await membershipExpiryJob.execute();

      case 'db-backup':
        return await backupDbJob.execute();

      case 'newsletter':
        return await newsletterJob.execute();

      default:
        throw new Error(`Unknown job: ${jobName}`);
    }
  }
}

const jobScheduler = new JobScheduler();

// auto start (non test)
if (process.env.NODE_ENV !== 'test') {
  jobScheduler.init();
}

export default jobScheduler;