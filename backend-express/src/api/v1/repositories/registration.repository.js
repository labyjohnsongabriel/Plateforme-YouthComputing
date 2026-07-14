// src/api/v1/repositories/registration.repository.js
import { Registration, FormationSession } from '../models/index.js';

class RegistrationRepository {
  async findAll(filters = {}, options = {}) {
    const query = {};
    
    if (filters.session) query.session = filters.session;
    if (filters.status) query.status = filters.status;
    if (filters.paymentStatus) query.paymentStatus = filters.paymentStatus;
    if (filters.userEmail) query.userEmail = { $regex: filters.userEmail, $options: 'i' };
    if (filters.startDate) query.createdAt = { $gte: new Date(filters.startDate) };
    if (filters.endDate) {
      query.createdAt = { ...query.createdAt, $lte: new Date(filters.endDate) };
    }
    
    const skip = (options.page - 1) * options.limit;
    const [data, total] = await Promise.all([
      Registration.find(query)
        .populate('session', 'startDate endDate location formation')
        .populate('formation', 'title slug')
        .sort(options.sort || { createdAt: -1 })
        .skip(skip)
        .limit(options.limit)
        .lean(),
      Registration.countDocuments(query),
    ]);
    
    return { data, total };
  }

  async findById(id, populate = true) {
    let query = Registration.findById(id);
    if (populate) {
      query = query
        .populate('session', 'startDate endDate location formation maxParticipants currentParticipants')
        .populate('formation', 'title slug price');
    }
    return query.lean();
  }

  async findByRegistrationNumber(registrationNumber) {
    return Registration.findOne({ registrationNumber }).lean();
  }

  async findByEmail(email, options = {}) {
    const query = { userEmail: email.toLowerCase() };
    const registrations = await Registration.find(query)
      .populate('session', 'startDate endDate')
      .populate('formation', 'title')
      .sort({ createdAt: -1 })
      .limit(options.limit || 50)
      .lean();
    
    return registrations;
  }

  async create(registrationData) {
    const registration = new Registration(registrationData);
    await registration.save();
    return registration.toObject();
  }

  async update(id, updateData) {
    const registration = await Registration.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).populate('session', 'formation');
    return registration;
  }

  async delete(id) {
    const result = await Registration.findByIdAndDelete(id);
    return result;
  }

  async confirmRegistration(id) {
    const registration = await Registration.findByIdAndUpdate(
      id,
      {
        $set: {
          status: 'confirme',
          confirmationSentAt: new Date(),
        },
      },
      { new: true }
    );
    
    // Update session current participants
    if (registration && registration.session) {
      await FormationSession.findByIdAndUpdate(
        registration.session,
        { $inc: { currentParticipants: 1 } }
      );
    }
    
    return registration;
  }

  async cancelRegistration(id) {
    const registration = await Registration.findByIdAndUpdate(
      id,
      { $set: { status: 'annule' } },
      { new: true }
    );
    
    // Update session current participants
    if (registration && registration.session && registration.status === 'confirme') {
      await FormationSession.findByIdAndUpdate(
        registration.session,
        { $inc: { currentParticipants: -1 } }
      );
    }
    
    return registration;
  }

  async markAttended(id) {
    return Registration.findByIdAndUpdate(
      id,
      {
        $set: {
          status: 'complete',
          attendedAt: new Date(),
        },
      },
      { new: true }
    );
  }

  async updatePaymentStatus(id, status, paymentDetails = {}) {
    return Registration.findByIdAndUpdate(
      id,
      {
        $set: {
          paymentStatus: status,
          paymentDetails: {
            ...paymentDetails,
            paidAt: status === 'paye' ? new Date() : null,
          },
        },
      },
      { new: true }
    );
  }

  async getStats() {
    const [
      total,
      confirmed,
      pending,
      cancelled,
      completed,
      byFormation,
      byMonth,
    ] = await Promise.all([
      Registration.countDocuments(),
      Registration.countDocuments({ status: 'confirme' }),
      Registration.countDocuments({ status: 'en_attente' }),
      Registration.countDocuments({ status: 'annule' }),
      Registration.countDocuments({ status: 'complete' }),
      Registration.aggregate([
        {
          $lookup: {
            from: 'formationsessions',
            localField: 'session',
            foreignField: '_id',
            as: 'sessionInfo',
          },
        },
        { $unwind: '$sessionInfo' },
        {
          $lookup: {
            from: 'formations',
            localField: 'sessionInfo.formation',
            foreignField: '_id',
            as: 'formationInfo',
          },
        },
        { $unwind: '$formationInfo' },
        {
          $group: {
            _id: '$formationInfo._id',
            title: { $first: '$formationInfo.title' },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Registration.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': -1, '_id.month': -1 } },
        { $limit: 12 },
      ]),
    ]);
    
    return {
      total,
      confirmed,
      pending,
      cancelled,
      completed,
      byFormation,
      byMonth,
    };
  }

  async getBySession(sessionId, options = {}) {
    const query = { session: sessionId };
    const registrations = await Registration.find(query)
      .sort({ createdAt: -1 })
      .limit(options.limit || 100)
      .lean();
    
    return registrations;
  }

  async sendReminder(id) {
    return Registration.findByIdAndUpdate(
      id,
      { $set: { reminderSentAt: new Date() } },
      { new: true }
    );
  }

  async exportData(filters = {}) {
    const query = {};
    
    if (filters.startDate) query.createdAt = { $gte: new Date(filters.startDate) };
    if (filters.endDate) {
      query.createdAt = { ...query.createdAt, $lte: new Date(filters.endDate) };
    }
    if (filters.status) query.status = filters.status;
    
    const registrations = await Registration.find(query)
      .populate({
        path: 'session',
        populate: { path: 'formation', select: 'title slug' },
      })
      .lean();
    
    return registrations;
  }
}

export default new RegistrationRepository();