// src/config/email.js
import sgMail from '@sendgrid/mail';
import nodemailer from 'nodemailer';
import config from './index.js';
import logger from '../api/v1/utils/logger.js';

/**
 * Email Service Configuration for Youth Computing Backend
 * Supports SendGrid (primary) and SMTP (fallback)
 */
class EmailService {
  constructor() {
    this.sendgridEnabled = false;
    this.smtpEnabled = false;
    this.transporter = null;
    this.defaultFrom = config.email.from;
    this.defaultFromName = config.email.fromName;
    
    this.initialize();
  }

  /**
   * Initialize email service based on configuration
   */
  initialize() {
    // Initialize SendGrid if API key is provided
    if (config.email.sendgridKey) {
      try {
        sgMail.setApiKey(config.email.sendgridKey);
        this.sendgridEnabled = true;
        logger.info('✅ SendGrid email service initialized');
      } catch (error) {
        logger.error('SendGrid initialization failed:', error.message);
        this.sendgridEnabled = false;
      }
    }

    // Initialize SMTP as fallback
    if (config.email.smtp?.host && config.email.smtp?.user && config.email.smtp?.pass) {
      try {
        this.transporter = nodemailer.createTransport({
          host: config.email.smtp.host,
          port: config.email.smtp.port,
          secure: config.email.smtp.port === 465, // true for 465, false for other ports
          auth: {
            user: config.email.smtp.user,
            pass: config.email.smtp.pass,
          },
          tls: {
            rejectUnauthorized: false, // For development only
          },
        });
        
        this.smtpEnabled = true;
        logger.info('✅ SMTP email service initialized');
      } catch (error) {
        logger.error('SMTP initialization failed:', error.message);
        this.smtpEnabled = false;
      }
    }

    if (!this.sendgridEnabled && !this.smtpEnabled) {
      logger.warn('⚠️ No email service configured. Email features will be disabled.');
    }
  }

  /**
   * Send email using available service (SendGrid priority, then SMTP)
   */
  async sendEmail(to, subject, templateName = null, templateData = {}) {
    if (!this.sendgridEnabled && !this.smtpEnabled) {
      logger.error('No email service available');
      throw new Error('Email service not configured');
    }

    const from = {
      email: this.defaultFrom,
      name: this.defaultFromName,
    };

    let html = '';
    let text = '';

    // Generate email content from template if provided
    if (templateName) {
      const content = this.generateTemplateContent(templateName, templateData);
      html = content.html;
      text = content.text;
    } else {
      // Use provided templateData as content
      html = templateData.html || templateData.body || '';
      text = templateData.text || templateData.body || '';
    }

    // Try SendGrid first
    if (this.sendgridEnabled) {
      try {
        const msg = {
          to,
          from: from.email,
          fromName: from.name,
          subject,
          html,
          text,
          trackingSettings: {
            clickTracking: { enable: true },
            openTracking: { enable: true },
          },
        };

        await sgMail.send(msg);
        logger.info(`Email sent via SendGrid to ${to}: ${subject}`);
        return { success: true, provider: 'sendgrid', to, subject };
      } catch (error) {
        logger.error(`SendGrid failed for ${to}:`, error.message);
        
        // Fallback to SMTP if SendGrid fails
        if (this.smtpEnabled) {
          logger.info(`Falling back to SMTP for ${to}`);
          return this.sendViaSMTP(to, subject, html, text, from);
        }
        
        throw error;
      }
    }

    // Use SMTP only
    if (this.smtpEnabled) {
      return this.sendViaSMTP(to, subject, html, text, from);
    }

    throw new Error('No email service available');
  }

  /**
   * Send email via SMTP
   */
  async sendViaSMTP(to, subject, html, text, from) {
    try {
      const mailOptions = {
        from: `"${from.name}" <${from.email}>`,
        to,
        subject,
        html,
        text,
      };

      const info = await this.transporter.sendMail(mailOptions);
      logger.info(`Email sent via SMTP to ${to}: ${subject}`);
      return { success: true, provider: 'smtp', to, subject, messageId: info.messageId };
    } catch (error) {
      logger.error(`SMTP failed for ${to}:`, error.message);
      throw error;
    }
  }

