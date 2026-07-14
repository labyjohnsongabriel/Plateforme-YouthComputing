// src/api/v1/controllers/contact.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { ContactMessage } from '../models/index.js';
import paginate from '../utils/paginate.js';
import emailService from '../services/email.service.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const message = new ContactMessage({
    ...req.body,
    ipAddress: req.ip,
    userAgent: req.get('user-agent'),
  });
  
  await message.save();
  
  // Optional: Send notification to admins
  // await emailService.sendAdminNotification(message);
  
  ApiResponse.created(res, null, 'Message sent successfully. We will get back to you soon.');
});

export const getMessages = asyncHandler(async (req, res) => {
  const query = {};
  
  if (req.query.isRead) query.isRead = req.query.isRead === 'true';
  if (req.query.isReplied) query.isReplied = req.query.isReplied === 'true';
  if (req.query.category) query.category = req.query.category;
  if (req.query.priority) query.priority = req.query.priority;
  
  const result = await paginate(ContactMessage, query, {
    page: req.query.page,
    limit: req.query.limit,
    sort: { createdAt: -1 },
    populate: 'readBy repliedBy',
  });
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

export const getMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id)
    .populate('readBy', 'firstName lastName email')
    .populate('repliedBy', 'firstName lastName email');
  
  if (!message) {
    throw ApiError.notFound('Message not found');
  }
  
  ApiResponse.success(res, message);
});

export const markAsRead = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  
  if (!message) {
    throw ApiError.notFound('Message not found');
  }
  
  message.isRead = true;
  message.readAt = new Date();
  message.readBy = req.userId;
  await message.save();
  
  ApiResponse.success(res, message, 'Message marked as read');
});

export const replyToMessage = asyncHandler(async (req, res) => {
  const { replyMessage } = req.body;
  
  if (!replyMessage) {
    throw ApiError.badRequest('Reply message is required');
  }
  
  const message = await ContactMessage.findById(req.params.id);
  
  if (!message) {
    throw ApiError.notFound('Message not found');
  }
  
  // Send email reply
  await emailService.sendEmail(
    message.email,
    `Re: ${message.subject}`,
    'replyNotification',
    {
      originalMessage: message.message,
      reply: replyMessage,
      name: message.name,
    }
  );
  
  message.isReplied = true;
  message.repliedAt = new Date();
  message.repliedBy = req.userId;
  message.replyMessage = replyMessage;
  await message.save();
  
  ApiResponse.success(res, message, 'Reply sent successfully');
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await ContactMessage.findById(req.params.id);
  
  if (!message) {
    throw ApiError.notFound('Message not found');
  }
  
  await message.deleteOne();
  
  ApiResponse.success(res, null, 'Message deleted successfully');
});

export const getMessageStats = asyncHandler(async (req, res) => {
  const stats = {
    total: await ContactMessage.countDocuments(),
    unread: await ContactMessage.countDocuments({ isRead: false }),
    unreplied: await ContactMessage.countDocuments({ isReplied: false }),
    byCategory: await ContactMessage.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    today: await ContactMessage.countDocuments({
      createdAt: { $gte: new Date().setHours(0, 0, 0, 0) },
    }),
  };
  
  ApiResponse.success(res, stats);
});

