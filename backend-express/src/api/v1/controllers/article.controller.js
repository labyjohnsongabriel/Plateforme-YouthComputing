// src/api/v1/controllers/article.controller.js
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import ApiError from '../utils/apiError.js';
import { Article } from '../models/index.js';
import paginate from '../utils/paginate.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { sanitizeHtml } from '../utils/sanitize.js';

export const createArticle = asyncHandler(async (req, res) => {
  // Sanitize content
  if (req.body.content) {
    req.body.content = sanitizeHtml(req.body.content);
  }
  
  const slug = await generateUniqueSlug(Article, req.body.title);
  const article = new Article({
    ...req.body,
    slug,
    author: req.userId,
  });
  
  await article.save();
  await article.populate('author', 'firstName lastName email avatar');
  
  ApiResponse.created(res, article, 'Article created successfully');
});

export const getArticles = asyncHandler(async (req, res) => {
  const query = {};
  
  // Filter by publication status
  if (req.query.isPublished !== undefined) {
    query.isPublished = req.query.isPublished === 'true';
  } else if (!req.user || (!req.user.canManageContent && !req.query.includeDrafts)) {
    query.isPublished = true;
  }
  
  if (req.query.category) query.category = req.query.category;
  if (req.query.tag) query.tags = req.query.tag;
  if (req.query.isFeatured) query.isFeatured = req.query.isFeatured === 'true';
  if (req.query.author) query.author = req.query.author;
  
  // Search
  if (req.query.search) {
    query.$text = { $search: req.query.search };
  }
  
  const result = await paginate(Article, query, {
    page: req.query.page,
    limit: req.query.limit,
    sort: req.query.sort || { publishedAt: -1 },
    populate: 'author',
    select: '-seo -socialShareImage',
  });
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

export const getArticleBySlug = asyncHandler(async (req, res) => {
  const article = await Article.findOne({ slug: req.params.slug })
    .populate('author', 'firstName lastName email avatar')
    .populate('relatedArticles', 'title slug featuredImage publishedAt');
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  // Increment view count
  if (!req.user || req.user._id.toString() !== article.author.toString()) {
    article.stats.views += 1;
    await article.save();
  }
  
  ApiResponse.success(res, article);
});

export const getArticleById = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id)
    .populate('author', 'firstName lastName email avatar')
    .populate('relatedArticles', 'title slug featuredImage publishedAt');
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  ApiResponse.success(res, article);
});

export const updateArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  // Check permission
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin' && 
      article.author.toString() !== req.userId) {
    throw ApiError.forbidden('You can only edit your own articles');
  }
  
  // Sanitize content if provided
  if (req.body.content) {
    req.body.content = sanitizeHtml(req.body.content);
  }
  
  // Update slug if title changed
  if (req.body.title && req.body.title !== article.title) {
    req.body.slug = await generateUniqueSlug(Article, req.body.title);
  }
  
  Object.assign(article, req.body);
  await article.save();
  await article.populate('author', 'firstName lastName email avatar');
  
  ApiResponse.success(res, article, 'Article updated successfully');
});

export const deleteArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  // Check permission
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin' && 
      article.author.toString() !== req.userId) {
    throw ApiError.forbidden('You can only delete your own articles');
  }
  
  await article.deleteOne();
  
  ApiResponse.success(res, null, 'Article deleted successfully');
});

export const publishArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  article.isPublished = true;
  article.isDraft = false;
  article.publishedAt = new Date();
  await article.save();
  
  ApiResponse.success(res, article, 'Article published successfully');
});

export const unpublishArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  article.isPublished = false;
  await article.save();
  
  ApiResponse.success(res, article, 'Article unpublished successfully');
});

export const featureArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  article.isFeatured = true;
  await article.save();
  
  ApiResponse.success(res, article, 'Article featured successfully');
});

export const unfeatureArticle = asyncHandler(async (req, res) => {
  const article = await Article.findById(req.params.id);
  
  if (!article) {
    throw ApiError.notFound('Article not found');
  }
  
  article.isFeatured = false;
  await article.save();
  
  ApiResponse.success(res, article, 'Article unfeatured successfully');
});

export const getArticlesByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  
  const result = await paginate(Article, 
    { category, isPublished: true },
    {
      page: req.query.page,
      limit: req.query.limit,
      sort: { publishedAt: -1 },
      populate: 'author',
    }
  );
  
  ApiResponse.paginated(res, result.data, result.pagination);
});

export const getFeaturedArticles = asyncHandler(async (req, res) => {
  const articles = await Article.find({ isFeatured: true, isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(parseInt(req.query.limit) || 6)
    .populate('author', 'firstName lastName');
  
  ApiResponse.success(res, articles);
});