  /**
   * Generate email content from template
   */
  generateTemplateContent(templateName, data) {
    const templates = {
      // Welcome email for new users
      welcome: {
        subject: 'Bienvenue sur Youth Computing !',
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
              .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
              .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin-top: 20px; }
              .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #999; }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="header">
                <h1>Bienvenue ${d.firstName || d.name || 'chez Youth Computing'} !</h1>
              </div>
              <div class="content">
                <p>Bonjour ${d.firstName || d.name || ''},</p>
                <p>Nous sommes ravis de vous accueillir dans la communauté Youth Computing !</p>
                <p>Découvrez nos formations, articles et événements pour vous accompagner dans votre parcours numérique.</p>
                <a href="${d.verifyLink || `${process.env.FRONTEND_URL}/dashboard`}" class="button">Commencer l'aventure</a>
              </div>
              <div class="footer">
                <p>© ${new Date().getFullYear()} Youth Computing. Tous droits réservés.</p>
              </div>
            </div>
          </body>
          </html>
        `,
        text: (d) => `
Bienvenue ${d.firstName || d.name || 'chez Youth Computing'} !

Bonjour ${d.firstName || d.name || ''},

Nous sommes ravis de vous accueillir dans la communauté Youth Computing !

Découvrez nos formations, articles et événements pour vous accompagner dans votre parcours numérique.

Visitez notre site : ${process.env.FRONTEND_URL}/dashboard

© ${new Date().getFullYear()} Youth Computing.
        `,
      },

      // Email verification
      verifyEmail: {
        subject: 'Vérifiez votre adresse email',
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .button { display: inline-block; padding: 12px 24px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h2>Vérification d'email</h2>
              <p>Bonjour ${d.name || ''},</p>
              <p>Cliquez sur le lien ci-dessous pour vérifier votre adresse email :</p>
              <a href="${d.verifyLink}" class="button">Vérifier mon email</a>
              <p>Ce lien expirera dans 24 heures.</p>
            </div>
          </body>
          </html>
        `,
        text: (d) => `
Vérification d'email

Bonjour ${d.name || ''},

Cliquez sur le lien ci-dessous pour vérifier votre adresse email :
${d.verifyLink}

Ce lien expirera dans 24 heures.
        `,
      },

      // Password reset
      resetPassword: {
        subject: 'Réinitialisation de votre mot de passe',
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .button { display: inline-block; padding: 12px 24px; background: #ff9800; color: white; text-decoration: none; border-radius: 5px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h2>Réinitialisation du mot de passe</h2>
              <p>Bonjour ${d.name || ''},</p>
              <p>Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le lien ci-dessous :</p>
              <a href="${d.resetLink}" class="button">Réinitialiser mon mot de passe</a>
              <p>Ce lien expirera dans 1 heure.</p>
              <p>Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.</p>
            </div>
          </body>
          </html>
        `,
        text: (d) => `
Réinitialisation du mot de passe

Bonjour ${d.name || ''},

Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le lien ci-dessous :
${d.resetLink}

Ce lien expirera dans 1 heure.

Si vous n'êtes pas à l'origine de cette demande, ignorez cet email.
        `,
      },

      // Weekly newsletter
      weeklyNewsletter: {
        subject: `Newsletter - Semaine ${new Date().getWeekNumber ? new Date().getWeekNumber() : ''}`,
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; line-height: 1.6; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .article { margin-bottom: 20px; padding: 15px; background: #f5f5f5; border-radius: 5px; }
              .title { color: #333; margin-bottom: 10px; }
            </style>
          </head>
          <body>
            <div class="container">
              <h2>Newsletter Youth Computing</h2>
              <p>Bonjour ${d.name || ''},</p>
              
              <h3>📚 Nouveaux articles</h3>
              ${d.newArticles?.map(a => `
                <div class="article">
                  <h4 class="title">${a.title}</h4>
                  <p>${a.excerpt || ''}</p>
                  <a href="${process.env.FRONTEND_URL}/articles/${a.slug}">Lire la suite →</a>
                </div>
              `).join('') || '<p>Aucun nouvel article cette semaine</p>'}

              <h3>📖 Nouvelles formations</h3>
              ${d.newFormations?.map(f => `
                <div class="article">
                  <h4 class="title">${f.title}</h4>
                  <p>${f.shortDescription || ''}</p>
                  <a href="${process.env.FRONTEND_URL}/formations/${f.slug}">Découvrir →</a>
                </div>
              `).join('') || '<p>Aucune nouvelle formation</p>'}

              <h3>🗓️ Événements à venir</h3>
              ${d.upcomingEvents?.map(e => `
                <div class="article">
                  <h4 class="title">${e.title}</h4>
                  <p>📅 ${new Date(e.startDatetime).toLocaleDateString('fr-FR')}</p>
                  <a href="${process.env.FRONTEND_URL}/events/${e.slug}">S'inscrire →</a>
                </div>
              `).join('') || '<p>Aucun événement à venir</p>'}

              <hr />
              <p style="font-size: 12px; color: #999;">
                <a href="${d.unsubscribeLink}">Se désabonner</a> de cette newsletter
              </p>
            </div>
          </body>
          </html>
        `,
        text: (d) => `
Newsletter Youth Computing - Semaine ${d.weekNumber || ''}

Bonjour ${d.name || ''},

NOUVEAUX ARTICLES
${d.newArticles?.map(a => `- ${a.title}: ${process.env.FRONTEND_URL}/articles/${a.slug}`).join('\n') || 'Aucun nouvel article cette semaine'}

NOUVELLES FORMATIONS
${d.newFormations?.map(f => `- ${f.title}: ${process.env.FRONTEND_URL}/formations/${f.slug}`).join('\n') || 'Aucune nouvelle formation'}

ÉVÉNEMENTS À VENIR
${d.upcomingEvents?.map(e => `- ${e.title} (${new Date(e.startDatetime).toLocaleDateString('fr-FR')}): ${process.env.FRONTEND_URL}/events/${e.slug}`).join('\n') || 'Aucun événement à venir'}

Se désabonner: ${d.unsubscribeLink}
        `,
      },

      // Monthly newsletter
      monthlyNewsletter: {
        subject: `Newsletter - ${new Date().toLocaleString('fr-FR', { month: 'long', year: 'numeric' })}`,
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; }
              .container { max-width: 600px; margin: 0 auto; padding: 20px; }
              .stats { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px; margin: 20px 0; text-align: center; }
              .stat-number { font-size: 32px; font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="container">
              <h2>Newsletter Mensuelle - ${d.month} ${d.year}</h2>
              <p>Bonjour ${d.name || ''},</p>
              
              <div class="stats">
                <h3>📊 Statistiques du mois</h3>
                <p><span class="stat-number">${d.newMembers || 0}</span> nouveaux membres</p>
                <p><span class="stat-number">${d.stats?.totalUsers || 0}</span> membres au total</p>
              </div>

              <h3>⭐ Articles les plus lus</h3>
              ${d.topArticles?.map(a => `
                <div style="margin-bottom: 15px;">
                  <h4>${a.title}</h4>
                  <p>👁️ ${a.stats?.views || 0} vues</p>
                  <a href="${process.env.FRONTEND_URL}/articles/${a.slug}">Lire →</a>
                </div>
              `).join('') || '<p>Aucun article ce mois</p>'}

              <h3>🎓 Formations populaires</h3>
              ${d.popularFormations?.map(f => `
                <div>
                  <h4>${f.title}</h4>
                  <p>📊 ${f.stats?.totalRegistrations || 0} inscriptions</p>
                </div>
              `).join('') || '<p>Aucune formation</p>'}

              <hr />
              <p style="font-size: 12px; color: #999;">
                <a href="${d.unsubscribeLink}">Se désabonner</a>
              </p>
            </div>
          </body>
          </html>
        `,
        text: (d) => `
Newsletter Mensuelle - ${d.month} ${d.year}

Bonjour ${d.name || ''},

STATISTIQUES DU MOIS
- ${d.newMembers || 0} nouveaux membres
- ${d.stats?.totalUsers || 0} membres au total

ARTICLES LES PLUS LUS
${d.topArticles?.map(a => `- ${a.title}: ${a.stats?.views || 0} vues - ${process.env.FRONTEND_URL}/articles/${a.slug}`).join('\n') || 'Aucun article'}

Se désabonner: ${d.unsubscribeLink}
        `,
      },

      // Contact form confirmation
      contactConfirmation: {
        subject: 'Nous avons bien reçu votre message',
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
          </head>
          <body>
            <h2>Merci de nous avoir contactés</h2>
            <p>Bonjour ${d.name || ''},</p>
            <p>Nous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.</p>
            <p>Votre message :</p>
            <blockquote>${d.message || ''}</blockquote>
            <p>Cordialement,<br>L'équipe Youth Computing</p>
          </body>
          </html>
        `,
        text: (d) => `
Merci de nous avoir contactés

Bonjour ${d.name || ''},

Nous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.

Votre message : ${d.message || ''}

Cordialement,
L'équipe Youth Computing
        `,
      },

      // Payment confirmation
      paymentConfirmation: {
        subject: 'Confirmation de votre paiement',
        html: (d) => `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
          </head>
          <body>
            <h2>✅ Paiement confirmé</h2>
            <p>Bonjour ${d.name || ''},</p>
            <p>Nous vous confirmons la réception de votre paiement de <strong>${d.amount || 0} Ar</strong>.</p>
            <p>Référence : ${d.reference || 'N/A'}</p>
            <p>Merci de votre confiance !</p>
          </body>
          </html>
        `,
        text: (d) => `
Confirmation de votre paiement

Bonjour ${d.name || ''},

Nous vous confirmons la réception de votre paiement de ${d.amount || 0} Ar.

Référence : ${d.reference || 'N/A'}

Merci de votre confiance !
        `,
      },
    };

    const template = templates[templateName];
    
    if (!template) {
      logger.warn(`Template not found: ${templateName}, using default`);
      return {
        html: `<p>${data.message || 'No content'}</p>`,
        text: data.message || 'No content',
      };
    }

    return {
      html: template.html(data),
      text: template.text(data),
    };
  }

