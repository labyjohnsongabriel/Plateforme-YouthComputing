import axios from 'axios';
import crypto from 'crypto';

class MvolaService {
    constructor() {
        this.apiUrl = process.env.MVOLA_API_URL || 'https://api.mvola.mg';
        this.clientId = process.env.MVOLA_CLIENT_ID;
        this.clientSecret = process.env.MVOLA_CLIENT_SECRET;
        this.partnerId = process.env.MVOLA_PARTNER_ID;
        this.accessToken = null;
        this.tokenExpiry = null;
    }

    async getAccessToken() {
        if (this.accessToken && this.tokenExpiry > Date.now()) {
            return this.accessToken;
        }

        try {
            const response = await axios.post(
                `${this.apiUrl}/oauth/token`,
                {
                    grant_type: 'client_credentials',
                    client_id: this.clientId,
                    client_secret: this.clientSecret
                },
                {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                }
            );

            this.accessToken = response.data.access_token;
            this.tokenExpiry = Date.now() + (response.data.expires_in * 1000);
            return this.accessToken;
        } catch (error) {
            console.error('MVola token error:', error.response?.data || error.message);
            throw new Error('Impossible d\'obtenir le token MVola');
        }
    }

    async initiatePayment(phoneNumber, amount, orderId, description) {
        try {
            const token = await this.getAccessToken();
            
            let cleanPhone = phoneNumber.replace(/\s/g, '');
            if (cleanPhone.startsWith('0')) {
                cleanPhone = '261' + cleanPhone.substring(1);
            }

            const paymentData = {
                version: '1.0',
                partnerId: this.partnerId,
                requestId: orderId,
                amount: amount.toString(),
                currency: 'MGA',
                payer: {
                    partyIdType: 'MSISDN',
                    partyId: cleanPhone
                },
                payeeNote: description,
                payerMessage: `Paiement formation ${orderId}`
            };

            const response = await axios.post(
                `${this.apiUrl}/payment/v1/requesttopay`,
                paymentData,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                        'X-Reference-Id': orderId
                    }
                }
            );

            return {
                success: true,
                transactionId: response.data.transactionId,
                status: response.data.status,
                paymentReference: response.data.referenceId
            };
        } catch (error) {
            console.error('MVola payment error:', error.response?.data || error.message);
            return {
                success: false,
                error: error.response?.data?.message || 'Erreur de paiement MVola'
            };
        }
    }

    async checkPaymentStatus(referenceId) {
        try {
            const token = await this.getAccessToken();
            
            const response = await axios.get(
                `${this.apiUrl}/payment/v1/requesttopay/${referenceId}`,
                {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                }
            );

            return {
                success: true,
                status: response.data.status === 'SUCCESSFUL' ? 'completed' : 'pending',
                amount: response.data.amount,
                paymentDate: response.data.paymentDate
            };
        } catch (error) {
            console.error('Check MVola payment status error:', error.response?.data || error.message);
            return {
                success: false,
                error: 'Impossible de vérifier le statut du paiement'
            };
        }
    }
}

export default new MvolaService();