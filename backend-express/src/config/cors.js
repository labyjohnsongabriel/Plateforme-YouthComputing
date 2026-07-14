import config from './index.js';

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);

    if (config.env === 'development') {
      return callback(null, true);
    }

    if (config.cors?.origin?.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Not allowed by CORS'));
  },

  credentials: true,

  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],

  allowedHeaders: ['Content-Type', 'Authorization'],
};

export default corsOptions;