  /**
   * Send email using template
   */
  async sendTemplate(to, templateName, data) {
    const template = this.generateTemplateContent(templateName, data);
    return this.sendEmail(to, template.subject || templateName, templateName, data);
  }

  /**
   * Send bulk emails (with rate limiting)
   */
  async sendBulk(recipients, subject, templateName, templateData = {}, delayMs = 100) {
    const results = {
      total: recipients.length,
      sent: 0,
      failed: 0,
      errors: [],
    };

    for (let i = 0; i < recipients.length; i++) {
      const recipient = recipients[i];
      const emailData = {
        ...templateData,
        name: recipient.name,
        email: recipient.email,
        ...recipient.customData,
      };

      try {
        await this.sendTemplate(recipient.email, templateName, emailData);
        results.sent++;
        
        // Add delay to avoid rate limiting
        if (delayMs > 0 && i < recipients.length - 1) {
          await this.sleep(delayMs);
        }
      } catch (error) {
        results.failed++;
        results.errors.push({
          email: recipient.email,
          error: error.message,
        });
        logger.error(`Failed to send to ${recipient.email}:`, error.message);
      }
    }

    logger.info(`Bulk email completed: ${results.sent}/${results.total} sent`);
    return results;
  }

  /**
   * Test email configuration
   */
  async testConfiguration(testEmail) {
    const results = {
      sendgrid: { configured: this.sendgridEnabled, working: false },
      smtp: { configured: this.smtpEnabled, working: false },
    };

    if (this.sendgridEnabled) {
      try {
        await sgMail.send({
          to: testEmail,
          from: this.defaultFrom,
          subject: 'Test SendGrid Configuration',
          text: 'This is a test email from Youth Computing API',
        });
        results.sendgrid.working = true;
      } catch (error) {
        results.sendgrid.error = error.message;
      }
    }

    if (this.smtpEnabled) {
      try {
        await this.transporter.verify();
        results.smtp.working = true;
      } catch (error) {
        results.smtp.error = error.message;
      }
    }

    return results;
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Add getWeekNumber helper to Date prototype if not exists
if (!Date.prototype.getWeekNumber) {
  Date.prototype.getWeekNumber = function() {
    const d = new Date(Date.UTC(this.getFullYear(), this.getMonth(), this.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  };
}

// Export singleton instance
const emailService = new EmailService();

export default emailService;