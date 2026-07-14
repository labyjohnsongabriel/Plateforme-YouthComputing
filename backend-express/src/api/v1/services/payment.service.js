// src/api/v1/services/payment.service.js
import crypto from 'crypto';
import axios from 'axios';
import config from '../../../config/index.js';
import Stripe from 'stripe';

class PaymentService {
  constructor() {
    this.stripe = null;
    this.paypal = null;
    this.mobileMoney = null;
    this.init();
  }

  init() {
    if (config.stripe?.secretKey) {
      this.stripe = new Stripe(config.stripe.secretKey);
    }
  }

  async createStripePaymentIntent(amount, currency = 'usd', metadata = {}) {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }
    
    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata,
    });
    
    return {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    };
  }

  async confirmStripePayment(paymentIntentId) {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }
    
    const paymentIntent = await this.stripe.paymentIntents.retrieve(paymentIntentId);
    
    return {
      status: paymentIntent.status,
      amount: paymentIntent.amount / 100,
      currency: paymentIntent.currency,
    };
  }

  async createMobileMoneyPayment(phoneNumber, amount, reference) {
    // Example for Mobile Money integration (Orange Money, Airtel Money, etc.)
    const payload = {
      phoneNumber,
      amount,
      reference,
      description: `Youth Computing Payment - ${reference}`,
      timestamp: new Date().toISOString(),
    };
    
    // Generate signature
    const signature = crypto
      .createHmac('sha256', config.mobileMoney?.secretKey || 'secret')
      .update(JSON.stringify(payload))
      .digest('hex');
    
    try {
      const response = await axios.post(
        `${config.mobileMoney?.apiUrl || 'https://api.mobilemoney.mg'}/payment`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'X-Signature': signature,
            'X-API-Key': config.mobileMoney?.apiKey,
          },
        }
      );
      
      return {
        success: true,
        transactionId: response.data.transactionId,
        status: response.data.status,
        paymentUrl: response.data.paymentUrl,
      };
    } catch (error) {
      console.error('Mobile Money payment failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Payment failed',
      };
    }
  }

  async verifyMobileMoneyPayment(transactionId) {
    try {
      const response = await axios.get(
        `${config.mobileMoney?.apiUrl || 'https://api.mobilemoney.mg'}/payment/${transactionId}`,
        {
          headers: {
            'X-API-Key': config.mobileMoney?.apiKey,
          },
        }
      );
      
      return {
        status: response.data.status,
        amount: response.data.amount,
        paidAt: response.data.paidAt,
      };
    } catch (error) {
      console.error('Payment verification failed:', error);
      return null;
    }
  }

  generatePaymentReference(prefix = 'YC') {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${timestamp}-${random}`;
  }

  calculateRegistrationFee(isMember = false, hasDiscount = false) {
    const baseFee = 25000; // 25,000 Ar
    let fee = baseFee;
    
    if (isMember) {
      fee = fee * 0.8; // 20% discount for members
    }
    
    if (hasDiscount) {
      fee = fee * 0.9; // Additional 10% discount
    }
    
    return Math.round(fee);
  }

  calculateFormationPrice(formation, isMember = false) {
    let price = formation.price.amount;
    
    if (isMember && price > 0) {
      price = price * 0.85; // 15% discount for members
    }
    
    return Math.round(price);
  }

  async processWebhook(signature, payload, provider) {
    switch (provider) {
      case 'stripe':
        return this.handleStripeWebhook(signature, payload);
      case 'mobile_money':
        return this.handleMobileMoneyWebhook(payload);
      default:
        throw new Error('Unknown payment provider');
    }
  }

  async handleStripeWebhook(signature, payload) {
    if (!this.stripe) {
      throw new Error('Stripe not configured');
    }
    
    const webhookSecret = config.stripe?.webhookSecret;
    let event;
    
    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch (err) {
      throw new Error(`Webhook signature verification failed: ${err.message}`);
    }
    
    switch (event.type) {
      case 'payment_intent.succeeded':
        return {
          type: 'payment_success',
          paymentIntentId: event.data.object.id,
          amount: event.data.object.amount / 100,
          metadata: event.data.object.metadata,
        };
      case 'payment_intent.payment_failed':
        return {
          type: 'payment_failed',
          paymentIntentId: event.data.object.id,
          error: event.data.object.last_payment_error?.message,
        };
      default:
        return { type: 'unknown' };
    }
  }

  async handleMobileMoneyWebhook(payload) {
    const { transactionId, status, amount, reference } = payload;
    
    if (status === 'SUCCESS') {
      return {
        type: 'payment_success',
        transactionId,
        amount,
        reference,
      };
    }
    
    return {
      type: 'payment_failed',
      transactionId,
      reference,
    };
  }
}

export default new PaymentService();