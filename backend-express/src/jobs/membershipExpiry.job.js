// src/jobs/membershipExpiry.job.js

import { Y2CMember } from '../api/v1/models/index.js';
import emailService from '../api/v1/services/email.service.js';
import logger from '../api/v1/middlewares/logging.middleware.js';

class MembershipExpiryJob {
  constructor() {
    this.expiryWarningDays = [30, 15, 7, 3, 1];
    this.gracePeriodDays = 30;
  }

  /**
   * Execute job
   */
  async execute() {
    logger.info('Starting membership expiry check...');

    try {
      await this.checkExpiringMemberships();
      await this.processExpiredMemberships();

      logger.info('Membership expiry check completed');
    } catch (error) {
      logger.error('Membership expiry job failed:', error);
      throw error;
    }
  }

  /**
   * Expiring memberships
   */
  async checkExpiringMemberships() {
    for (const days of this.expiryWarningDays) {
      const target = new Date();
      target.setDate(target.getDate() + days);
      target.setHours(0, 0, 0, 0);

      const members = await Y2CMember.find({
        membershipFeePaid: true,
        expiresAt: {
          $gte: target,
          $lt: new Date(target.getTime() + 24 * 60 * 60 * 1000),
        },
        status: 'actif',
      });

      for (const member of members) {
        await this.sendExpiryWarning(member, days);
      }

      if (members.length) {
        logger.info(
          `Sent ${members.length} expiry warnings (${days} days)`
        );
      }
    }
  }

  /**
   * Warning email
   */
  async sendExpiryWarning(member, daysUntil) {
    const emailData = {
      name: member.name,
      email: member.email,
      badgeNumber: member.badgeNumber,
      expiryDate: member.expiresAt.toLocaleDateString('fr-FR'),
      daysUntil,
      renewalLink: `${process.env.FRONTEND_URL}/y2c/renew/${member.badgeNumber}`,
      benefits: [
        'Accès aux événements exclusifs',
        'Formations à prix réduit',
        'Networking communautaire',
        'Certificats et badges',
      ],
    };

    try {
      await emailService.sendEmail(
        member.email,
        `Votre adhésion expire dans ${daysUntil} jour(s)`,
        'membershipExpiryWarning',
        emailData
      );

      logger.info(`Warning sent to ${member.email}`);
    } catch (error) {
      logger.error(`Email failed for ${member.email}`, error);
    }
  }

  /**
   * Expired memberships
   */
  async processExpiredMemberships() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiredMembers = await Y2CMember.find({
      membershipFeePaid: true,
      expiresAt: { $lt: today },
      status: 'actif',
    });

    for (const member of expiredMembers) {
      const daysExpired = Math.floor(
        (today - member.expiresAt) / (1000 * 60 * 60 * 24)
      );

      if (daysExpired > this.gracePeriodDays) {
        await this.deactivateMembership(member);
      } else {
        await this.sendGracePeriodNotification(member, daysExpired);
      }
    }

    logger.info(`Processed ${expiredMembers.length} expired members`);
  }

  /**
   * Grace period email
   */
  async sendGracePeriodNotification(member, daysExpired) {
    const remainingGraceDays = this.gracePeriodDays - daysExpired;

    const emailData = {
      name: member.name,
      email: member.email,
      badgeNumber: member.badgeNumber,
      expiryDate: member.expiresAt.toLocaleDateString('fr-FR'),
      daysExpired,
      remainingGraceDays,
      renewalLink: `${process.env.FRONTEND_URL}/y2c/renew/${member.badgeNumber}`,
    };

    try {
      await emailService.sendEmail(
        member.email,
        `Période de grâce active`,
        'membershipExpiredGrace',
        emailData
      );
    } catch (error) {
      logger.error('Grace email failed:', error);
    }
  }

  /**
   * Deactivation
   */
  async deactivateMembership(member) {
    await Y2CMember.findByIdAndUpdate(member._id, {
      $set: {
        status: 'inactif',
        membershipFeePaid: false,
      },
    });

    try {
      await emailService.sendEmail(
        member.email,
        `Adhésion désactivée`,
        'membershipDeactivated',
        {
          name: member.name,
          badgeNumber: member.badgeNumber,
          reactivationLink: `${process.env.FRONTEND_URL}/y2c/rejoin`,
        }
      );

      logger.info(`Deactivated ${member.email}`);
    } catch (error) {
      logger.error(`Deactivation email failed`, error);
    }
  }

  /**
   * Stats
   */
  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    const [active, expiring, expired, total] = await Promise.all([
      Y2CMember.countDocuments({ status: 'actif', membershipFeePaid: true }),

      Y2CMember.countDocuments({
        membershipFeePaid: true,
        expiresAt: { $gte: today, $lte: nextMonth },
        status: 'actif',
      }),

      Y2CMember.countDocuments({
        membershipFeePaid: true,
        expiresAt: { $lt: today },
        status: 'actif',
      }),

      Y2CMember.countDocuments(),
    ]);

    return {
      total,
      active,
      expiringSoon: expiring,
      expired,
      renewalRate: total ? (active / total) * 100 : 0,
    };
  }
}

const membershipExpiryJob = new MembershipExpiryJob();

export default membershipExpiryJob;