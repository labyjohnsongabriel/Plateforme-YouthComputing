// src/api/v1/services/upload.service.js
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import ApiError from '../utils/apiError.js';
import config from '../../../config/index.js';

// Configure Cloudinary
cloudinary.config({
  cloud_name: config.cloudinary.cloudName,
  api_key: config.cloudinary.apiKey,
  api_secret: config.cloudinary.apiSecret,
  secure: true,
});

class UploadService {
  async uploadSingle(file, folder = 'youthcomputing') {
    if (!file || !file.path) {
      throw ApiError.badRequest('No file provided');
    }
    
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: 'auto',
      });
      
      // Clean up temp file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      
      return {
        url: result.secure_url,
        publicId: result.public_id,
        width: result.width,
        height: result.height,
        format: result.format,
        size: result.bytes,
      };
    } catch (error) {
      // Clean up temp file even on error
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      throw ApiError.internal('Failed to upload file: ' + error.message);
    }
  }

  async uploadMultiple(files, folder = 'youthcomputing') {
    if (!files || files.length === 0) {
      throw ApiError.badRequest('No files provided');
    }
    
    const uploads = files.map(file => this.uploadSingle(file, folder));
    return Promise.all(uploads);
  }

  async deleteFile(publicId) {
    if (!publicId) return;
    
    try {
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error('Failed to delete file:', error);
    }
  }

  async deleteMultipleFiles(publicIds) {
    const deletes = publicIds.map(id => this.deleteFile(id));
    await Promise.all(deletes);
  }

  getFileUrl(publicId, options = {}) {
    if (!publicId) return null;
    
    const transformations = [];
    
    if (options.width) {
      transformations.push(`w_${options.width}`);
    }
    if (options.height) {
      transformations.push(`h_${options.height}`);
    }
    if (options.crop) {
      transformations.push(`c_${options.crop}`);
    }
    if (options.quality) {
      transformations.push(`q_${options.quality}`);
    }
    
    const transformation = transformations.length > 0 ? transformations.join(',') + '/' : '';
    
    return cloudinary.url(publicId, {
      secure: true,
      transformation,
    });
  }
}

export default new UploadService();