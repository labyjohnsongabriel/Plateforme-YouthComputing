// src/jobs/backupDb.job.js

import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import util from 'util';
import archiver from 'archiver';
import AWS from 'aws-sdk';
import extract from 'extract-zip';

import logger from '../api/v1/utils/logger.js';
import config from '../config/index.js';

const execPromise = util.promisify(exec);

class DatabaseBackupJob {
  constructor() {
    this.backupDir = path.join(process.cwd(), 'backups');
    this.retentionDays = 30;

    this.ensureBackupDir();

    // AWS config
    if (config.aws?.accessKeyId && config.aws?.secretAccessKey) {
      this.s3 = new AWS.S3({
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
        region: config.aws.region || 'us-east-1',
      });

      this.s3Bucket = config.aws.backupBucket;
    }
  }

  ensureBackupDir() {
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true });
    }
  }

  async execute() {
    logger.info('Starting database backup...');

    const startTime = Date.now();

    try {
      const backupPath = await this.createBackup();
      const compressedPath = await this.compressBackup(backupPath);

      if (this.s3 && this.s3Bucket) {
        await this.uploadToS3(compressedPath);
      }

      await this.cleanupOldBackups();

      const duration = Date.now() - startTime;
      const fileSize = fs.statSync(compressedPath).size;

      logger.info(
        `Backup done in ${duration}ms - ${this.formatBytes(fileSize)}`
      );

      return {
        success: true,
        path: compressedPath,
        size: fileSize,
        duration,
      };
    } catch (error) {
      logger.error('Backup failed:', error);
      throw error;
    }
  }

  async createBackup() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupName = `youthcomputing_${timestamp}`;
    const backupPath = path.join(this.backupDir, backupName);

    const mongoUri = config.mongodb.uri;
    const dbName = this.extractDbName(mongoUri);

    let dumpCommand;

    if (mongoUri.includes('mongodb+srv')) {
      dumpCommand = `mongodump --uri="${mongoUri}" --db=${dbName} --out="${backupPath}"`;
    } else {
      dumpCommand = `mongodump --uri="${mongoUri}" --out="${backupPath}"`;
    }

    const { stdout, stderr } = await execPromise(dumpCommand);

    if (stderr) logger.warn(stderr);
    logger.info(stdout);

    return backupPath;
  }

  extractDbName(uri) {
    const match = uri.match(/\/([^?]+)/);
    return match?.[1] || 'youthcomputing';
  }

  async compressBackup(backupPath) {
    return new Promise((resolve, reject) => {
      const outputPath = `${backupPath}.zip`;

      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => {
        fs.rmSync(backupPath, { recursive: true, force: true });
        resolve(outputPath);
      });

      archive.on('error', reject);
      output.on('error', reject);

      archive.pipe(output);
      archive.directory(backupPath, false);
      archive.finalize();
    });
  }

  async uploadToS3(filePath) {
    const fileName = path.basename(filePath);

    const fileContent = fs.readFileSync(filePath);

    const params = {
      Bucket: this.s3Bucket,
      Key: `backups/${fileName}`,
      Body: fileContent,
      ContentType: 'application/zip',
      Metadata: {
        backupDate: new Date().toISOString(),
        env: process.env.NODE_ENV || 'development',
      },
    };

    const result = await this.s3.upload(params).promise();

    logger.info(`Uploaded to S3: ${result.Location}`);

    return result;
  }

  async cleanupOldBackups() {
    const files = fs.readdirSync(this.backupDir);

    const now = Date.now();

    for (const file of files) {
      if (!file.endsWith('.zip')) continue;

      const filePath = path.join(this.backupDir, file);
      const stats = fs.statSync(filePath);

      const ageDays = (now - stats.mtimeMs) / (1000 * 60 * 60 * 24);

      if (ageDays > this.retentionDays) {
        fs.unlinkSync(filePath);
        logger.info(`Deleted old backup: ${file}`);
      }
    }
  }

  async restoreBackup(backupFilePath) {
    let restorePath = backupFilePath;

    if (backupFilePath.endsWith('.zip')) {
      const extractPath = backupFilePath.replace('.zip', '');
      await extract(backupFilePath, { dir: extractPath });
      restorePath = extractPath;
    }

    const restoreCommand = `mongorestore --uri="${config.mongodb.uri}" "${restorePath}"`;

    await execPromise(restoreCommand);

    if (restorePath !== backupFilePath) {
      fs.rmSync(restorePath, { recursive: true, force: true });
    }

    return { success: true };
  }

  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];

    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  }

  getBackups() {
    const files = fs.readdirSync(this.backupDir);

    return files
      .filter((f) => f.endsWith('.zip'))
      .map((file) => {
        const filePath = path.join(this.backupDir, file);
        const stats = fs.statSync(filePath);

        return {
          name: file,
          path: filePath,
          size: this.formatBytes(stats.size),
          createdAt: stats.mtime,
        };
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }
}

const backupJob = new DatabaseBackupJob();

export default backupJob;