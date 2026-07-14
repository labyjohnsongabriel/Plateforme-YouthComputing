// src/jobs/emailReminder.job.js

import { Registration, FormationSession, Formation } from '../api/v1/models/index.js';
import emailService from '../api/v1/services/email.service.js';
import logger from '../api/v1/middlewares/logging.middleware.js';

class EmailReminderJob {
  constructor() {
    this.reminderDays = [7, 3, 1];
  }

  /**
   * Execute job
   */
  async execute() {
    logger.info('Starting email reminder job...');

    try {
      const upcomingSessions = await this.getUpcomingSessions();

      for (const session of upcomingSessions) {
        await this.processSessionReminders(session);
      }

      logger.info(
        `Email reminder job completed. Processed ${upcomingSessions.length} sessions`
      );
    } catch (error) {
      logger.error('Email reminder job failed:', error);
      throw error;
    }
  }

  /**
   * Sessions à venir
   */
  async getUpcomingSessions() {
    const maxDays = Math.max(...this.reminderDays);

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + maxDays);

    return await FormationSession.find({
      startDate: { $gte: startDate, $lte: endDate },
      status: 'planifiee',
    }).populate('formation', 'title slug');
  }

  /**
   * Process session reminders
   */
  async processSessionReminders(session) {
    const daysUntil = this.getDaysUntil(session.startDate);

    if (!this.reminderDays.includes(daysUntil)) return;

    const reminderField = `reminderSent_${daysUntil}d`;

    const registrations = await Registration.find({
      session: session._id,
      status: { $in: ['confirme', 'en_attente'] },
      [reminderField]: { $ne: true },
    });

    for (const registration of registrations) {
      await this.sendReminder(registration, session, daysUntil);

      await Registration.findByIdAndUpdate(registration._id, {
        $set: { [reminderField]: true },
      });
    }
  }

  /**
   * Send email
   */
  async sendReminder(registration, session, daysUntil) {
    const formation = session.formation;
    const reminderType = this.getReminderType(daysUntil);

    const emailData = {
      name: registration.userName,
      email: registration.userEmail,
      formationTitle: formation.title,
      formationSlug: formation.slug,
      sessionDate: session.startDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      sessionTime: session.startDate.toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      location:
        session.location?.address ||
        session.location?.onlineLink ||
        'À déterminer',
      reminderType,
      daysUntil,
      registrationNumber: registration.registrationNumber,
    };

    try {
      await emailService.sendEmail(
        registration.userEmail,
        `Rappel: ${formation.title} - ${reminderType}`,
        'reminder',
        emailData
      );

      logger.info(
        `Reminder sent to ${registration.userEmail} (${daysUntil} days)`
      );
    } catch (error) {
      logger.error(
        `Failed to send reminder to ${registration.userEmail}:`,
        error
      );
    }
  }

  /**
   * Days calculation
   */
  getDaysUntil(date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const target = new Date(date);
    target.setHours(0, 0, 0, 0);

    return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  }

  /**
   * Reminder label
   */
  getReminderType(daysUntil) {
    if (daysUntil === 7) return 'une semaine avant';
    if (daysUntil === 3) return 'dans 3 jours';
    if (daysUntil === 1) return 'demain';
    return 'rappel';
  }
}

const emailReminderJob = new EmailReminderJob();

export default emailReminderJob;