// src/api/v1/controllers/y2c.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { Y2CMember, Event } from '../models/index.js';
import paginate from '../utils/paginate.js';
import emailService from '../services/email.service.js';

export const registerMember = asyncHandler(async (req, res) => {
  // Check if email already exists
  const existingMember = await Y2CMember.findOne({ email: req.body.email });
  if (existingMember) {
    throw ApiError.conflict('This email is already registered');
  }
  
  const member = new Y2CMember({
    ...req.body,
    status: 'en_attente',
  });
  
  await member.save();
  
  // Send confirmation email
  await emailService.sendMembershipBadge(member.email, {
    name: member.name,
    badgeNumber: member.badgeNumber,
  });
  
  ApiResponse.created(res, member, 'Membership registration submitted successfully');
});

export const getMembers = asyncHandler(async (req, res) => {
  const query = {};
  
  if (req.query.status) query.status = req.query.status;
  if (req.query.membershipFeePaid) query.membershipFeePaid = req.query.membershipFeePaid === 'true';
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
      { studentId: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  
  const result = await paginate(Y2CMember, query, {
    page: req.query.page,
    limit: req.query.limit,
    sort: { joinedAt: -1 },
  });
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

export const getMemberById = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  ApiResponse.success(res, member);
});

export const updateMember = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  Object.assign(member, req.body);
  await member.save();
  
  ApiResponse.success(res, member, 'Member updated successfully');
});

export const deleteMember = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  await member.deleteOne();
  
  ApiResponse.success(res, null, 'Member deleted successfully');
});

export const validateMember = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  member.status = 'actif';
  member.validatedBy = req.userId;
  member.validatedAt = new Date();
  member.generateBadgeNumber();
  
  await member.save();
  
  // Send badge email
  await emailService.sendMembershipBadge(member.email, {
    name: member.name,
    badgeNumber: member.badgeNumber,
  });
  
  ApiResponse.success(res, member, 'Member validated successfully');
});

export const recordPayment = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  member.membershipFeePaid = true;
  member.membershipFeeDate = new Date();
  member.expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000); // 1 year
  
  await member.save();
  
  ApiResponse.success(res, member, 'Payment recorded successfully');
});

export const getMemberStats = asyncHandler(async (req, res) => {
  const totalMembers = await Y2CMember.countDocuments();
  const activeMembers = await Y2CMember.countDocuments({ status: 'actif', membershipFeePaid: true });
  const pendingMembers = await Y2CMember.countDocuments({ status: 'en_attente' });
  const totalCollected = await Y2CMember.aggregate([
    { $match: { membershipFeePaid: true } },
    { $group: { _id: null, total: { $sum: '$membershipFeeAmount' } } },
  ]);
  
  const stats = {
    totalMembers,
    activeMembers,
    pendingMembers,
    totalCollected: totalCollected[0]?.total || 0,
    renewalRate: activeMembers > 0 ? (activeMembers / totalMembers) * 100 : 0,
  };
  
  ApiResponse.success(res, stats);
});

export const getMemberBadge = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  if (!member.badgeNumber) {
    member.generateBadgeNumber();
    await member.save();
  }
  
  ApiResponse.success(res, {
    badgeNumber: member.badgeNumber,
    name: member.name,
    memberSince: member.joinedAt,
    validUntil: member.expiresAt,
    isActive: member.isActive,
  });
});

export const addActivityParticipation = asyncHandler(async (req, res) => {
  const member = await Y2CMember.findById(req.params.id);
  
  if (!member) {
    throw ApiError.notFound('Member not found');
  }
  
  member.activities.push({
    name: req.body.activityName,
    participatedAt: new Date(),
    notes: req.body.notes,
  });
  
  await member.save();
  
  ApiResponse.success(res, member, 'Activity recorded successfully');
});

export const getUpcomingEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({
    eventType: { $in: ['y2c_activity', 'meetup', 'atelier', 'hackathon'] },
    startDatetime: { $gte: new Date() },
    isPublished: true,
  })
    .sort({ startDatetime: 1 })
    .limit(parseInt(req.query.limit) || 10);
  
  ApiResponse.success(res, events);
});