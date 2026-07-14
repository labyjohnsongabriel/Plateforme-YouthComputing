// src/config/cloudinary.js

import { v2 as cloudinary } from 'cloudinary';

import config from './index.js';
import logger from '../api/v1/utils/logger.js';

// Configuration Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

/**
 * Upload file to Cloudinary
 */
const uploadToCloudinary = async (
  filePath,
  folder = 'youthcomputing'
) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      folder,
      resource_type: 'auto',
      transformation: [
        {
          quality: 'auto:good',
          fetch_format: 'auto',
        },
      ],
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      size: result.bytes,
    };
  } catch (error) {
    logger.error('Cloudinary upload error:', error);
    throw error;
  }
};

/**
 * Delete file from Cloudinary
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    logger.error('Cloudinary delete error:', error);
    throw error;
  }
};

export {
  cloudinary,
  uploadToCloudinary,
  deleteFromCloudinary,
};