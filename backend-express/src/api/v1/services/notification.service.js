// src/api/v1/services/notification.service.js
import logger from '../utils/logger.js';

/**
 * Service de notifications - pont entre la logique métier et Socket.io
 * Ce service est utilisé par les autres services pour envoyer des notifications
 */
class NotificationService {
  constructor() {
    this._io = null;
  }

  /**
   * Initialise le service avec l'instance Socket.io
   * Appelé depuis server.js après initializeSocket()
   */
  init(io) {
    this._io = io;
    logger.info('✅ Service de notification initialisé');
  }

  /**
   * Obtient le namespace admin
   */
  get adminNS() {
    return this._io?.of('/admin');
  }

  /**
   * Obtient le namespace public
   */
  get publicNS() {
    return this._io?.of('/public');
  }

  // ─── Notifications Métier ────────────────────────────────────────────────

  /**
   * Notification nouvelle inscription à une formation
   */
  notifyNewRegistration(registration, formation) {
    if (!this.adminNS) return;

    const notification = {
      type: 'new_registration',
      title: '📋 Nouvelle inscription',
      message: `${registration.userName} s'est inscrit à "${formation.title}"`,
      data: {
        registrationId: registration._id,
        registrationNumber: registration.registrationNumber,
        formationId: formation._id,
        userName: registration.userName,
        userEmail: registration.userEmail,
      },
      priority: 'medium',
    };

    this.adminNS.to('admins').emit('notification:new', {
      ...notification,
      id: this._generateId(),
      read: false,
      createdAt: new Date().toISOString(),
    });

    logger.debug('Notification: nouvelle inscription', { registrationId: registration._id });
  }

  /**
   * Notification nouveau membre Y2C
   */
  notifyNewY2CMember(member) {
    if (!this.adminNS) return;

    const notification = {
      type: 'new_y2c_member',
      title: '🎉 Nouveau membre Y2C',
      message: `${member.name} a demandé à rejoindre la communauté Y2C`,
      data: {
        memberId: member._id,
        memberName: member.name,
        memberEmail: member.email,
      },
      priority: 'medium',
    };

    this.adminNS.to('admins').emit('notification:new', {
      ...notification,
      id: this._generateId(),
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  /**
   * Notification nouveau message de contact
   */
  notifyNewContact(message) {
    if (!this.adminNS) return;

    const notification = {
      type: 'new_contact',
      title: '✉️ Nouveau message de contact',
      message: `${message.name} vous a envoyé un message: "${message.subject}"`,
      data: {
        messageId: message._id,
        senderName: message.name,
        senderEmail: message.email,
        subject: message.subject,
        priority: message.priority,
      },
      priority: message.priority === 'high' ? 'high' : 'low',
    };

    this.adminNS.to('admins').emit('notification:new', {
      ...notification,
      id: this._generateId(),
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  /**
   * Notification paiement reçu
   */
  notifyPaymentReceived(payment) {
    if (!this.adminNS) return;

    this.adminNS.to('admins').emit('notification:new', {
      id: this._generateId(),
      type: 'payment_received',
      title: '💰 Paiement reçu',
      message: `Paiement de ${payment.amount} ${payment.currency} reçu de ${payment.userName}`,
      data: payment,
      priority: 'high',
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  /**
   * Notification alerte système
   */
  notifySystemAlert(alert) {
    if (!this.adminNS) return;

    this.adminNS.to('admins').emit('notification:system_alert', {
      id: this._generateId(),
      type: 'system_alert',
      title: `⚠️ Alerte système`,
      message: alert.message,
      level: alert.level || 'warning', // 'info', 'warning', 'error', 'critical'
      data: alert.data,
      createdAt: new Date().toISOString(),
    });
  }

  /**
   * Diffuser une mise à jour des statistiques du dashboard
   */
  broadcastDashboardStats(stats) {
    if (!this.adminNS) return;
    this.adminNS.to('admins').emit('dashboard:stats_updated', stats);
  }

  /**
   * Notifier qu'un contenu a été publié (pour le namespace public)
   */
  notifyContentPublished(content) {
    if (!this.publicNS) return;

    this.publicNS.to('general').emit('content:published', {
      type: content.type, // 'article', 'event', 'formation'
      id: content._id,
      title: content.title,
      slug: content.slug,
      publishedAt: new Date().toISOString(),
    });
  }

  /**
   * Émettre un événement personnalisé dans une room
   */
  emitToRoom(namespace, room, event, data) {
    const ns = namespace === 'admin' ? this.adminNS : this.publicNS;
    if (!ns) return;
    ns.to(room).emit(event, data);
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  _generateId() {
    return `notif_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }
}

export default new NotificationService();