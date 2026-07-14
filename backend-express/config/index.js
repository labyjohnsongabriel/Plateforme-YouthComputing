import dotenv from 'dotenv';
dotenv.config();

const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5001,

  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
  },

  mongodb: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/youthcomputing',
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
};

export default config;
