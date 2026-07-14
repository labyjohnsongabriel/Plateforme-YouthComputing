// src/config/database.js
import mongoose from 'mongoose';
import config from './index.js';

class Database {
  constructor() {
    this.isConnected = false;
  }

  async connect() {
    if (this.isConnected) {
      console.log('✅ MongoDB already connected');
      return;
    }

    try {
      const mongoUri = config.mongodbUri || config.database?.uri || process.env.MONGODB_URI;
      
      if (!mongoUri) {
        throw new Error('❌ MongoDB URI is not defined. Please check your .env file');
      }

      console.log(`📊 Connecting to MongoDB: ${mongoUri.replace(/\/\/.*@/, '//***:***@')}`);

      const options = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
        minPoolSize: 2,
      };

      await mongoose.connect(mongoUri, options);
      
      this.isConnected = true;
      
      console.log(`✅ MongoDB connected to: ${mongoose.connection.host}:${mongoose.connection.port}`);
      console.log(`📊 Database: ${mongoose.connection.name}`);
      
      // Gestion des événements MongoDB
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB connection error:', err);
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️ MongoDB disconnected');
        this.isConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        console.log('✅ MongoDB reconnected');
        this.isConnected = true;
      });

      // Gestion de la fermeture
      process.on('SIGINT', async () => {
        await this.disconnect();
        process.exit(0);
      });

    } catch (error) {
      console.error('❌ MongoDB connection error:', error.message);
      console.warn('⚠️  Continuing without MongoDB...');
      // Ne pas throw pour permettre au serveur de démarrer même sans MongoDB
      // throw error;
    }
  }

  async disconnect() {
    if (!this.isConnected) {
      console.log('ℹ️ MongoDB already disconnected');
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('✅ MongoDB disconnected successfully');
    } catch (error) {
      console.error('❌ MongoDB disconnect error:', error);
      throw error;
    }
  }

  getConnection() {
    return mongoose.connection;
  }

  isConnectedToDatabase() {
    return this.isConnected;
  }
}

export default new Database();