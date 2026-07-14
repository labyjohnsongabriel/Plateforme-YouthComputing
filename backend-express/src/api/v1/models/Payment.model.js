import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
    registrationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Registration',
        required: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'MGA',
        enum: ['MGA', 'EUR', 'USD']
    },
    method: {
        type: String,
        required: true,
        enum: ['orange_money', 'mvola', 'mobile_money', 'bank_transfer', 'card', 'cash']
    },
    plan: {
        type: String,
        enum: ['full', 'half', 'quarter'],
        default: 'full'
    },
    status: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
        default: 'pending'
    },
    transactionId: {
        type: String,
        unique: true,
        sparse: true
    },
    paymentReference: String,
    phoneNumber: String,
    bankReference: String,
    cardLastDigits: String,
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    paymentDate: Date,
    confirmationDate: Date,
    receiptUrl: String,
    notes: String,
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    installments: [{
        amount: Number,
        dueDate: Date,
        paidDate: Date,
        status: {
            type: String,
            enum: ['pending', 'paid', 'overdue', 'cancelled'],
            default: 'pending'
        },
        transactionId: String
    }]
}, {
    timestamps: true
});

// Index pour les recherches
paymentSchema.index({ registrationId: 1, status: 1 });
paymentSchema.index({ transactionId: 1 });
paymentSchema.index({ createdAt: -1 });

// Méthode statique pour obtenir les statistiques
paymentSchema.statics.getStats = async function() {
    return await this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 },
                totalAmount: { $sum: '$amount' }
            }
        }
    ]);
};

// Méthode statique pour les revenus mensuels
paymentSchema.statics.getMonthlyRevenue = async function(year, month) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    return await this.aggregate([
        {
            $match: {
                status: 'completed',
                paymentDate: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: { $dayOfMonth: '$paymentDate' },
                total: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);
};

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;