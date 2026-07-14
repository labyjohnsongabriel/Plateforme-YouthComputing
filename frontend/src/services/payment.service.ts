import api from './http/api';

export interface InitiatePaymentData {
    registrationId: string;
    method: string;
    plan: string;
    amount: number;
    phoneNumber?: string;
}

export interface PaymentStatus {
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'refunded';
    amount: number;
    method: string;
    createdAt: string;
    confirmationDate?: string;
}

export interface PaymentResponse {
    paymentId: string;
    transactionId: string;
    paymentUrl?: string;
    status: string;
    bankDetails?: {
        accountName: string;
        accountNumber: string;
        bankName: string;
        iban: string;
        bic: string;
    };
    instructions?: string;
}

class PaymentService {
    private API_BASE = '/payments';

    async initiatePayment(data: InitiatePaymentData): Promise<PaymentResponse> {
        const response = await api.post(`${this.API_BASE}/initiate`, data);
        return response.data.data;
    }

    async checkPaymentStatus(paymentId: string): Promise<PaymentStatus> {
        const response = await api.get(`${this.API_BASE}/status/${paymentId}`);
        return response.data.data;
    }

    async getUserPayments(): Promise<any[]> {
        const response = await api.get(`${this.API_BASE}/my-payments`);
        return response.data.data;
    }

    async getPaymentStats(): Promise<any> {
        const response = await api.get(`${this.API_BASE}/stats`);
        return response.data.data;
    }

    async refundPayment(paymentId: string, reason: string): Promise<any> {
        const response = await api.post(`${this.API_BASE}/${paymentId}/refund`, { reason });
        return response.data.data;
    }
}

export const paymentService = new PaymentService();
export default paymentService;