import axios from 'axios';
import crypto from 'crypto';

class OrangeMoneyService {
    constructor() {
        this.apiUrl = process.env.ORANGE_API_URL || 'https://api.orange.com';
        this.clientId = process.env.ORANGE_CLIENT_ID;
        this.clientSecret = process.env.ORANGE_CLIENT_SECRET;
        this.merchantKey = process.env.ORANGE_MERCHANT_KEY;
        this.accessToken = null;
        this.tokenExpiry = null;
    }

    async getAccessToken() {
        if (this.accessToken && this.tokenExpiry > Date.now()) {
            return this.accessToken;
        }

        try {
            const auth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
            const response = await axios.post(
                `${this.apiUrl}/oauth/v2/token`,
                new URLSearchParams({ grant_type: 'client_credentials' }),
                {
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            this.accessToken = response.data.access_token;
            this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
            return this.accessToken;
        } catch (error) {
            console.error('Orange Money token error:', error.response?.data || error.message);
            throw new Error('Impossible d\'obtenir le token Orange Money');
        }
    }

    async initiatePayment(phoneNumber, amount, orderId, description) {
        try {
            const token = await this.getAccessToken();
            
            // Nettoyer le numéro de téléphone
            let cleanPhone = phoneNumber.replace(/\s/g, '');
            if (!cleanPhone.startsWith('+')) {
                if (cleanPhone.startsWith('0')) {
                    cleanPhone = '261' + cleanPhone.substring(1);
                }
            } else {
                cleanPhone = cleanPhone.substring(1);
            }

            const paymentData = {
                merchant_key: this.merchantKey,
                currency: 'MGA',
                order_id: orderId,
                amount: amount.toString(),
                phone_number: cleanPhone,
                description: description,
                return_url: `${process.env.FRONTEND_URL}/payment/confirm`,
                cancel_url: `${process.env.FRONTEND_URL}/payment/cancel`,
                notif_url: `${process.env.APP_URL}/api/v1/payments/orange-webhook`
            };

            const response = await axios.post(
                `${this.apiUrl}/orange-money/webpayment/v1/webpayment`,
                paymentData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return {
                success: true,
                paymentUrl: response.data.payment_url,
                transactionId: response.data.transaction_id,
                status: response.data.status
            };
        } catch (error) {
            console.error('Orange Money payment error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.description || 'Erreur de paiement Orange Money'
            };
        }
    }

    async checkPaymentStatus(transactionId) {
        try {
            const token = await this.getAccessToken();
            
            const response = await axios.get(
                `${this.apiUrl}/orange-money/webpayment/v1/transaction/${transactionId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            return {
                success: true,
                status: response.data.status,
                amount: response.data.amount,
                paymentDate: response.data.payment_date
            };
        } catch (error) {
            console.error('Check payment status error:', error.response?.data || error.message);
            return {
                success: false,
                error: 'Impossible de vérifier le statut du paiement'
            };
        }
    }

    async processWebhook(payload) {
        const { transaction_id, status, amount, phone_number } = payload;
        
        return {
            transactionId: transaction_id,
            status: status === 'SUCCESS' ? 'completed' : 'failed',
            amount: amount,
            phoneNumber: phone_number,
            paymentDate: new Date()
        };
    }
}

export default new OrangeMoneyService();